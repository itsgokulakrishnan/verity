import { createHash, randomUUID } from 'node:crypto';
import { getDatabase, initializeDatabase } from '../lib/db.js';
import {
  deleteStoredObject,
  detectUploadedType,
  getStagedMetadata,
  promoteStagedObject,
  readStagedObject,
  scanWithClamAv,
  createStagedUploadUrl,
  assertStorageHealthy,
} from '../lib/evidence-storage.js';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MEDIA_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime']);
const PRIVATE_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);

function tokenDigest(token) {
  return createHash('sha256').update(token).digest('hex');
}

function safeFileName(value) {
  return String(value || 'upload')
    .replaceAll('\\', '/')
    .split('/')
    .at(-1)
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/[^A-Za-z0-9._ -]/g, '_')
    .trim()
    .slice(0, 180) || 'upload';
}

function respondError(response, status, message) {
  return response.status(status).json({ error: message });
}

export default async function handler(request, response) {
  if (request.method !== 'POST') return respondError(response, 405, 'Method not allowed.');
  const token = request.headers['x-verity-upload-token'];
  if (typeof token !== 'string' || token.length < 32 || token.length > 200) {
    return respondError(response, 401, 'A valid review upload session is required.');
  }
  const body = request.body && typeof request.body === 'object' && !Array.isArray(request.body)
    ? request.body
    : {};
  let activeUploadId = null;
  let activeUploadKind = null;
  let promotedKey = null;
  let promotedIsPublic = false;
  const action = body.action;
  if (!['initiate', 'complete'].includes(action)) {
    return respondError(response, 400, 'Choose a supported upload action.');
  }
  try {
    await initializeDatabase();
    const sql = getDatabase();
    const tokenHash = tokenDigest(token);
    const sessions = await sql`
      SELECT review_id, media_count, evidence_count
      FROM platform_review_upload_tokens
      WHERE token_hash = ${tokenHash} AND expires_at > NOW()
    `;
    if (!sessions.length) return respondError(response, 401, 'The review upload session is invalid or expired.');
    const session = sessions[0];
    if (action === 'initiate') {
      if (process.env.VERITY_EVIDENCE_STORAGE_READY !== 'true' || !(await assertStorageHealthy())) {
        return respondError(response, 503, 'Secure media and evidence storage is unavailable.');
      }
      const kind = body.kind === 'purchase_evidence' ? 'purchase_evidence' : body.kind === 'media' ? 'media' : '';
      const contentType = typeof body.contentType === 'string' ? body.contentType : '';
      const byteSize = Number(body.byteSize);
      const mediaAllowed = kind === 'media' && MEDIA_TYPES.has(contentType);
      const evidenceAllowed = kind === 'purchase_evidence' && PRIVATE_TYPES.has(contentType);
      if (!kind || (!mediaAllowed && !evidenceAllowed) || !Number.isInteger(byteSize) ||
          byteSize < 1 || byteSize > MAX_FILE_BYTES) {
        return respondError(response, 400, 'The file type or size is not supported.');
      }
      const retentionDays = Number(process.env.VERITY_EVIDENCE_RETENTION_DAYS);
      if (kind === 'purchase_evidence' &&
          (!Number.isInteger(retentionDays) || retentionDays < 1 || retentionDays > 3650)) {
        return respondError(response, 503, 'Evidence retention has not been configured.');
      }
      const allocated = kind === 'media'
        ? await sql`
            UPDATE platform_review_upload_tokens
            SET media_count = media_count + 1
            WHERE token_hash = ${tokenHash} AND expires_at > NOW() AND media_count < 4
            RETURNING review_id
          `
        : await sql`
            UPDATE platform_review_upload_tokens
            SET evidence_count = evidence_count + 1
            WHERE token_hash = ${tokenHash} AND expires_at > NOW() AND evidence_count < 1
            RETURNING review_id
          `;
      if (!allocated.length) return respondError(response, 409, 'The file upload limit for this review has been reached.');
      const id = randomUUID();
      activeUploadId = id;
      activeUploadKind = kind;
      const stagingKey = `staging/consumer/${id}`;
      const fileName = safeFileName(body.fileName);
      if (kind === 'media') {
        await sql`
          INSERT INTO platform_public_review_media
            (id, consumer_review_id, staging_key, upload_url_expires_at,
             media_type, content_type, byte_size)
          VALUES (${id}, ${session.review_id}, ${stagingKey}, NOW() + INTERVAL '60 seconds',
                  ${contentType.startsWith('video/') ? 'video' : 'image'}, ${contentType}, ${byteSize})
        `;
      } else {
        const retentionDays = Number(process.env.VERITY_EVIDENCE_RETENTION_DAYS);
        if (!Number.isInteger(retentionDays) || retentionDays < 1 || retentionDays > 3650) {
          return respondError(response, 503, 'Evidence retention has not been configured.');
        }
        await sql`
          INSERT INTO platform_evidence_objects
            (id, evidence_kind, consumer_review_id, staging_key, upload_url_expires_at,
             file_name, media_type, byte_size, retention_expires_at)
          VALUES (${id}, 'purchase_evidence', ${session.review_id}, ${stagingKey}, NOW() + INTERVAL '60 seconds',
                  ${fileName}, ${contentType}, ${byteSize}, NOW() + (${retentionDays} * INTERVAL '1 day'))
        `;
      }
      const uploadUrl = await createStagedUploadUrl(stagingKey, contentType, byteSize);
      await sql`
        INSERT INTO platform_evidence_access_logs
          (evidence_id, actor_kind, action, outcome)
        VALUES (${id}, 'system', 'upload', 'success')
      `;
      return response.status(201).json({
        uploadId: id,
        uploadUrl,
        expiresIn: 60,
        requiredHeaders: { 'Content-Type': contentType },
      });
    }

    if (typeof body.uploadId !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.uploadId)) {
      return respondError(response, 400, 'A valid upload identifier is required.');
    }
    activeUploadId = body.uploadId;
    const mediaRows = await sql`
      SELECT id, consumer_review_id, staging_key, content_type, byte_size, status
      FROM platform_public_review_media
      WHERE id = ${body.uploadId} AND consumer_review_id = ${session.review_id}
    `;
    const evidenceRows = mediaRows.length ? [] : await sql`
      SELECT id, consumer_review_id, staging_key, media_type, byte_size, storage_status
      FROM platform_evidence_objects
      WHERE id = ${body.uploadId} AND consumer_review_id = ${session.review_id}
        AND evidence_kind = 'purchase_evidence'
    `;
    const record = mediaRows[0] || evidenceRows[0];
    const isPublicMedia = mediaRows.length > 0;
    activeUploadKind = isPublicMedia ? 'media' : 'purchase_evidence';
    const status = isPublicMedia ? record?.status : record?.storage_status;
    if (!record || status !== 'awaiting_upload' || !record.staging_key) {
      return respondError(response, 404, 'The pending upload was not found.');
    }
    const claimed = isPublicMedia
      ? await sql`
          UPDATE platform_public_review_media SET status = 'scanning'
          WHERE id = ${body.uploadId} AND status = 'awaiting_upload'
          RETURNING id
        `
      : await sql`
          UPDATE platform_evidence_objects SET storage_status = 'scanning'
          WHERE id = ${body.uploadId} AND storage_status = 'awaiting_upload'
          RETURNING id
        `;
    if (!claimed.length) return respondError(response, 409, 'This file is already being scanned or finalized.');
    const metadata = await getStagedMetadata(record.staging_key);
    if (!Number.isInteger(metadata.size) || metadata.size < 1 || metadata.size > MAX_FILE_BYTES ||
        metadata.size !== Number(record.byte_size) || metadata.contentType !== (record.content_type || record.media_type)) {
      throw new Error('Uploaded file metadata is invalid.');
    }
    const file = await readStagedObject(record.staging_key);
    const detectedType = detectUploadedType(file);
    const allowedTypes = isPublicMedia ? MEDIA_TYPES : PRIVATE_TYPES;
    if (!detectedType || detectedType !== (record.content_type || record.media_type) || !allowedTypes.has(detectedType)) {
      throw new Error('The uploaded file signature does not match an allowed type.');
    }
    const scan = await scanWithClamAv(file);
    const finalMetadata = await getStagedMetadata(record.staging_key);
    if (metadata.etag !== finalMetadata.etag || !scan.clean) {
      if (isPublicMedia) {
        await sql`
          UPDATE platform_public_review_media SET scan_status = ${scan.clean ? 'error' : 'infected'},
            status = 'removed', removed_at = NOW(), staging_key = NULL, upload_url_expires_at = NULL
          WHERE id = ${body.uploadId}
        `;
      } else {
        await sql`
          UPDATE platform_evidence_objects SET scan_status = ${scan.clean ? 'error' : 'infected'},
            storage_status = 'rejected'
          WHERE id = ${body.uploadId}
        `;
      }
      await deleteStoredObject(record.staging_key).catch(error => {
        console.error('Rejected staged file cleanup failed:', error.code || error.message);
      });
      await sql`
        INSERT INTO platform_evidence_access_logs
          (evidence_id, actor_kind, action, outcome, reason)
        VALUES (${isPublicMedia ? null : body.uploadId}, 'system', 'scan_rejected', 'denied',
                ${scan.clean ? 'Staged file changed during scanning.' : 'Malware was detected.'})
      `;
      return respondError(response, 422, 'The file was rejected because it changed during scanning or failed the malware scan.');
    }
    const sha256 = createHash('sha256').update(file).digest('hex');
    const finalKey = `${isPublicMedia ? 'review-media' : 'evidence/purchase'}/${body.uploadId}`;
    promotedKey = finalKey;
    promotedIsPublic = isPublicMedia;
    const publicUrl = await promoteStagedObject(record.staging_key, finalKey, isPublicMedia);
    const promoted = await readStagedObject(finalKey, isPublicMedia);
    if (createHash('sha256').update(promoted).digest('hex') !== sha256) {
      await deleteStoredObject(finalKey, isPublicMedia);
      promotedKey = null;
      throw new Error('The promoted file does not match the scanned file.');
    }
    if (isPublicMedia) {
      await sql`
        UPDATE platform_public_review_media
        SET object_key = ${finalKey}, public_url = ${publicUrl}, staging_key = NULL,
            upload_url_expires_at = NULL, sha256 = ${sha256}, scan_status = 'clean',
            status = 'published'
        WHERE id = ${body.uploadId} AND status = 'scanning'
      `;
    } else {
      await sql`
        UPDATE platform_evidence_objects
        SET object_key = ${finalKey}, staging_key = NULL, upload_url_expires_at = NULL,
            sha256 = ${sha256}, scan_status = 'clean', storage_status = 'available',
            scanned_at = NOW(), uploaded_at = NOW()
        WHERE id = ${body.uploadId} AND storage_status = 'scanning'
      `;
    }
    await deleteStoredObject(record.staging_key).catch(error => {
      console.error('Staged file cleanup failed; configured R2 lifecycle will remove it:', error.code || error.message);
    });
    await sql`
      INSERT INTO platform_evidence_access_logs
        (evidence_id, actor_kind, action, outcome)
      VALUES (${body.uploadId}, 'system', 'scan_clean', 'success')
    `;
    return response.status(200).json({ uploaded: true, publicUrl: isPublicMedia ? publicUrl : null });
  } catch (error) {
    if (activeUploadId && activeUploadKind) {
      if (promotedKey) {
        await deleteStoredObject(promotedKey, promotedIsPublic).catch(cleanupError => {
          console.error('Failed final-object cleanup failed:', cleanupError.code || cleanupError.message);
        });
      }
      try {
        const sql = getDatabase();
        if (activeUploadKind === 'media') {
          await sql`
            UPDATE platform_public_review_media
            SET status = 'removed', scan_status = 'error',
                removed_at = NOW(), staging_key = NULL, upload_url_expires_at = NULL
            WHERE id = ${activeUploadId} AND status IN ('awaiting_upload', 'scanning')
          `;
        } else {
          await sql`
            UPDATE platform_evidence_objects
            SET storage_status = 'rejected', scan_status = 'error'
            WHERE id = ${activeUploadId} AND storage_status IN ('awaiting_upload', 'scanning')
          `;
        }
      } catch (stateError) {
        console.error('Failed upload state could not be recorded:', stateError.code || stateError.message);
      }
    }
    console.error('Review media upload failed:', error.code || error.message);
    return respondError(response, 503, 'The file upload could not be validated or stored.');
  }
}
