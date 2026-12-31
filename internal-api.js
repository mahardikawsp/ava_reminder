const http = require('http');
const crypto = require('crypto');

function normalizeWhatsAppId(rawPhone) {
  let digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  if (digits.startsWith('8')) digits = '62' + digits;
  return `${digits}@c.us`;
}

function isValidApiKey(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(String(provided));
  const b = Buffer.from(String(expected));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function startInternalApi(client) {
  const port = parseInt(process.env.WA_BOT_PORT || '8788', 10);
  const host = process.env.WA_BOT_HOST || '127.0.0.1';
  const apiKey = process.env.WA_BOT_API_KEY || '';
  let isReady = false;

  client.on('ready', () => {
    isReady = true;
  });
  client.on('disconnected', () => {
    isReady = false;
  });

  const server = http.createServer(async (req, res) => {
    const sendJson = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    };

    if (req.method === 'GET' && req.url === '/health') {
      return sendJson(isReady ? 200 : 503, { ok: isReady, ready: isReady });
    }

    if (req.method === 'POST' && req.url === '/send-message') {
      if (!apiKey) {
        return sendJson(503, { ok: false, error: 'WA_BOT_API_KEY belum diset' });
      }
      if (!isValidApiKey(req.headers['x-api-key'], apiKey)) {
        return sendJson(401, { ok: false, error: 'Unauthorized' });
      }
      if (!isReady) {
        return sendJson(503, { ok: false, error: 'WhatsApp client belum siap' });
      }

      try {
        const body = await readJsonBody(req);
        const phone = String(body.phone || '').trim();
        const message = String(body.message || '').trim();

        if (!phone || !message) {
          return sendJson(400, { ok: false, error: 'phone dan message wajib diisi' });
        }
        if (message.length > 2000) {
          return sendJson(400, { ok: false, error: 'message terlalu panjang' });
        }

        const chatId = normalizeWhatsAppId(phone);
        await client.sendMessage(chatId, message);
        return sendJson(200, { ok: true, to: chatId });
      } catch (err) {
        return sendJson(500, { ok: false, error: err.message || 'Gagal kirim pesan' });
      }
    }

    return sendJson(404, { ok: false, error: 'Not found' });
  });

  server.listen(port, host, () => {
    console.log(`🔒 Internal WA HTTP API listening on http://${host}:${port}`);
    if (!apiKey) {
      console.warn('⚠️ WA_BOT_API_KEY belum diset — POST /send-message dinonaktifkan.');
    }
  });

  return server;
}

module.exports = { startInternalApi };
