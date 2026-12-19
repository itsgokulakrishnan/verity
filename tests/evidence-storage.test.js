import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { detectUploadedType, scanWithClamAv } from '../lib/evidence-storage.js';

test('file signature detection recognizes only supported evidence types', () => {
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(detectUploadedType(png), 'image/png');
  assert.equal(detectUploadedType(Buffer.from('not a document')), null);
});

test('ClamAV scan accepts a clean stream response and fails closed if unavailable', async (t) => {
  const server = net.createServer((socket) => {
    let responseSent = false;
    socket.on('data', chunk => {
      if (!responseSent && chunk.includes(Buffer.from([0, 0, 0, 0]))) {
        responseSent = true;
        socket.end('stream: OK\0');
      }
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  process.env.VERITY_CLAMD_HOST = '127.0.0.1';
  process.env.VERITY_CLAMD_PORT = String(server.address().port);
  assert.deepEqual(await scanWithClamAv(Buffer.from('safe')), { clean: true });

  delete process.env.VERITY_CLAMD_HOST;
  await assert.rejects(scanWithClamAv(Buffer.from('safe')), /not configured/);
});
