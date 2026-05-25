const { app, BrowserWindow, ipcMain, dialog, shell, screen } = require('electron');
const path = require('path');
const fs = require('fs');
const Store = require('electron-store');

let PptxGenJS;
try { PptxGenJS = require('pptxgenjs'); } catch (e) {}

let EpubClass;
try {
  const epubModule = require('epub-gen-memory');
  EpubClass = epubModule.default || epubModule;
} catch (e) {}

Store.initRenderer();

let win;

function createWindow() {
  const iconPath = path.join(__dirname, 'assets', 'app-icon.png');
  if (process.platform === 'darwin' && fs.existsSync(iconPath)) app.dock.setIcon(iconPath);

  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;

  win = new BrowserWindow({
    width: Math.min(1500, width),
    height: Math.min(900, height),
    minWidth: 1180,
    minHeight: 760,
    show: false,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webSecurity: false,
      devTools: true
    },
    backgroundColor: '#0A0C10',
    frame: false,
    transparent: false,
    hasShadow: true,
    resizable: true
  });

  win.setMenu(null);
  win.loadFile(path.join(__dirname, 'ui', 'login.html'));

  win.once('ready-to-show', () => {
    win.center();
    win.show();
    win.focus();
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.on('app-quit', () => app.quit());
ipcMain.on('app-minimize', () => win && win.minimize());
ipcMain.on('app-maximize', () => {
  if (!win) return;
  if (win.isMaximized()) win.unmaximize();
  else win.maximize();
});

ipcMain.on('app-resize', (event, size) => {
  if (!win || !size) return;
  if (win.isMaximized()) win.unmaximize();
  win.setSize(size.width, size.height, true);
  win.center();
});

ipcMain.on('app-open-map-devtools', (event) => {
  if (event.sender) event.sender.openDevTools({ mode: 'detach' });
});

ipcMain.on('set-ignore-mouse-events', (event, ignore) => {
  const currentWin = BrowserWindow.fromWebContents(event.sender);
  if (currentWin) currentWin.setIgnoreMouseEvents(ignore, { forward: true });
});

ipcMain.handle('select-folder-dialog', async () => {
  return dialog.showOpenDialog(win, { properties: ['openDirectory'] });
});

ipcMain.handle('save-export-file', async (event, { filename, path: savePath, format, content, buffer, metadata }) => {
  try {
    const cleanFilename = String(filename || 'Anson Writer Export').replace(/[\\/:*?"<>|]/g, '_');
    const ext = format === 'ppt' ? 'pptx' : format;
    const fullPath = savePath
      ? path.join(savePath, `${cleanFilename}.${ext}`)
      : path.join(app.getPath('desktop'), `${cleanFilename}.${ext}`);

    if (format === 'txt') {
      fs.writeFileSync(fullPath, content || '', 'utf-8');
    } else if (format === 'docx') {
      if (buffer) fs.writeFileSync(fullPath, Buffer.from(buffer));
      else fs.writeFileSync(fullPath, content || '', 'utf-8');
    } else if (format === 'ppt' && PptxGenJS) {
      const pres = new PptxGenJS();
      const slidesData = JSON.parse(content || '[]');
      const titleSlide = pres.addSlide();
      titleSlide.addText(cleanFilename, { x: 1, y: 2, w: 8, h: 2, fontSize: 40, bold: true, align: 'center' });
      for (const ch of slidesData) {
        const slide = pres.addSlide();
        slide.addText(ch.title || 'Untitled', { x: 0.5, y: 0.4, w: 9, h: 0.6, fontSize: 22, bold: true });
        slide.addText(ch.content || '', { x: 0.5, y: 1.2, w: 9, h: 4.2, fontSize: 14, valign: 'top' });
      }
      fs.writeFileSync(fullPath, await pres.write({ outputType: 'nodebuffer' }));
    } else if (format === 'pdf') {
      const pdfWin = new BrowserWindow({ show: false, webPreferences: { offscreen: true } });
      await pdfWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(content || '')}`);
      const pdfBuffer = await pdfWin.webContents.printToPDF({ printBackground: true, pageSize: 'A4', marginsType: 1 });
      fs.writeFileSync(fullPath, pdfBuffer);
      pdfWin.destroy();
    } else if (format === 'epub' && EpubClass) {
      const chapters = [{ title: cleanFilename, content: content || '' }];
      const epubBuffer = await EpubClass({
        title: metadata?.title || cleanFilename,
        author: metadata?.author || 'Local Author',
        description: metadata?.description || 'Generated locally with ANSON WRITER',
        ignoreFailedDownloads: true
      }, chapters);
      fs.writeFileSync(fullPath, Buffer.isBuffer(epubBuffer) ? epubBuffer : Buffer.from(epubBuffer));
    } else {
      fs.writeFileSync(fullPath, content || '', 'utf-8');
    }

    shell.showItemInFolder(fullPath);
    return true;
  } catch (e) {
    console.error('Export failed:', e);
    return false;
  }
});
