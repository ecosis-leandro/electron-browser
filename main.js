const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('node:path');

let mainWindow;
let bypassFrameProtection = false;

function sanitizeCsp(cspValue) {
  const directives = cspValue
    .split(';')
    .map((directive) => directive.trim())
    .filter(Boolean)
    .filter((directive) => !directive.toLowerCase().startsWith('frame-ancestors'));

  return directives.join('; ');
}

function applyBypass(headers) {
  const nextHeaders = { ...headers };

  for (const headerName of Object.keys(nextHeaders)) {
    const normalized = headerName.toLowerCase();

    if (normalized === 'x-frame-options') {
      delete nextHeaders[headerName];
      continue;
    }

    if (normalized === 'content-security-policy') {
      const values = Array.isArray(nextHeaders[headerName])
        ? nextHeaders[headerName]
        : [nextHeaders[headerName]];

      const sanitizedValues = values
        .map((value) => sanitizeCsp(String(value)))
        .filter(Boolean);

      if (sanitizedValues.length > 0) {
        nextHeaders[headerName] = sanitizedValues;
      } else {
        delete nextHeaders[headerName];
      }
    }
  }

  return nextHeaders;
}

function registerHeaderInterceptor() {
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    if (!bypassFrameProtection) {
      callback({ responseHeaders: details.responseHeaders });
      return;
    }

    const responseHeaders = applyBypass(details.responseHeaders || {});
    callback({ responseHeaders });
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  registerHeaderInterceptor();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('browser:navigate', async (_, rawUrl) => {
  const candidate = String(rawUrl || '').trim();
  if (!candidate) {
    return { ok: false, error: 'URL vazia.' };
  }

  const hasProtocol = /^https?:\/\//i.test(candidate);
  const normalizedUrl = hasProtocol ? candidate : `https://${candidate}`;

  try {
    await mainWindow.loadURL(normalizedUrl);
    return { ok: true, url: normalizedUrl };
  } catch (error) {
    return { ok: false, error: error.message };
  }
});

ipcMain.handle('browser:set-bypass', async (_, enabled) => {
  bypassFrameProtection = Boolean(enabled);
  return { ok: true, enabled: bypassFrameProtection };
});
