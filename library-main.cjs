'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),{pathToFileURL}=require('node:url'),{LibraryStore,extensions}=require('./library-store.cjs'),{inspect,execute}=require('./editor-main.cjs');
function installLibrary({app,BrowserWindow,ipcMain,dialog,shell,owner,editor,engine}){
 const {createHash}=require('node:crypto'),os=require('node:os');const thumbs=new Map();let thumbnailQueue=Promise.resolve();const store=new LibraryStore(path.join(app.getPath('userData'),'library-v1.json'));let win=null,busy=false;const root=pathToFileURL(path.join(__dirname,'library.html')).href;
 const trusted=e=>{if(!win||win.isDestroyed()||e.sender!==win.webContents||e.senderFrame?.url!==root)throw Error('Origen no autorizado');};
 const handle=(k,fn)=>ipcMain.handle('library:'+k,async(e,...args)=>{trusted(e);return fn(...args);});
 const safe=e=>({...e,url:pathToFileURL(e.file).href});const filters=[{name:'Vídeos',extensions:[...extensions].map(e=>e.slice(1))}];
 async function probe(file){try{return await inspect(engine.resolve().ffprobe,file);}catch{return {};}}
 function notifyChanged(){if(win&&!win.isDestroyed())win.webContents.send('library:changed');}
 async function add(file,metadata={}){const e=await store.add(file,metadata,await probe(file));notifyChanged();return e;}
 async function addRecording(file,duration){const seconds=typeof duration==='number'&&Number.isFinite(duration)&&duration>0&&duration<=86400?duration:null;const e=await store.add(file,{}, {duration:seconds,durationSource:seconds?'recorder':null});notifyChanged();return e;}
 handle('list',async()=> (await store.list()).map(safe));
 handle('import',async()=>{if(busy)throw Error('Operación en curso');busy=true;try{const r=await dialog.showOpenDialog(win,{properties:['openFile','multiSelections'],filters});const errors=[];let count=0;if(!r.canceled)for(const file of r.filePaths.slice(0,100)){try{await add(file);count++;}catch(e){errors.push(path.basename(file)+': '+e.message);}}return {count,errors};}finally{busy=false;}});
 handle('update',async(id,meta)=>safe(await store.update(id,meta)));handle('remove',id=>store.remove(id));
 handle('relink',async id=>{if(busy)throw Error('Operación en curso');busy=true;try{const r=await dialog.showOpenDialog(win,{properties:['openFile'],filters});if(r.canceled)return null;const e=await store.relink(id,r.filePaths[0],await probe(r.filePaths[0]));thumbs.delete(id);return safe(e);}finally{busy=false;}});
 handle('play',async id=>{const e=await store.get(id);const err=await shell.openPath(e.file);if(err)throw Error(err);});
 handle('folder',async id=>{const e=await store.get(id);await fs.access(e.file);shell.showItemInFolder(e.file);});
 handle('edit',async id=>{const e=await store.get(id);await fs.access(e.file);await editor.openFile(e.file);});
 handle('thumbnail',async id=>{if(thumbs.has(id))return thumbs.get(id);const pending=thumbnailQueue.then(async()=>{let temp;try{const e=await store.get(id);temp=await fs.mkdtemp(path.join(os.tmpdir(),'s360-thumb-'));const out=path.join(temp,'thumb.jpg');await execute(engine.resolve().ffmpeg,['-hide_banner','-nostdin','-v','error','-protocol_whitelist','file,pipe','-ss',String(e.duration?Math.min(3,e.duration/4):0),'-i',e.file,'-frames:v','1','-vf','scale=240:135:force_original_aspect_ratio=decrease','-q:v','5',out]);const stat=await fs.stat(out);if(stat.size>200000)return null;return 'data:image/jpeg;base64,'+(await fs.readFile(out)).toString('base64');}catch{return null;}finally{if(temp)await fs.rm(temp,{recursive:true,force:true}).catch(()=>{});}});thumbnailQueue=pending.catch(()=>{});thumbs.set(id,pending);if(thumbs.size>200)thumbs.delete(thumbs.keys().next().value);const result=await pending;if(!result)thumbs.delete(id);return result;});
 handle('backup',async()=>{const r=await dialog.showSaveDialog(win,{defaultPath:'Screen360-biblioteca.json',filters:[{name:'JSON',extensions:['json']}]});if(r.canceled)return false;const entries=await store.list();await fs.writeFile(r.filePath,JSON.stringify({version:1,entries:entries.map(({missing,...e})=>e)},null,2),{flag:'wx'});return true;});
 function open(){if(win&&!win.isDestroyed()){win.focus();return;}win=new BrowserWindow({parent:owner,width:1240,height:850,minWidth:820,minHeight:600,autoHideMenuBar:true,title:'Screen360 · Biblioteca de clases',webPreferences:{preload:path.join(__dirname,'library-preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());win.on('closed',()=>{win=null;});win.loadFile(require('node:path').join(__dirname,'library.html'));}
 return {open,add,addRecording};
}
module.exports={installLibrary};
