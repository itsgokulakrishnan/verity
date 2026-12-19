import { assertStorageHealthy, evidenceStorageEnabled } from '../lib/evidence-storage.js';

export default async function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed.' });
  try {
    const healthy = await assertStorageHealthy();
    return response.status(200).json({
      ready: evidenceStorageEnabled() && healthy,
      publicMediaReady: evidenceStorageEnabled() && healthy,
      privateEvidenceReady: evidenceStorageEnabled() && healthy &&
        Number.isInteger(Number(process.env.VERITY_EVIDENCE_RETENTION_DAYS)) &&
        Number(process.env.VERITY_EVIDENCE_RETENTION_DAYS) >= 1 &&
        Number(process.env.VERITY_EVIDENCE_RETENTION_DAYS) <= 3650,
    });
  } catch (error) {
    console.error('Evidence storage health check failed:', error.code || error.message);
    return response.status(200).json({ ready: false, publicMediaReady: false, privateEvidenceReady: false });
  }
}
