# WiFi LAN File Transfer

This project is a simple web-based file transfer tool that allows you to upload files from any device on your local WiFi network directly to your computer.

## Features

- **Web Interface:** Access a user-friendly upload page from any device on your LAN.
- **QR Code Access:** On startup, the server prints a QR code in the terminal for easy access from mobile devices.
- **Multi-file Upload:** Upload multiple files at once.
- **Automatic Saving:** Uploaded files are saved to a `file-transfer` folder on your Desktop.
- **No Cloud Required:** All transfers happen directly over your local network.

## How It Works

1. Start the server (`npm start`).
2. Scan the QR code or open the provided URL in a browser on any device connected to the same WiFi network.
3. Use the web form to select and upload files.
4. Files are saved to your Desktop in a folder named `file-transfer`.

## Download Ready-to-Use Command File

You can simply download the ready-to-use `.command` file from the page—no build or setup required!  
Just double-click the downloaded `.command` file in Finder to instantly launch the file transfer server.

---

## Build as a Standalone Command File

You can also generate a standalone `.command` file yourself using:

```bash
npm run build:command
```

This will create a `dist/file-transfer.command` file containing all the compiled JavaScript code.  
You can simply double-click this `.command` file in Finder to launch the file transfer server without using the terminal.

---

## Usage

```bash
npm install
npm start
```

## Dependencies

- Node.js
- Express
- Multer
- qrcode-terminal

---

This tool is ideal for quickly transferring files between your phone and computer without cables or third-party cloud services.
