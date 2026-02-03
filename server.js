const path = require('path');
const express = require('express');
const multer = require('multer');

const app = express();
const port = process.env.PORT || 3000;

const uploadsDir = path.join(__dirname, 'uploads');
const latestFilename = 'latest.jpg';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, _file, cb) => {
    cb(null, latestFilename);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image uploads are allowed.'));
      return;
    }
    cb(null, true);
  },
});

app.use(express.static(path.join(__dirname, 'public')));

app.post('/upload', upload.single('photo'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded.' });
    return;
  }
  res.json({ message: 'Upload successful.' });
});

app.get('/latest', (req, res) => {
  res.sendFile(path.join(uploadsDir, latestFilename), (err) => {
    if (err) {
      res.status(404).send('No photo uploaded yet.');
    }
  });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(port, () => {
  console.log(`Photo wall running on http://localhost:${port}`);
});
