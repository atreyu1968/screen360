'use strict';
const ScreenBrandModel=(function brandModel(){
 const styles=["classic","light","minimal"];
 function normalize(raw={}){if(!raw||typeof raw!=="object")raw={};const color=(v,f)=>/^#[0-9a-f]{6}$/i.test(v)?v:f;const logo=typeof raw.logo==="string"&&raw.logo.length<=450000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw.logo)?raw.logo:"";return {style:styles.includes(raw.style)?raw.style:"classic",background:color(raw.background,"#14263d"),accent:color(raw.accent,"#65d5c6"),foreground:color(raw.foreground,"#ffffff"),school:String(raw.school??"").trim().slice(0,100),teacher:String(raw.teacher??"").trim().slice(0,100),subtitle:String(raw.subtitle??"").trim().slice(0,140),logo};}
 function defaults(style){return normalize(style==="light"?{style,background:"#f3f6fa",accent:"#245687",foreground:"#172b42"}:style==="minimal"?{style,background:"#111827",accent:"#e2b85c",foreground:"#ffffff"}:{style:"classic"});}
 function wrap(text,measure,maxWidth){const lines=[];let line="";for(const word of String(text).trim().split(/\s+/)){const trial=line?line+" "+word:word;if(line&&measure(trial)>maxWidth){lines.push(line);line=word;}else line=trial;}if(line)lines.push(line);return lines;}
 function fit(iw,ih,w,h){if(![iw,ih,w,h].every(v=>Number.isFinite(v)&&v>0))return {w:0,h:0};const ratio=Math.min(w/iw,h/ih);return {w:iw*ratio,h:ih*ratio};}
 return {normalize,defaults,wrap,fit,styles};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ScreenBrandModel;
if(typeof window!=='undefined')window.ScreenBrandModel=ScreenBrandModel;
