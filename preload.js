const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("appApi", {
  version: () => ipcRenderer.sendSync("app-version"),
  checkUpdate: () => ipcRenderer.invoke("check-update")
});
