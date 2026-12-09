const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desktop',{
 ndiTools:()=>ipcRenderer.invoke('ndi:tools'),ipConnect:url=>ipcRenderer.invoke('ipcam:connect',url),ipDisconnect:()=>ipcRenderer.invoke('ipcam:disconnect'),ipRead:seq=>ipcRenderer.invoke('ipcam:read',seq),openLibrary:()=>ipcRenderer.invoke('library:open'),openEditor:()=>ipcRenderer.invoke('editor:open'),save: name=>ipcRenderer.invoke('record:save',name),append: data=>ipcRenderer.invoke('record:append',data),finish:()=>ipcRenderer.invoke('record:finish'),abort:()=>ipcRenderer.invoke('record:abort'),openLast:()=>ipcRenderer.invoke('record:open'),folder:()=>ipcRenderer.invoke('record:folder'),onShortcut: callback=>ipcRenderer.on('shortcut',(_e,key)=>callback(key))
});
