import express from 'express';
import qrcode from 'qrcode-terminal';
import multer from 'multer';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

function getLanIp(): string | null {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return null;
}

const lanIp = getLanIp();
const url = lanIp ? `http://${lanIp}:${PORT}` : `http://localhost:${PORT}`;

app.use('/style.css', express.static(path.join(__dirname, 'style.css')));

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>WiFi LAN File Transfer</title>
      <link rel="stylesheet" href="/style.css">
    </head>
    <body>
      <h1>WiFi LAN File Transfer</h1>
      <form action="/upload" method="post" enctype="multipart/form-data">
        <label for="files" class="file-label">Choose files to upload</label>
        <input id="files" type="file" name="files" multiple required class="file-input" />
        <div id="file-list"></div>
        <button type="submit">Upload</button>
      </form>
      <script>
        const input = document.getElementById('files');
        const fileList = document.getElementById('file-list');
        input.addEventListener('change', () => {
          if (input.files.length === 0) {
            fileList.innerHTML = '';
            return;
          }
          const ul = document.createElement('ul');
          for (const file of input.files) {
            const li = document.createElement('li');
            li.textContent = file.name;
            ul.appendChild(li);
          }
          fileList.innerHTML = '';
          fileList.appendChild(ul);
        });
      </script>
    </body>
    </html>
  `);
});

// Set up multer to save files to the Desktop with original filename
const desktopDir = path.join(os.homedir(), 'Desktop');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, desktopDir);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage });

app.post('/upload', upload.array('files'), (req, res) => {
  res.send('<h2>Upload successful!</h2><a href="/">Back</a>');
});

app.listen(PORT, lanIp || '', () => {
  qrcode.generate(url, { small: true }, (qr) => {
    console.log(url);
    console.log(qr);
  });
});
