const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {execute,inspect}=require('../editor-main.cjs'),model=require('../editor-model.js');
test('FFmpeg: recorte, normalización, unión y audio sintético', {timeout:120000},async t=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'Screen360 test '));t.after(()=>fs.rm(dir,{recursive:true,force:true}));
 const a=path.join(dir,'con audio.mp4'),b=path.join(dir,'sin audio.mp4');
 await execute('ffmpeg',['-hide_banner','-v','error','-f','lavfi','-i','color=c=red:s=320x240:r=25','-f','lavfi','-i','sine=frequency=440:sample_rate=44100','-t','2','-c:v','libx264','-c:a','aac',a]);
 await execute('ffmpeg',['-hide_banner','-v','error','-f','lavfi','-i','color=c=blue:s=640x360:r=24','-t','2','-c:v','libx264',b]);
 const s={start:.5,end:1.5,volume:1},p=model.profile('720');
 for(const [i,input] of [a,b].entries()){const info=await inspect('ffprobe',input);assert.equal(info.audio,i===0);await execute('ffmpeg',model.args(input,path.join(dir,'clip-'+i+'.mp4'),s,info.audio,p));}
 const manifest=path.join(dir,'list.txt'),out=path.join(dir,'result.mp4');await fs.writeFile(manifest,"file 'clip-0.mp4'\nfile 'clip-1.mp4'\n");
 await execute('ffmpeg',['-hide_banner','-nostdin','-v','error','-n','-protocol_whitelist','file,pipe','-f','concat','-safe','1','-i',manifest,'-c','copy','-movflags','+faststart',out]);
 const info=await inspect('ffprobe',out);assert.equal(info.width,1280);assert.equal(info.height,720);assert.ok(info.audio);assert.ok(info.duration>1.9&&info.duration<2.2);
 const streams=JSON.parse(await execute('ffprobe',['-v','error','-show_entries','stream=codec_name','-of','json',out]));assert.deepEqual(streams.streams.map(s=>s.codec_name),['h264','aac']);
 await execute('ffmpeg',['-v','error','-xerror','-i',out,'-f','null','-']);
});
