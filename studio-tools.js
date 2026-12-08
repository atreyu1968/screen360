'use strict';
const ScreenStudioTools=(function chromaModel(){
 function keyPixels(data, rgb, threshold=70, softness=35, spill=.5){
 const [kr,kg,kb]=rgb, max=Math.max(kr,kg,kb),min=Math.min(kr,kg,kb);
 const axis=max===kg?1:max===kb?2:0, others=[0,1,2].filter(c=>c!==axis);
 const keyDominance=max-min;
 for(let i=0;i<data.length;i+=4){
 const r=data[i],g=data[i+1],b=data[i+2];
 const dist=Math.sqrt((r-kr)**2+(g-kg)**2+(b-kb)**2);
 const dominance=data[i+axis]-Math.max(data[i+others[0]],data[i+others[1]]);
 const sat=keyDominance>60&&dominance>0?Math.max(0,255-dominance*1.35):255;
 const d=Math.min(dist,sat);
 const alpha=Math.max(0,Math.min(1,(d-threshold)/Math.max(1,softness)));
 data[i+3]=Math.round(data[i+3]*alpha);
 if(alpha<1&&alpha>0&&dominance>0&&keyDominance>60){const limit=Math.max(data[i+others[0]],data[i+others[1]]);data[i+axis]=Math.round(data[i+axis]-(data[i+axis]-limit)*spill*(1-alpha));}
 }
 return data;
 }
 function parseHex(s){return /^#[0-9a-f]{6}$/i.test(s)?[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)):[0,255,0];}
 function nextScroll(pos,elapsed,speed,max){return Math.max(0,Math.min(Math.max(0,max),pos+Math.max(0,Math.min(250,elapsed))*Math.max(0,speed)/1000));}
 return {keyPixels,parseHex,nextScroll};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ScreenStudioTools;
if(typeof window!=='undefined')window.ScreenStudioTools=ScreenStudioTools;
