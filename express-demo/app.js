const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { pipeline } = require('node:stream/promises');

const app = express();
const UPLOAD_DIR = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(express.json());                                   // parses JSON bodies into req.body

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });                              // sets Content-Type and status 200 for you
});

app.post('/upload', async (req, res, next) => {
  try {
    const id = randomUUID();
    await pipeline(req, fs.createWriteStream(path.join(UPLOAD_DIR, `${id}.csv`)));   // req is STILL a stream
    res.status(201).json({ id });
  } catch (error) {
    next(error);                                           // send it to the error handler below
  }
});

app.get('/uploads/:id', (req, res) => {
  res.sendFile(path.join(UPLOAD_DIR, `${req.params.id}.csv`), (error) => {   // :id → req.params.id
    if (error) res.status(404).json({ error: 'Upload not found' });
  });
});

app.use((req, res) => res.status(404).json({ error: 'Not found' }));   // no route matched

app.use((error, req, res, next) => {                       // 4 arguments = error-handling middleware
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(3001, () => console.log('Express running on http://localhost:3001'));