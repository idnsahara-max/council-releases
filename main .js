const { app, BrowserWindow, Menu, shell, dialog, ipcMain } = require("electron");
const path = require("path");
const { autoUpdater } = require("electron-updater");

function createWindow() {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    width: 1360, height: 860, minWidth: 900, minHeight: 600,
    title: "برنامج المجلس التأديبي",
    autoHideMenuBar: true,
    icon: path.join(__dirname, "icon.png"),
    webPreferences: { spellcheck: false, autoplayPolicy: "no-user-gesture-required", devTools: false, preload: path.join(__dirname, "preload.js") }
  });
  win.loadFile(path.join(__dirname, "app", "DisciplineCouncil.html"));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: "deny" }; });
  return win;
}

function setupUpdates(win) {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = false;
  autoUpdater.on("update-available", async (info) => {
    const r = await dialog.showMessageBox(win, {
      type: "info", buttons: ["تحديث الآن", "لاحقا"], defaultId: 0, cancelId: 1,
      title: "تحديث متوفر",
      message: "يوجد إصدار جديد من البرنامج (" + info.version + ").",
      detail: "بياناتك وملفاتك لن تتأثر. سيُعاد تشغيل البرنامج تلقائيا بعد التثبيت."
    });
    if (r.response === 0) autoUpdater.downloadUpdate();
  });
  // تثبيت صامت (بدون معالج) ثم إعادة تشغيل البرنامج تلقائيا
  autoUpdater.on("update-downloaded", () => autoUpdater.quitAndInstall(true, true));
  autoUpdater.on("error", () => {}); // بلا إنترنت: يعمل البرنامج بشكل عادي
  autoUpdater.checkForUpdates().catch(() => {});
}

ipcMain.on("app-version", (e) => { e.returnValue = app.getVersion(); });
ipcMain.handle("check-update", async () => {
  if (!app.isPackaged) return { state: "dev" };
  try {
    const r = await autoUpdater.checkForUpdates();
    if (r && r.isUpdateAvailable) return { state: "available", version: r.updateInfo.version };
    return { state: "latest" };
  } catch (err) { return { state: "error", msg: String(err && err.message || err).slice(0, 300) }; }
});

app.whenReady().then(() => { const w = createWindow(); setupUpdates(w); });
app.on("window-all-closed", () => app.quit());
