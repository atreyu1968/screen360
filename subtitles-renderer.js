'use strict';
const $=id=>document.getElementById(id),api=window.subtitles,m=window.ScreenSubtitleModel;let cues=[],selected=-1,source=null,working=false,dirty=false;
function say(t,error=false){$('status').textContent=t;$('status').classList.toggle('error',error);}
function controls(){for(const id of ['choose','last','import','add','start','end','text','apply','key','mode'])$(id).disabled=working;$('remove').disabled=working||selected<0;for(const id of ['markStart','markEnd','seek'])$(id).disabled=working||!source;$('transcribe').disabled=working||!source||source.audio===false;for(const id of ['srt','vtt','txt'])$(id).disabled=working||!cues.length;$('mux').disabled=working||!cues.length||!source||!source.name.toLowerCase().endsWith('.mp4');$('cancel').disabled=!working;}
function draw(){const list=$('list');list.replaceChildren();cues.forEach((c,i)=>{const b=document.createElement('button');b.className='cue'+(selected===i?' selected':'');b.disabled=working;b.textContent=m.time(c.start)+' — '+m.time(c.end)+'\n'+c.text;b.onclick=()=>chooseCue(i);list.append(b);});$('count').textContent=cues.length+' subtítulos';controls();updateCaption();}
function chooseCue(i){selected=i;const c=cues[i];$('start').value=c?.start??'';$('end').value=c?.end??'';$('text').value=c?.text??'';draw();}
function updateCaption(){const t=$('video').currentTime;$('caption').textContent=cues.filter(c=>t>=c.start&&t<c.end).map(c=>c.text).join('\n');}
$('video').ontimeupdate=updateCaption;
function discard(){return !dirty||confirm('¿Descartar los subtítulos actuales sin guardar?');}
async function action(fn){if(working)return;working=true;draw();try{await fn();}catch(e){say(e.message,true);}finally{working=false;draw();}}
function setSource(s){if(!s)return;source=s;$('video').src=s.url;$('fileInfo').textContent=s.name+(s.duration?' · '+m.time(s.duration):'');cues=[];dirty=false;chooseCue(-1);}
for(const id of ['choose','last'])$(id).onclick=()=>{if(discard())action(async()=>setSource(await api[id]()));};
$('import').onclick=()=>{if(discard())action(async()=>{const r=await api.import();if(r){cues=r;dirty=false;chooseCue(cues.length?0:-1);say('Subtítulos importados.');}});};
$('add').onclick=()=>{selected=-1;const t=source?$('video').currentTime:0;$('start').value=t.toFixed(3);$('end').value=(t+3).toFixed(3);$('text').value='';draw();$('text').focus();};
$('apply').onclick=()=>{try{const c=m.normalize([{start:Number($('start').value),end:Number($('end').value),text:$('text').value}])[0];if(selected>=0)cues.splice(selected,1);cues.push(c);cues=m.normalize(cues);dirty=true;chooseCue(cues.findIndex(x=>x.start===c.start&&x.end===c.end&&x.text===c.text));say('Subtítulo guardado en el montaje.');}catch(e){say(e.message,true);}};
$('remove').onclick=()=>{if(selected<0)return;cues.splice(selected,1);dirty=true;chooseCue(-1);};
$('markStart').onclick=()=>$('start').value=$('video').currentTime.toFixed(3);$('markEnd').onclick=()=>$('end').value=$('video').currentTime.toFixed(3);$('seek').onclick=()=>{$('video').currentTime=Number($('start').value)||0;};
$('transcribe').onclick=()=>{if(!discard())return;const key=$('key').value.trim(),mode=$('mode').value;$('key').value='';action(async()=>{$('progress').value=0;const r=await api.transcribe({key,mode});if(r.cues?.length){cues=m.normalize(r.cues);dirty=true;chooseCue(0);}say(r.error||(r.cancelled?'Cancelado.':r.cues?.length?'Transcripción generada. Revisa los tiempos y el texto.':'No se detectó texto.'),!!r.error);});};
$('cancel').onclick=()=>api.cancel().then(ok=>{if(ok)say('Cancelando…');}).catch(e=>say(e.message,true));
for(const f of ['srt','vtt','txt'])$(f).onclick=()=>action(async()=>{if(await api.export(cues,f)){if(f!=='txt')dirty=false;say('Archivo '+f.toUpperCase()+' exportado.');}});
$('mux').onclick=()=>action(async()=>{if(await api.mux(cues))say('MP4 con pista de subtítulos guardado.');});
api.onProgress(p=>{if(Number.isFinite(p.percent))$('progress').value=p.percent;say(p.message);});window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});draw();
