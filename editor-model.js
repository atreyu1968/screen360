'use strict';
const ScreenEditModel=(function editModel(){
 const finite=(v)=>typeof v==="number"&&Number.isFinite(v);
 function validate(segment,duration){if(!finite(duration)||duration<=0)throw Error("Duración desconocida");if(!finite(segment.start)||!finite(segment.end)||segment.start<0||segment.end>duration+.001||segment.end-segment.start<.1)throw Error("Intervalo inválido (mínimo 0,1 s)");if(!finite(segment.volume)||segment.volume<0||segment.volume>2)throw Error("Volumen inválido");return {start:segment.start,end:Math.min(duration,segment.end),volume:segment.volume};}
 function split(s,t){if(!finite(t)||t-s.start<.1||s.end-t<.1)throw Error("Punto de división inválido");return [{...s,end:t},{...s,start:t}];}
 function reorder(arr,i,j){if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||j<0||i>=arr.length||j>=arr.length)throw Error("Posición inválida");const a=arr.slice();[a[i],a[j]]=[a[j],a[i]];return a;}
 function profile(name){if(name==="720")return {w:1280,h:720,crf:23};if(name==="1080")return {w:1920,h:1080,crf:21};if(name==="light")return {w:1280,h:720,crf:27};throw Error("Perfil desconocido");}
 function args(input,output,s,hasAudio,p,effects={video:[],audio:[]}){const duration=(s.end-s.start).toFixed(6),a=["-hide_banner","-nostdin","-v","error","-n","-protocol_whitelist","file,pipe","-ss",s.start.toFixed(6),"-i",input];if(!hasAudio)a.push("-f","lavfi","-i","anullsrc=r=48000:cl=stereo");a.push("-map","0:v:0","-map",hasAudio?"0:a:0":"1:a:0","-t",duration,"-vf",`scale=${p.w}:${p.h}:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=${p.w}:${p.h}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p${effects.video.length?','+effects.video.join(','):''}`,"-af",`volume=${s.volume}${effects.audio.length?','+effects.audio.join(','):''},aresample=48000,apad`,"-c:v","libx264","-preset","veryfast","-crf",String(p.crf),"-c:a","aac","-b:a","128k","-ar","48000","-ac","2","-map_metadata","-1","-map_chapters","-1","-movflags","+faststart",output);return a;}
 return {validate,split,reorder,profile,args};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ScreenEditModel;
if(typeof window!=='undefined')window.ScreenEditModel=ScreenEditModel;
