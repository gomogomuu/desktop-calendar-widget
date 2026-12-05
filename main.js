const { app, BrowserWindow, Tray, Menu, nativeImage } = require('electron')
const path = require('path')

require('electron-reload')(__dirname, {
  electron: require(`${__dirname}/node_modules/electron`),
  ignored: /events\.json/
});

let tray = null;
let win = null;

function loginItemTarget () {
  const target = {};
  if (process.platform === 'win32') {
    target.path = process.execPath;
    if (!app.isPackaged) target.args = [app.getAppPath()];
  }
  return target;
}

function loginItemOptions (openAtLogin) {
  return Object.assign({ openAtLogin }, loginItemTarget());
}

function toggleWindow () {
  if (!win) return;
  if (win.isVisible()) {
    win.hide();
  } else {
    win.show();
  }
}

function createWindow () {
  win = new BrowserWindow({
    width: 620,
    height: 300,
    x: 5, 
    y: 5,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    skipTaskbar: true, 
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      additionalArguments: [`--calendar-data-dir=${app.getPath('userData')}`]
    }
  })

  win.loadFile('index.html')


  win.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      win.hide();
    }
  });
}

function createTray () {
  const iconFile = process.platform === 'win32' ? 'tray.ico' : 'trayTemplate.png';
  const trayIcon = nativeImage.createFromPath(path.join(__dirname, 'assets', iconFile));
  if (process.platform === 'darwin') trayIcon.setTemplateImage(true);

  tray = new Tray(trayIcon);
  tray.setToolTip('Calendar Widget');

  if (process.platform !== 'darwin') {
    tray.on('click', toggleWindow);
  }

  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Tampilkan / Sembunyikan', click: toggleWindow },
    {
      label: 'Jalankan saat login',
      type: 'checkbox',
      checked: app.getLoginItemSettings(loginItemTarget()).openAtLogin,
      click: (item) => { app.setLoginItemSettings(loginItemOptions(item.checked)); }
    },
    { type: 'separator' },
    { label: 'Keluar', click: () => { app.isQuitting = true; app.quit(); } }
  ]));
}

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('before-quit', () => {
  app.isQuitting = true;
});