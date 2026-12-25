const { app, BrowserWindow, shell, session } = require("electron");
if (!app.requestSingleInstanceLock()) app.quit();
let win;
app.on("second-instance", () => win?.focus());
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((wc, p, cb) => cb(false));
  win = new BrowserWindow({
    width: 1220,
    height: 850,
    autoHideMenuBar: true,
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.webContents.on("will-navigate", (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url === "https://www.irctc.co.in/nget/train-search")
      shell.openExternal(url);
    return { action: "deny" };
  });
  win.loadFile("ui/index.html");
});
app.on("window-all-closed", () => app.quit());
