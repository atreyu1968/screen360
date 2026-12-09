'use strict';
// Ejecuta el main real y su preload. Solo se sustituye el diálogo de destino en este proceso de prueba.
const {app,BrowserWindow,dialog}=require('electron'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),fss=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..'),dir=fss.mkdtempSync(path.join(os.tmpdir(),'screen360-ci-')),out=path.join(dir,'clase.webm');
app.setPath('userData',path.join(dir,'profile'));
app.commandLine.appendSwitch('use-fake-device-for-media-stream');
app.commandLine.appendSwitch('use-fake-ui-for-media-stream');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
let dialogs=0;
dialog.showSaveDialog=async()=>{dialogs++;return {canceled:false,filePath:out};};
const errors=[],loadErrors=[];
app.on('web-contents-created',(_e,wc)=>{wc.on('did-fail-load',(_e,code,desc,url,main)=>{if(main&&code!==-3)loadErrors.push(desc+' '+url);});wc.on('console-message',(_event,details,...rest)=>{const level=typeof details==='object'?details.level:details,msg=typeof details==='object'?details.message:rest[0];if(level==='error'||level===3)errors.push(String(msg));});});
require('../main.cjs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,label,ms=20000){const t=Date.now();while(Date.now()-t<ms){if(loadErrors.length)throw Error(loadErrors.join('\n'));const v=await fn();if(v)return v;await sleep(100);}throw Error('Timeout: '+label);}
async function run(){
 const win=await wait(()=>BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().endsWith('/AulaREC360.html')),'ventana principal');
 win.setContentSize(1280,720);win.show();win.focus();
 const js=s=>win.webContents.executeJavaScript(s,true);
 await wait(async()=>{if(win.webContents.isLoading())return false;return js("!!window.desktop && !!document.getElementById('start')?.onclick && !document.getElementById('start').disabled").catch(()=>false);},'inicialización');
 const result=await js("(async()=>{const $=id=>document.getElementById(id);const wait=async(test)=>{for(let i=0;i<200;i++){if(test())return;await new Promise(r=>setTimeout(r,100));}throw Error($('notice').textContent);};const scene=v=>{$('layout').value=v;$('layout').dispatchEvent(new Event('change'));};scene('boardwhite');$('delay').value='0';$('resolution').value='1280x720';$('resolution').dispatchEvent(new Event('input'));$('format').value=[...$('format').options].find(o=>o.value.startsWith('video/webm')).value;if(!$('direct').checked)throw Error('Guardado directo no activo');$('start').click();await wait(()=>$('status').textContent.includes('Grabando'));await new Promise(r=>setTimeout(r,2200));$('pause').click();await wait(()=>$('status').textContent.includes('pausa'));await new Promise(r=>setTimeout(r,300));scene('boardblack');$('pause').click();await wait(()=>$('status').textContent.includes('Grabando'));await new Promise(r=>setTimeout(r,2200));$('stop').click();await wait(()=>$('status').textContent.includes('Preparación'));if($('result').style.display==='none')throw Error($('notice').textContent);return {notice:$('notice').textContent,width:document.documentElement.scrollWidth,viewport:innerWidth};})()");
 assert.equal(dialogs,1);const b=await fs.readFile(out);assert.ok(b.length>1000,'Grabación vacía');assert.deepEqual([...b.subarray(0,4)],[26,69,223,163]);assert.ok(result.width<=result.viewport+1,'Desbordamiento horizontal');assert.ok(!(await fs.readdir(dir)).some(s=>s.endsWith('.part')),'Archivo parcial no limpiado');
 const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,width,height','-of','json',out],{encoding:'utf8',windowsHide:true}));const video=info.streams.find(s=>s.codec_type==='video');assert.equal(video?.width,1280);assert.equal(video?.height,720);assert.ok(info.streams.some(s=>s.codec_type==='audio'),'Falta pista de audio');
 execFileSync('ffmpeg',['-v','error','-xerror','-i',out,'-f','null','-'],{windowsHide:true,timeout:30000});
 const catalog=path.join(app.getPath('userData'),'library-v1.json'),real=await fs.realpath(out);console.log('Grabación verificada: '+JSON.stringify({bytes:b.length,streams:info.streams,notice:result.notice}));let entry;try{const doc=JSON.parse(await fs.readFile(catalog,'utf8'));entry=doc.entries.find(e=>require('../library-store.cjs').pathKey(e.file)===require('../library-store.cjs').pathKey(real));}catch(e){throw Error('No se pudo leer catálogo: '+e.message+' · '+result.notice);}assert.ok(entry,'Grabación ausente del catálogo: '+result.notice);assert.ok(entry.duration>0,'Duración ausente');assert.equal(entry.durationSource,'recorder');console.log('Catalogación automática verificada');
 for(const [id,file,control] of [['videoEditor','editor.html','import'],['libraryOpen','library.html','query'],['subtitleOpen','subtitles.html','choose']]){await js(`document.getElementById('${id}').click()`);const child=await wait(()=>BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().endsWith('/'+file)),'abrir '+file);await wait(async()=>!child.webContents.isLoading()&&await child.webContents.executeJavaScript(`!!document.getElementById('${control}')`).catch(()=>false),'inicializar '+file);child.close();console.log('Módulo abierto: '+file);}
 console.log('Grabación Electron en disco: '+JSON.stringify({...result,bytes:b.length,streams:info.streams,consoleErrors:errors}));
 // Los errores de consola se registran para diagnóstico, pero un error JS no se oculta en la prueba de flujo.
 assert.ok(!errors.some(x=>/Uncaught (?:TypeError|ReferenceError|SyntaxError|Error)/i.test(x)),errors.join('\n'));
}
const timer=setTimeout(()=>{console.error('Timeout de prueba Electron');app.exit(1);},120000);
app.whenReady().then(run).then(()=>{clearTimeout(timer);app.exit(0);}).catch(e=>{clearTimeout(timer);console.error(e);console.error(errors);app.exit(1);});
