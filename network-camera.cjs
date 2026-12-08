'use strict';
const {spawn}=require('node:child_process');
const WIDTH=640,HEIGHT=360,FPS=10,BYTES=WIDTH*HEIGHT*4;
function validate(input){const raw=String(input??'');const s=raw.trim();if(s.length>2048||/[\x00-\x1f\x7f]/.test(raw)||/[\x00-\x20\x7f]/.test(s))throw Error('URL RTSP no válida.');let u;try{u=new URL(s);}catch{throw Error('URL RTSP no válida.');}if(u.protocol!=='rtsp:'||!u.hostname||u.hash)throw Error('Usa una dirección rtsp:// válida.');return u.href;}
function outputArgs(){return ['-map','0:v:0','-an','-sn','-dn','-vf','fps='+FPS+',scale='+WIDTH+':'+HEIGHT+':force_original_aspect_ratio=decrease:force_divisible_by=2,pad='+WIDTH+':'+HEIGHT+':(ow-iw)/2:(oh-ih)/2,setsar=1','-pix_fmt','rgba','-c:v','rawvideo','-threads','1','-f','rawvideo','pipe:1'];}
function args(url){return ['-hide_banner','-nostdin','-loglevel','error','-rtsp_transport','tcp','-timeout','5000000','-protocol_whitelist','rtsp,tcp,udp,rtp','-i',validate(url),...outputArgs()];}
class FrameCollector{
 constructor(size=BYTES){if(!Number.isInteger(size)||size<=0||size>BYTES)throw Error('Tamaño inválido');this.size=size;this.buffer=Buffer.alloc(size);this.offset=0;this.latest=null;this.seq=0;}
 push(chunk){let i=0;while(i<chunk.length){const n=Math.min(this.size-this.offset,chunk.length-i);chunk.copy(this.buffer,this.offset,i,i+n);this.offset+=n;i+=n;if(this.offset===this.size){this.latest=this.buffer;this.buffer=Buffer.alloc(this.size);this.offset=0;this.seq++;}}}
 frame(after=0){return this.latest&&this.seq>after?{seq:this.seq,data:new Uint8Array(this.latest)}:null;}
}
class NetworkCamera{
 constructor(binary){this.binary=binary;this.child=null;this.state='idle';this.frames=new FrameCollector();this.last=0;this.watch=null;this.generation=0;this.message='Sin conectar';}
 start(url){const command=args(url);this.stop();const gen=++this.generation;this.frames=new FrameCollector();this.last=Date.now();this.state='connecting';this.message='Conectando…';const child=spawn(this.binary(),command,{windowsHide:true,shell:false,stdio:['ignore','pipe','pipe']});this.child=child;const fail=msg=>{if(gen!==this.generation)return;this.stop();this.state='error';this.message=msg;};child.stdout.on('data',chunk=>{if(gen!==this.generation)return;const seq=this.frames.seq;this.frames.push(chunk);if(this.frames.seq!==seq){this.last=Date.now();this.state='live';this.message='Conectada';}});child.stderr.on('data',()=>{});child.on('error',()=>fail('No se pudo ejecutar FFmpeg. Comprueba el motor multimedia.'));child.on('close',()=>fail('Conexión finalizada. Comprueba la URL, credenciales y red.'));this.watch=setInterval(()=>{if(gen===this.generation&&Date.now()-this.last>(this.state==='connecting'?15000:5000))fail('Sin señal de vídeo. Comprueba la cámara y vuelve a conectar.');},500);this.watch.unref?.();return this.status();}
 stop(){this.generation++;if(this.watch)clearInterval(this.watch);this.watch=null;const c=this.child;this.child=null;c?.kill();this.frames=new FrameCollector();this.state='idle';this.message='Sin conectar';}
 status(){return {state:this.state,message:this.message,width:WIDTH,height:HEIGHT,fps:FPS};}
 read(after){const status=this.status();return {...status,frame:this.state==='live'?this.frames.frame(Number.isSafeInteger(after)?after:0):null};}
}
module.exports={validate,args,outputArgs,FrameCollector,NetworkCamera,WIDTH,HEIGHT,FPS,BYTES};
