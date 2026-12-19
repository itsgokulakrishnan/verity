import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import net from 'node:net';

const PRIVATE_LIMIT = 10 * 1024 * 1024;
const clientCache = new Map();

export function evidenceStorageEnabled() {
  return process.env.VERITY_EVIDENCE_STORAGE_READY === 'true';
}

function config() {
  const accountId = process.env.VERITY_R2_ACCOUNT_ID;
  const accessKeyId = process.env.VERITY_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.VERITY_R2_SECRET_ACCESS_KEY;
  const privateBucket = process.env.VERITY_R2_PRIVATE_BUCKET;
  const publicBucket = process.env.VERITY_R2_PUBLIC_BUCKET;
  const publicBase = process.env.VERITY_R2_PUBLIC_BASE_URL;
  if (!accountId || !accessKeyId || !secretAccessKey || !privateBucket || !publicBucket || !publicBase) {
    throw new Error('R2 configuration is incomplete.');
  }
  const publicUrl = new URL(publicBase);
  if (publicUrl.protocol !== 'https:' || publicUrl.pathname !== '/' || publicUrl.search || publicUrl.hash) {
    throw new Error('The review-media base URL must be an HTTPS origin.');
  }
  let client = clientCache.get(accountId);
  if (!client) {
    client = new S3Client({
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      region: 'auto',
      forcePathStyle: true,
      credentials: { accessKeyId, secretAccessKey },
    });
    clientCache.set(accountId, client);
  }
  return { client, privateBucket, publicBucket, publicBase: publicUrl.origin };
}

export async function assertStorageHealthy() {
  const storage = config();
  await Promise.all([
    storage.client.send(new HeadBucketCommand({ Bucket: storage.privateBucket })),
    storage.client.send(new HeadBucketCommand({ Bucket: storage.publicBucket })),
  ]);
  return pingClamAv();
}

export async function createStagedUploadUrl(key, contentType, contentLength) {
  if (!evidenceStorageEnabled()) throw new Error('Evidence storage is not enabled.');
  const storage = config();
  return getSignedUrl(
    storage.client,
    new PutObjectCommand({
      Bucket: storage.privateBucket,
      Key: key,
      ContentType: contentType,
      ContentLength: contentLength,
      CacheControl: 'private, no-store',
    }),
    { expiresIn: 60 },
  );
}

export async function getStagedMetadata(key) {
  if (!evidenceStorageEnabled()) throw new Error('Evidence storage is not enabled.');
  const storage = config();
  const result = await storage.client.send(new HeadObjectCommand({
    Bucket: storage.privateBucket,
    Key: key,
  }));
  return { size: result.ContentLength, contentType: result.ContentType, etag: result.ETag };
}

export async function readStagedObject(key, isPublic = false) {
  if (!evidenceStorageEnabled()) throw new Error('Evidence storage is not enabled.');
  const storage = config();
  const result = await storage.client.send(new GetObjectCommand({
    Bucket: isPublic ? storage.publicBucket : storage.privateBucket,
    Key: key,
  }));
  if (!result.Body) throw new Error('The staged file has no body.');
  const chunks = [];
  let size = 0;
  for await (const chunk of result.Body) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += bytes.length;
    if (size > PRIVATE_LIMIT) throw new Error('The staged file exceeds the maximum size.');
    chunks.push(bytes);
  }
  return Buffer.concat(chunks, size);
}

export async function promoteStagedObject(stagingKey, finalKey, isPublic) {
  if (!evidenceStorageEnabled()) throw new Error('Evidence storage is not enabled.');
  const storage = config();
  const bucket = isPublic ? storage.publicBucket : storage.privateBucket;
  const source = `${storage.privateBucket}/${stagingKey.split('/').map(encodeURIComponent).join('/')}`;
  await storage.client.send(new CopyObjectCommand({
    Bucket: bucket,
    Key: finalKey,
    CopySource: source,
    MetadataDirective: 'COPY',
    CacheControl: isPublic ? 'public, max-age=31536000, immutable' : 'private, no-store',
  }));
  return isPublic
    ? `${storage.publicBase}/${finalKey.split('/').map(encodeURIComponent).join('/')}`
    : null;
}

export async function deleteStoredObject(key, isPublic = false) {
  if (!evidenceStorageEnabled()) throw new Error('Evidence storage is not enabled.');
  const storage = config();
  await storage.client.send(new DeleteObjectCommand({
    Bucket: isPublic ? storage.publicBucket : storage.privateBucket,
    Key: key,
  }));
}

export function detectUploadedType(buffer) {
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') return 'application/pdf';
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp') {
    const brand = buffer.toString('ascii', 8, 12);
    if (brand === 'qt  ') return 'video/quicktime';
    if (['isom', 'iso2', 'iso6', 'mp41', 'mp42', 'avc1', 'M4V ', 'M4VH', 'M4VP', 'MSNV', 'dash', 'cmfc', 'cmfs'].includes(brand)) {
      return 'video/mp4';
    }
  }
  return null;
}

export async function scanWithClamAv(buffer) {
  const host = process.env.VERITY_CLAMD_HOST;
  const port = Number(process.env.VERITY_CLAMD_PORT || 3310);
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('A private ClamAV daemon is not configured.');
  }
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    const response = [];
    let settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      if (error) reject(error);
      else resolve(value);
    };
    socket.setTimeout(20_000, () => finish(new Error('ClamAV scan timed out.')));
    socket.on('error', () => finish(new Error('ClamAV scanner is unavailable.')));
    socket.on('data', chunk => response.push(chunk));
    socket.on('end', () => {
      const message = Buffer.concat(response).toString('utf8').replace(/\0+$/, '').trim();
      if (message.endsWith(': OK')) return finish(null, { clean: true });
      if (message.includes(' FOUND')) return finish(null, { clean: false });
      finish(new Error('ClamAV returned an invalid scan response.'));
    });
    socket.on('connect', () => {
      socket.write(Buffer.from('zINSTREAM\0'));
      for (let offset = 0; offset < buffer.length; offset += 64 * 1024) {
        const chunk = buffer.subarray(offset, Math.min(offset + 64 * 1024, buffer.length));
        const length = Buffer.allocUnsafe(4);
        length.writeUInt32BE(chunk.length, 0);
        socket.write(length);
        socket.write(chunk);
      }
      socket.write(Buffer.alloc(4));
      socket.end();
    });
  });
}

function pingClamAv() {
  const host = process.env.VERITY_CLAMD_HOST;
  const port = Number(process.env.VERITY_CLAMD_PORT || 3310);
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) return Promise.resolve(false);
  return new Promise(resolve => {
    const socket = net.createConnection({ host, port });
    let response = '';
    socket.setTimeout(3000, () => {
      socket.destroy();
      resolve(false);
    });
    socket.on('error', () => resolve(false));
    socket.on('data', chunk => { response += chunk.toString('utf8'); });
    socket.on('end', () => resolve(response.trim() === 'PONG'));
    socket.on('connect', () => {
      socket.write(Buffer.from('zPING\0'));
      socket.end();
    });
  });
}

export function publicMediaUrl(key) {
  const storage = config();
  return `${storage.publicBase}/${key.split('/').map(encodeURIComponent).join('/')}`;
}
