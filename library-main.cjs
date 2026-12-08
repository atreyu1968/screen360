'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),{pathToFileURL}=require('node:url'),{LibraryStore,extensions}=require('./library-store.cjs'),{inspect,execute}=require('./editor-main.cjs');
function installLibrary({app,BrowserWindow,ipcMain,dialog,shell,owner,editor,engine}){
 const store=new LibraryStore(path.join(app.getPath('userData'),'library-v1.json'));let win=null,busy=false;const root=pathToFileURL(path.join(__dirname,'library.html')).href;
 const trusted=e=>{if(!win||win.isDestroyed()||e.sender!==win.webContents||e.senderFrame?.url!==root)throw Error('Origen no autorizado');};
 const handle=(k,fn)=>ipcMain.handle('library:'+k,async(e,...args)=>{trusted(e);return fn(...args);});
 const safe=e=>({...e,url:pathToFileURL(e.file).href});const filters=[{name:'Vídeos',extensions:[...extensions].map(e=>e.slice(1))}];
 async function probe(file){try{return await inspect(engine.resolve().ffprobe,file);}catch{return {};}}
 async function add(file,metadata={}){const e=await store.add(file,metadata,await probe(file));if(win&&!win.isDestroyed())win.webContents.send('library:changed');return e;}
 handle('list',async()=> (await store.list()).map(safe));
 handle('import',async()=>{if(busy)throw Error('Operación en curso');busy=true;try{const r=await dialog.showOpenDialog(win,{properties:['openFile','multiSelections'],filters});const errors=[];let count=0;if(!r.canceled)for(const file of r.filePaths.slice(0,100)){try{await add(file);count++;}catch(e){errors.push(path.basename(file)+': '+e.message);}}return {count,errors};}finally{busy=false;}});
 handle('update',async(id,meta)=>safe(await store.update(id,meta)));handle('remove',id=>store.remove(id));
 handle('relink',async id=>{if(busy)throw Error('Operación en curso');busy=true;try{const r=await dialog.showOpenDialog(win,{properties:['openFile'],filters});if(r.canceled)return null;return safe(await store.relink(id,r.filePaths[0],await probe(r.filePaths[0])));}finally{busy=false;}});
 handle('play',async id=>{const e=await store.get(id);const err=await shell.openPath(e.file);if(err)throw Error(err);});
 handle('folder',async id=>{const e=await store.get(id);await fs.access(e.file);shell.showItemInFolder(e.file);});
 handle('edit',async id=>{const e=await store.get(id);await fs.access(e.file);await editor.openFile(e.file);});
 handle('backup',async()=>{const r=await dialog.showSaveDialog(win,{defaultPath:'Screen360-biblioteca.json',filters:[{name:'JSON',extensions:['json']}]});if(r.canceled)return false;const entries=await store.list();await fs.writeFile(r.filePath,JSON.stringify({version:1,entries:entries.map(({missing,...e})=>e)},null,2),{flag:'wx'});return true;});
 function open(){if(win&&!win.isDestroyed()){win.focus();return;}win=new BrowserWindow({parent:owner,width:1240,height:850,minWidth:820,minHeight:600,autoHideMenuBar:true,title:'Screen360 · Biblioteca de clases',webPreferences:{preload:path.join(__dirname,'library-preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());win.on('closed',()=>{win=null;});win.loadFile('library.html');}
 return {open,add};
}
module.exports={installLibrary};
