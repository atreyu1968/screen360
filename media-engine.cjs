'use strict';
const fs=require('node:fs/promises'),fss=require('node:fs'),path=require('node:path'),{randomUUID,createHash}=require('node:crypto'),{execFile}=require('node:child_process'),{promisify}=require('node:util'),{Readable,Transform}=require('node:stream'),{pipeline}=require('node:stream/promises');
const exec=promisify(execFile),BASE='https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip',MAX=250*1024*1024;
function checksum(s){const match=String(s).trim().match(/^([a-f0-9]{64})(?:[ \t][^\r\n]*)?$/i);if(!match)throw Error('Formato de SHA-256 no válido.');return match[1].toLowerCase();}
function validId(s){return typeof s==='string'&&/^engine-[a-f0-9-]{36}$/.test(s);}
function pair(dir){return {ffmpeg:path.join(dir,'ffmpeg.exe'),ffprobe:path.join(dir,'ffprobe.exe'),kind:'local'};}
function exists(p){try{return fss.statSync(p).isFile();}catch{return false;}}
function validPair(p){return exists(p.ffmpeg)&&exists(p.ffprobe);}
async function verify(p){const opts={windowsHide:true,timeout:20000,maxBuffer:2e6};await exec(p.ffmpeg,['-version'],opts);await exec(p.ffprobe,['-version'],opts);const {stdout}=await exec(p.ffmpeg,['-hide_banner','-encoders'],opts);if(!/\blibx264\b/.test(stdout)||!/\baac\b/.test(stdout))throw Error('El motor no dispone de H.264 (libx264) y AAC.');return true;}
async function response(url,signal){const r=await fetch(url,{signal,redirect:'follow'});if(!r.ok||!r.body||new URL(r.url).protocol!=='https:')throw Error('No se pudo descargar FFmpeg (HTTP '+r.status+').');return r;}
async function textLimited(r){let s='';for await(const chunk of r.body){s+=Buffer.from(chunk).toString('utf8');if(s.length>4096)throw Error('Respuesta SHA-256 demasiado grande.');}return s;}
function createEngine(dir){
 let active=null,custom=null;
 function resolve(){if(custom&&validPair(custom))return custom;try{const id=JSON.parse(fss.readFileSync(path.join(dir,'current.json'),'utf8')).id;if(validId(id)){const p=pair(path.join(dir,id));if(validPair(p))return p;}}catch{}return {ffmpeg:'ffmpeg',ffprobe:'ffprobe',kind:'PATH'};}
 async function choose(file){if(path.basename(file).toLowerCase()!=='ffmpeg.exe')throw Error('Selecciona ffmpeg.exe.');const p=pair(path.dirname(file));await verify(p);custom=p;return p;}
 async function install(notify=()=>{}){if(process.platform!=='win32')throw Error('La instalación automática está disponible en Windows.');if(active)return active;active=(async()=>{
 await fs.mkdir(dir,{recursive:true});const tmp=await fs.mkdtemp(path.join(dir,'.download-'));const zip=path.join(tmp,'engine.zip'),out=path.join(tmp,'extracted'),id='engine-'+randomUUID(),dest=path.join(dir,id),pointer=path.join(dir,'current-'+randomUUID()+'.tmp');let moved=false,committed=false;
 try{const signal=AbortSignal.timeout(600000);notify('Descargando suma SHA-256…');const expected=checksum(await textLimited(await response(BASE+'.sha256',signal)));const r=await response(BASE,signal),total=Number(r.headers.get('content-length'));if(total>MAX)throw Error('Descarga superior al límite.');let bytes=0,last=0;const hash=createHash('sha256');notify('Descargando FFmpeg desde gyan.dev…');const meter=new Transform({transform(chunk,_,cb){bytes+=chunk.length;if(bytes>MAX)return cb(Error('Descarga superior al límite.'));hash.update(chunk);if(Date.now()-last>700){last=Date.now();notify('Descargando FFmpeg · '+(bytes/1048576).toFixed(1)+' MB'+(total>0?' de '+(total/1048576).toFixed(1)+' MB':''));}cb(null,chunk);}});await pipeline(Readable.fromWeb(r.body),meter,fss.createWriteStream(zip,{flags:'wx'}),{signal});if(hash.digest('hex')!==expected)throw Error('SHA-256 no coincide. No se instalará el archivo.');
 notify('Verificando y extrayendo binarios…');await fs.mkdir(out);const ps=String.raw`$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive=[IO.Compression.ZipFile]::OpenRead($env:SCREEN360_ZIP)
try {
 foreach($name in @('ffmpeg.exe','ffprobe.exe')){
  $entries=@($archive.Entries | Where-Object { $_.FullName -match ('^[^/]+/bin/'+[regex]::Escape($name)+'$') })
  if($entries.Count -ne 1 -or $entries[0].Length -gt 300MB){throw 'Estructura ZIP inesperada'}
  [IO.Compression.ZipFileExtensions]::ExtractToFile($entries[0],(Join-Path $env:SCREEN360_OUT $name),$false)
 }
 foreach($name in @('LICENSE','LICENSE.txt','README.txt')){
  $entries=@($archive.Entries | Where-Object { $_.FullName -match ('^[^/]+/'+[regex]::Escape($name)+'$') })
  if($entries.Count -eq 1 -and $entries[0].Length -lt 2MB){[IO.Compression.ZipFileExtensions]::ExtractToFile($entries[0],(Join-Path $env:SCREEN360_OUT $name),$false)}
 }
} finally {$archive.Dispose()}`;
 const powershell=path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');await exec(powershell,['-NoProfile','-NonInteractive','-Command',ps],{windowsHide:true,timeout:120000,maxBuffer:2e6,env:{...process.env,SCREEN360_ZIP:zip,SCREEN360_OUT:out}});
 await verify(pair(out));await fs.writeFile(path.join(out,'provenance.json'),JSON.stringify({url:BASE,sha256:expected,installedAt:new Date().toISOString()},null,2));await fs.rename(out,dest);moved=true;await fs.writeFile(pointer,JSON.stringify({id}),{flag:'wx'});await fs.rename(pointer,path.join(dir,'current.json'));committed=true;custom=null;notify('Motor instalado correctamente.');return resolve();
 }finally{await fs.rm(tmp,{recursive:true,force:true}).catch(()=>{});await fs.rm(pointer,{force:true}).catch(()=>{});if(moved&&!committed)await fs.rm(dest,{recursive:true,force:true}).catch(()=>{});}
 })();try{return await active;}finally{active=null;}}
 return {resolve,choose,install,busy:()=>!!active};
}
module.exports={createEngine,checksum,validId,verify};
