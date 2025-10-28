// preload.mjs
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  minimize: () => ipcRenderer.invoke('window:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('window:toggle-maximize'),
  close: () => ipcRenderer.invoke('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  // subscribe to maximize/unmaximize events to update UI
  onMaximize: (callback:any) => ipcRenderer.on('window-maximized', callback),
  onUnmaximize: (callback:any) => ipcRenderer.on('window-unmaximized', callback),
})
