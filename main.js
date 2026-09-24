const { app, BrowserWindow, Tray, Menu } = require('electron')

require('electron-reload')(__dirname, {
  electron: require(`${__dirname}/node_modules/electron`),
  ignored: /events\.json/
});

let tray = null;
let win = null;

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
      contextIsolation: false
    }
  })

  win.loadFile('index.html')


  win.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      win.hide();
    }
  });

  app.setLoginItemSettings({
    openAtLogin: true
  });
}

app.whenReady().then(() => {
  createWindow();

  
  tray = new Tray('icon.ico'); 
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Tampilkan / Sembunyikan', click: () => { win.isVisible() ? win.hide() : win.show(); } },
    { label: 'Keluar', click: () => { app.isQuitting = true; app.quit(); } }
  ]);
  
  tray.setToolTip('Calendar Widget');
  tray.setContextMenu(contextMenu);
});