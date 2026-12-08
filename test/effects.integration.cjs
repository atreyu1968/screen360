const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {execute,inspect}=require('../editor-main.cjs'),m=require('../editor-model.js'),fx=require('../editor-effects.js');
test('exportación con fundidos, normalización y capítulos',{timeout:120000},async t=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'s360-effects-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));
 const input=path.join(dir,'source.mp4'),out=path.join(dir,'final.mp4'),part=path.join(dir,'clip.mp4'),meta=path.join(dir,'chapters.txt');
 await execute('ffmpeg',['-hide_banner','-v','error','-f','lavfi','-i','color=c=red:s=320x240:r=30','-f','lavfi','-i','sine=frequency=440','-t','2','-c:v','libx264','-c:a','aac',input]);
 const s={start:0,end:2,volume:1};await execute('ffmpeg',m.args(input,part,s,true,m.profile('720'),fx.filters(2,{in:.3,out:.3},true,true)));
 const info=await inspect('ffprobe',part);await fs.writeFile(meta,fx.chapterFile([{title:'Explicación',duration:info.duration}]));
 await execute('ffmpeg',['-v','error','-i',part,'-f','ffmetadata','-i',meta,'-map','0:v:0','-map','0:a:0','-map_metadata','1','-map_chapters','1','-c','copy',out]);
 const chapters=JSON.parse(await execute('ffprobe',['-v','error','-show_chapters','-of','json',out]));a.equal(chapters.chapters[0].tags.title,'Explicación');await execute('ffmpeg',['-v','error','-xerror','-i',out,'-f','null','-']);
});
