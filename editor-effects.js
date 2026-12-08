'use strict';
module.exports=(function effectsModel(){
 function options(raw={}){const transition=raw.transition??"cut";if(!["cut","black"].includes(transition))throw Error("Transición no válida");const seconds=Number(raw.seconds??.5);if(!Number.isFinite(seconds)||seconds<.1||seconds>3)throw Error("Duración de fundido: 0,1 a 3 segundos");return {transition,seconds,fadeStart:raw.fadeStart===true,fadeEnd:raw.fadeEnd===true,normalize:raw.normalize===true,chapters:raw.chapters===true};}
 function fades(duration,index,count,o){const f=Math.min(o.seconds,duration/2);return {in:(index===0?o.fadeStart:o.transition==="black")?f:0,out:(index===count-1?o.fadeEnd:o.transition==="black")?f:0};}
 function filters(duration,f,normalize,hasAudio){const video=[],audio=[];if(f.in){video.push("fade=t=in:st=0:d="+f.in.toFixed(6));audio.push("afade=t=in:st=0:d="+f.in.toFixed(6));}if(f.out){const start=Math.max(0,duration-f.out).toFixed(6);video.push("fade=t=out:st="+start+":d="+f.out.toFixed(6));audio.push("afade=t=out:st="+start+":d="+f.out.toFixed(6));}if(normalize&&hasAudio)audio.unshift("loudnorm=I=-16:TP=-1.5:LRA=11");return {video,audio};}
 function escape(s){return String(s).replace(/[\r\n]+/g," ").replace(/[\\=;#]/g,c=>"\\"+c).slice(0,400);}
 function chapterFile(items){let time=0;const blocks=[";FFMETADATA1"];for(const item of items){if(!Number.isFinite(item.duration)||item.duration<=0)throw Error("Duración de capítulo inválida");const start=Math.round(time*1000);time+=item.duration;const end=Math.max(start+1,Math.round(time*1000));blocks.push("[CHAPTER]","TIMEBASE=1/1000","START="+start,"END="+end,"title="+escape(item.title||"Capítulo"));}return blocks.join("\n")+"\n";}
 return {options,fades,filters,escape,chapterFile};
})();
