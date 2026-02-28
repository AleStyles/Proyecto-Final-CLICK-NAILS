const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  // Crea la ventana del navegador
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true, // Habilita Node.js en el renderer (útil para empezar)
      contextIsolation: false
    },
  });

  // Carga el archivo index.html de tu aplicación
  win.loadFile('index.html');
  win.webContents.openDevTools(); // Descomenta para ver la consola de desarrollador
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});