'use strict';
// Prueba real en tiempo de reloj; usa dispositivos virtuales Chromium, nunca hardware físico.
const {app,BrowserWindow,dialog}=require('electron'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),fss=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),readline=require('node:readline');
const minutes=Number(process.env.SCREEN360_TEST_MINUTES||2);
if(![2,60,120].includes(minutes))throw Error('Duración permitida: 2, 60 o 120 minutos');
const reportDir=path.resolve(__dirname,'..','test-results'),dir=fss.mkdtempSync(path.join(os.tmpdir(),'s360-endurance-')),out=path.join(dir,'clase.webm');
const report={minutes,source:'Chromium fake camera and microphone',resolution:'1920x1080',fps:30,bitrate:5000000,started:new Date().toISOString(),samples:[],status:'running'};
let dialogs=0,win=null;
app.setPath('userData',path.join(dir,'profile'));
app.commandLine.appendSwitch('use-fake-device-for-media-stream');
app.commandLine.appendSwitch('use-fake-ui-for-media-stream');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
dialog.showSaveDialog=async()=>{dialogs++;return {canceled:false,filePath:out};};
const errors=[];
app.on('web-contents-created',(_e,wc)=>{wc.on('did-fail-load',(_e,code,desc,url,main)=>{if(main&&code!==-3)errors.push(desc+' '+url);});wc.on('console-message',(_event,details,...rest)=>{const level=typeof details==='object'?details.level:details,msg=typeof details==='object'?details.message:rest[0];if(level==='error'||level===3)errors.push(String(msg).slice(0,1000));});});
require('../main.cjs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(fn,label,ms=20000){const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await sleep(100);}throw Error('Timeout: '+label);}
async function saveReport(){await fs.mkdir(reportDir,{recursive:true});await fs.writeFile(path.join(reportDir,'endurance-'+minutes+'.json'),JSON.stringify(report,null,2));}
function runCommand(binary,args,onLine){return new Promise((ok,no)=>{const p=spawn(binary,args,{windowsHide:true,stdio:['ignore','pipe','pipe']});let err='';p.stderr.on('data',d=>err=(err+d.toString()).slice(-8000));const rl=readline.createInterface({input:p.stdout});rl.on('line',onLine||(()=>{}));p.on('error',no);p.on('close',code=>code===0?ok():no(Error(binary+' '+code+' '+err)));});}
async function inspectPackets(){const tracks={};await runCommand('ffprobe',['-v','error','-show_packets','-show_entries','packet=stream_index,pts_time,duration_time','-of','csv=p=0',out],line=>{const [id,pts,dur]=line.split(',');const t=Number(pts),d=Number(dur);if(!/^\d+$/.test(id)||!Number.isFinite(t))return;const s=tracks[id]??={first:t,last:t,count:0};s.first=Math.min(s.first,t);s.last=Math.max(s.last,t+(Number.isFinite(d)?d:0));s.count++;});return tracks;}
async function run(){
 const stat=await fs.statfs(dir);assert.ok(stat.bavail*stat.bsize>minutes*60*650000+2e9,'Espacio insuficiente para la prueba');
 win=await (async()=>{let found;await wait(()=>{found=BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().endsWith('/AulaREC360.html'));return !!found;},'ventana principal');return found;})();
 win.setContentSize(1280,720);win.show();win.focus();const js=s=>win.webContents.executeJavaScript(s,true);
 await wait(async()=>!win.webContents.isLoading()&&await js("!!window.desktop && !!document.getElementById('start')?.onclick && !document.getElementById('start').disabled").catch(()=>false),'inicialización');
 await js("document.getElementById('cameraBtn').click()");
 await wait(()=>js("document.getElementById('cameraBtn').textContent==='Desconectar'"),'cámara virtual');
 await js("document.getElementById('micBtn').click()");
 await wait(()=>js("document.getElementById('micBtn').textContent==='Desconectar'"),'micrófono virtual');
 await js("(function(){const $=id=>document.getElementById(id);for(const [id,value] of [['resolution','1920x1080'],['fps','30'],['bitrate','5000000'],['layout','camera']]){$(id).value=value;$(id).dispatchEvent(new Event(id==='layout'?'change':'input'));}$('delay').value='0';$('muteMic').checked=false;$('muteMic').dispatchEvent(new Event('input'));$('format').value=[...$('format').options].find(o=>o.value.startsWith('video/webm;codecs=vp8')).value;$('start').click();})()");
 await wait(()=>js("document.getElementById('status').textContent.includes('Grabando')"),'inicio de grabación');
 const start=Date.now();let nextSwitch=30,scene='camera';
 while(Date.now()-start<minutes*60000){
  const elapsed=(Date.now()-start)/1000;
  if(elapsed>=nextSwitch){scene=scene==='camera'?'boardwhite':'camera';await js("document.getElementById('layout').value="+JSON.stringify(scene)+";document.getElementById('layout').dispatchEvent(new Event('change'))");nextSwitch+=30;}
  const state=await js("({status:document.getElementById('status').textContent,notice:document.getElementById('notice').textContent,timer:document.getElementById('timer').textContent})");
  assert.ok(state.status.includes('Grabando'),state.notice);
  const memory=app.getAppMetrics().map(p=>({type:p.type,workingSetKB:p.memory.workingSetSize,privateKB:p.memory.privateBytes??null}));
  let bytes=0;for(const f of await fs.readdir(dir))if(f.endsWith('.part'))bytes+=(await fs.stat(path.join(dir,f))).size;
  const sample={elapsed,scene,bytes,workingSetKB:memory.reduce((n,p)=>n+(p.workingSetKB||0),0),processes:memory,timer:state.timer};report.samples.push(sample);console.log(JSON.stringify(sample));await saveReport();
  await sleep(Math.min(15000,Math.max(1,minutes*60000-(Date.now()-start))));
 }
 await js("document.getElementById('stop').click()");await wait(()=>js("document.getElementById('status').textContent.includes('Preparación')"),'finalización',60000);
 const state=await js("({notice:document.getElementById('notice').textContent,result:document.getElementById('result').style.display})");assert.notEqual(state.result,'none',state.notice);assert.equal(dialogs,1);
 const statOut=await fs.stat(out);assert.ok(statOut.size>1000);report.bytes=statOut.size;
 let json='';await runCommand('ffprobe',['-v','error','-show_entries','stream=index,codec_type,width,height','-of','json',out],l=>json+=l+'\n');const streams=JSON.parse(json).streams;report.streams=streams;const video=streams.find(s=>s.codec_type==='video'),audio=streams.find(s=>s.codec_type==='audio');assert.equal(video?.width,1920);assert.equal(video?.height,1080);assert.ok(audio,'Sin audio');
 const packets=await inspectPackets();report.packets=packets;
 const tolerance=Math.max(5,minutes*60*.02);
 for(const stream of [video,audio]){const p=packets[stream.index];assert.ok(p&&p.count>0,'Sin paquetes');assert.ok(Math.abs((p.last-p.first)-minutes*60)<=tolerance,'Duración fuera de margen: '+JSON.stringify(p));}
 assert.ok(Math.abs(packets[video.index].last-packets[audio.index].last)<3,'Diferencia entre fin de pistas >3 s');
 assert.ok(!(await fs.readdir(dir)).some(s=>s.endsWith('.part')),'Archivo parcial no limpiado');
 const cat=JSON.parse(await fs.readFile(path.join(app.getPath('userData'),'library-v1.json'),'utf8')),real=await fs.realpath(out),{pathKey}=require('../library-store.cjs');assert.ok(cat.entries.some(e=>pathKey(e.file)===pathKey(real)),'Falta registro de biblioteca');
 console.log('Validando decodificación completa');await runCommand('ffmpeg',['-v','error','-xerror','-i',out,'-f','null','-']);
 report.peakWorkingSetKB=Math.max(...report.samples.map(s=>s.workingSetKB));const warm=report.samples.filter(s=>s.elapsed>=Math.min(60,minutes*60/2));report.memoryDeltaKB=warm.length?warm.at(-1).workingSetKB-warm[0].workingSetKB:null;
 assert.ok(report.peakWorkingSetKB<3*1024*1024,'Pico de memoria >3 GiB');if(report.memoryDeltaKB!==null)assert.ok(report.memoryDeltaKB<512*1024,'Aumento de memoria >512 MiB tras calentamiento');
 assert.ok(!errors.some(x=>/Uncaught (?:TypeError|ReferenceError|SyntaxError|Error)/i.test(x)),errors.join('\n'));
 report.status='passed';
}
const timer=setTimeout(()=>{report.status='timeout';report.finished=new Date().toISOString();report.errors=errors;saveReport().finally(()=>app.exit(1));},(minutes+35)*60000);
app.whenReady().then(run).catch(e=>{report.status='failed';report.error=e.message;console.error(e);}).then(async()=>{clearTimeout(timer);report.finished=new Date().toISOString();report.errors=errors;await saveReport();console.log(JSON.stringify({...report,samples:report.samples.length}));app.exit(report.status==='passed'?0:1);}).catch(e=>{console.error(e);app.exit(1);});
