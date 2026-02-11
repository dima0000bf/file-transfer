import express from 'express';
import QRCode from 'qrcode';
import multer from 'multer';
import os from 'os';
import fs from 'fs';
import mime from 'mime-types';

export {}

const app = express();

const IS_PROD = process.env.NODE_ENV === 'production'
const PORT = 5174;
const VITE_PORT = 5173;

function getLanIp(): string | null {
  const intfs = os.networkInterfaces();
  for (const iface of Object.values(intfs).flat()) {
    if (iface?.family === 'IPv4' && !iface.internal) {
      return iface.address;
    }
  }
  return null;
}

const lanIp = getLanIp();
const url = lanIp ? `http://${lanIp}:${PORT}` : `http://localhost:${PORT}`;
const viteUrl = `http://localhost:${VITE_PORT}`;
const desktopDir = os.homedir() + '/Desktop/file-transfer';

if (!fs.existsSync(desktopDir)) {
  fs.mkdirSync(desktopDir, { recursive: true });
}

const upload = multer({ 
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, desktopDir);
    },
    filename: (_, file, cb) => {
      cb(null, file.originalname);
    }
  })
});

app.post('/api/upload', upload.array('files'), (_, res) => {
  res.json({ success: true });
});

async function start() {
  if (!IS_PROD) {
    const {createProxyMiddleware} = await import('http-proxy-middleware')
    
    app.use(createProxyMiddleware({
      target: viteUrl,
      changeOrigin: true,
      ws: true,
    }));
  }
  else {
    app.get(/.*/, (req, res) => {
      const name = req.path === '/'
        ? 'index.html'
        : req.path.slice(1)

      const mimeType = mime.lookup(name) || 'application/octet-stream';

      res.setHeader('Content-Type', mimeType);
      res.end(
        //@ts-expect-error -- __custom__ used in publish to store FE
        globalThis.__custom__[name].content
      )
    })
  }

  app.listen(PORT, lanIp || '', () => {
    process.stdout.setEncoding('utf-8');

    QRCode.toString(url, { type: 'terminal', small: true, color: {light: '#ffffff'} }, (_, qr) => {
      console.log(`Server: ${url}`);
      console.log(`Vite: ${viteUrl}`);
      console.log(qr);
    });
  });
}

start();
