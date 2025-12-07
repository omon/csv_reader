const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
    const isDev = !app.isPackaged;

    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false, // For simple worker communication if needed, though we use web workers
            webSecurity: false // Often helps with local file loading in some setups, but use with care
        },
        // Hide menu bar by default for a cleaner look
        autoHideMenuBar: true
    });

    if (isDev) {
        win.loadURL('http://localhost:5173');
        win.webContents.openDevTools();
    } else {
        win.loadFile(path.join(__dirname, '../dist/index.html'));
    }
}

app.whenReady().then(() => {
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
