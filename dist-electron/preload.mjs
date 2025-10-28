"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("api", {
  minimize: () => electron.ipcRenderer.invoke("window:minimize"),
  toggleMaximize: () => electron.ipcRenderer.invoke("window:toggle-maximize"),
  close: () => electron.ipcRenderer.invoke("window:close"),
  isMaximized: () => electron.ipcRenderer.invoke("window:is-maximized"),
  // subscribe to maximize/unmaximize events to update UI
  onMaximize: (callback) => electron.ipcRenderer.on("window-maximized", callback),
  onUnmaximize: (callback) => electron.ipcRenderer.on("window-unmaximized", callback)
});
