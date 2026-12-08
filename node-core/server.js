const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { FileProcessor } = require('./file-processor');

const PORT = 3000;
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const MAX_UPLOAD_BYTES = Number(process.env.MAX_UPLOAD_MB ?? 2048) * 1024 * 1024;   // default 2 GB

fs.mkdirSync(UPLOAD_DIR, { recursive: true });          // create the folder if it doesn't exist

class PayloadTooLargeError extends Error {}

const uploadStatuses = new Map();                        // id → { status, percent, result?, error? }

function startProcessing(id, filePath) {
  const processor = new FileProcessor();
  uploadStatuses.set(id, { status: 'processing', percent: 0 });

  processor.on('progress', ({ percent }) => {
    uploadStatuses.set(id, { status: 'processing', percent });
  });
  processor.once('done', (result) => {
    uploadStatuses.set(id, { status: 'done', percent: 100, result });
  });
  processor.once('error', (error) => {
    uploadStatuses.set(id, { status: 'failed', error: error.message });
  });

  processor.process(filePath);                           // NOT awaited: runs in the background
}
// Passes bytes through unchanged, but fails if there are too many
class SizeLimit extends Transform {
  constructor(maxBytes) {
    super();
    this.maxBytes = maxBytes;
    this.receivedBytes = 0;
  }

  _transform(chunk, encoding, callback) {
    this.receivedBytes += chunk.length;
    if (this.receivedBytes > this.maxBytes) {
      return callback(new PayloadTooLargeError('File too large'));
    }
    callback(null, chunk);                               // pass the chunk on, unchanged
  }
}

function memoryMb() {
  return Math.round(process.memoryUsage().rss / 1024 / 1024);
}

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));                        // end() = send and finish the response
}

async function handleUpload(req, res) {
  const declaredBytes = Number(req.headers['content-length'] ?? 0);
  if (declaredBytes > MAX_UPLOAD_BYTES) {
    return sendJson(res, 413, { error: 'File too large' });   // reject early, before reading anything
  }

  const id = randomUUID();
  const filePath = path.join(UPLOAD_DIR, `${id}.csv`);
  const sizeLimit = new SizeLimit(MAX_UPLOAD_BYTES);

  try {
    await pipeline(req, sizeLimit, fs.createWriteStream(filePath));   // req IS a readable stream
    startProcessing(id, filePath);
    sendJson(res, 201, { id, bytes: sizeLimit.receivedBytes, status: 'processing' });
  } catch (error) {
    await fs.promises.rm(filePath, { force: true });     // don't keep a half-written file
    if (error instanceof PayloadTooLargeError) {
      return sendJson(res, 413, { error: 'File too large' });
    }
    throw error;
  }
}

async function handleDownload(res, id) {
  const filePath = path.join(UPLOAD_DIR, `${id}.csv`);

  let stats;
  try {
    stats = await fs.promises.stat(filePath);            // does the file exist? how big is it?
  } catch {
    return sendJson(res, 404, { error: 'Upload not found' });
  }

  res.writeHead(200, { 'Content-Type': 'text/csv', 'Content-Length': stats.size });
  await pipeline(fs.createReadStream(filePath), res);    // res IS a writable stream
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');      // parse the path and ?query
  console.log(`${req.method} ${url.pathname}`);

  try {
    if (req.method === 'GET' && url.pathname === '/health') {
      return sendJson(res, 200, { status: 'ok' });
    }

    if (req.method === 'POST' && url.pathname === '/upload') {
      return await handleUpload(req, res);
    }

    // /uploads/<uuid> only: the strict pattern also blocks paths like /uploads/../../etc/passwd
    const match = url.pathname.match(/^\/uploads\/([0-9a-f-]{36})$/);
    if (req.method === 'GET' && match) {
      return await handleDownload(res, match[1]);
    }

    const statusMatch = url.pathname.match(/^\/uploads\/([0-9a-f-]{36})\/status$/);
    if (req.method === 'GET' && statusMatch) {
      const uploadStatus = uploadStatuses.get(statusMatch[1]);
      if (!uploadStatus) return sendJson(res, 404, { error: 'Upload not found' });
      return sendJson(res, 200, uploadStatus);
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (error) {
    console.error(error);
    if (!res.headersSent) sendJson(res, 500, { error: 'Internal server error' });
    else res.destroy();                                  // headers already sent: just cut the connection
  }
});

server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));