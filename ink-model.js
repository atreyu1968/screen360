'use strict';
const ScreenInkModel=(function inkModel(){
 const clamp=(n)=>Math.min(1,Math.max(0,Number.isFinite(n)?n:0));
 const point=(x,y)=>({x:clamp(x),y:clamp(y)});
 function distance(p,a,b,aspect=16/9){const dx=(b.x-a.x)*aspect,dy=b.y-a.y,px=(p.x-a.x)*aspect,py=p.y-a.y;const t=dx||dy?Math.min(1,Math.max(0,(px*dx+py*dy)/(dx*dx+dy*dy))):0;return Math.hypot(px-dx*t,py-dy*t);}
 function segments(s){const p=s.points,a=p[0],b=p[p.length-1];if(s.kind==="rect")return [a,{x:b.x,y:a.y},b,{x:a.x,y:b.y},a];if(s.kind==="ellipse"){const cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,rx=Math.abs(b.x-a.x)/2,ry=Math.abs(b.y-a.y)/2;return Array.from({length:41},(_,i)=>({x:cx+rx*Math.cos(i*Math.PI/20),y:cy+ry*Math.sin(i*Math.PI/20)}));}return p;}
 function hit(s,p,aspect){const a=segments(s),tol=.018+s.width/2;return a.length===1?distance(p,a[0],a[0],aspect)<=tol:a.some((q,i)=>i>0&&distance(p,a[i-1],q,aspect)<=tol);}
 function erase(strokes,p,aspect){const i=strokes.findLastIndex(s=>hit(s,p,aspect));return i<0?strokes:strokes.filter((_,j)=>i!==j);}
 function push(history,strokes){return [...history.slice(-39),strokes];}
 function arrow(a,b,w,h){const x=b.x*w,y=b.y*h,angle=Math.atan2((b.y-a.y)*h,(b.x-a.x)*w),len=Math.min(h*.045,Math.hypot((b.x-a.x)*w,(b.y-a.y)*h)*.35);return [x-len*Math.cos(angle-.5),y-len*Math.sin(angle-.5),x-len*Math.cos(angle+.5),y-len*Math.sin(angle+.5)];}
 return {point,distance,segments,hit,erase,push,arrow};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ScreenInkModel;
if(typeof window!=='undefined')window.ScreenInkModel=ScreenInkModel;
