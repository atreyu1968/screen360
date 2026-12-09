'use strict';
const ScreenSceneModel = (function sceneModel(){
 const kinds=["screen","screen2","camera","camera2","ipcam","cameraNDI","text","image"],clamp=(n,a,b,d=a)=>Number.isFinite(Number(n))?Math.max(a,Math.min(b,Number(n))):d;
 function rect(r={}){const w=clamp(r.w,.03,1,.4),h=clamp(r.h,.03,1,.3);return {x:clamp(r.x,0,1-w,0),y:clamp(r.y,0,1-h,0),w,h};}
 function layer(r){if(!r||!kinds.includes(r.kind)||typeof r.id!=="string"||!r.id)return null;return {id:r.id.slice(0,80),kind:r.kind,...rect(r),hidden:!!r.hidden,cover:!!r.cover,text:String(r.text??"").slice(0,200),color:/^#[0-9a-f]{6}$/i.test(r.color)?r.color:"#ffffff",font:clamp(r.font,.015,.15,.05),src:r.kind==="image"&&typeof r.src==="string"&&r.src.length<=1200000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(r.src)?r.src:""};}
 function normalize(input){if(!Array.isArray(input))return [];const seen=new Set();return input.slice(0,24).filter(s=>s&&typeof s.id==="string"&&/^custom-[a-z0-9-]+$/.test(s.id)&&!seen.has(s.id)&&seen.add(s.id)).map(s=>{const ids=new Set();return {id:s.id,name:String(s.name||"Escena").slice(0,60),layers:(Array.isArray(s.layers)?s.layers:[]).slice(0,20).map(layer).filter(l=>l&&!ids.has(l.id)&&ids.add(l.id))};});}
 function reorder(arr,id,delta){const i=arr.findIndex(l=>l.id===id),j=i+delta;if(i<0||j<0||j>=arr.length)return arr.slice();const a=arr.slice();[a[i],a[j]]=[a[j],a[i]];return a;}
 function drag(r,dx,dy,resize){return resize?rect({...r,w:clamp(r.w+dx,.03,1-r.x,r.w),h:clamp(r.h+dy,.03,1-r.y,r.h)}):rect({...r,x:r.x+dx,y:r.y+dy});}
 function hit(layers,x,y){return layers.slice().reverse().find(l=>!l.hidden&&x>=l.x&&x<=l.x+l.w&&y>=l.y&&y<=l.y+l.h)||null;}
 function problem(s,isLive,hide){if(!s)return "Escena no disponible.";const v=s.layers.filter(l=>!l.hidden&&!(hide&&l.kind.startsWith("camera")));if(!v.length)return "Añade una capa visible a la escena.";for(const l of v){if(kinds.slice(0,6).includes(l.kind)&&!isLive(l.kind))return "Conecta "+l.kind+" para utilizar esta escena.";if(l.kind==="image"&&!l.src)return "Selecciona la imagen de la capa.";if(l.kind==="text"&&!l.text.trim())return "Introduce texto en la capa.";}return "";}
 return {rect,layer,normalize,reorder,drag,hit,problem,kinds};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ScreenSceneModel;
if(typeof window!=='undefined')window.ScreenSceneModel=ScreenSceneModel;
