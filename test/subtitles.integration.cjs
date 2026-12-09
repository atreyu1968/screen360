const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {execute}=require('../editor-main.cjs'),m=require('../subtitle-model.js');
test('extrae MP3 y añade pista seleccionable de subtítulos a MP4',{timeout:120000},async t=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'s360-subtitles-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));
 const input=path.join(dir,'source.mp4'),audio=path.join(dir,'audio.mp3'),srt=path.join(dir,'captions.srt'),out=path.join(dir,'output.mp4');
 await execute('ffmpeg',['-hide_banner','-v','error','-f','lavfi','-i','color=c=red:s=320x240:r=30','-f','lavfi','-i','sine=frequency=440','-t','2','-c:v','libx264','-c:a','aac',input]);
 await execute('ffmpeg',['-hide_banner','-nostdin','-v','error','-y','-protocol_whitelist','file,pipe','-ss','0','-i',input,'-t','1','-map','0:a:0','-vn','-ac','1','-ar','16000','-c:a','libmp3lame','-b:a','64k',audio]);
 a.ok((await fs.stat(audio)).size>0);
 await fs.writeFile(srt,m.serialize([{start:.2,end:1.5,text:'Explicación contable'}],'srt'));
 await execute('ffmpeg',['-hide_banner','-nostdin','-v','error','-n','-protocol_whitelist','file,pipe','-i',input,'-i',srt,'-map','0:v:0','-map','0:a?','-map','1:0','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=spa','-movflags','+faststart',out]);
 const streams=JSON.parse(await execute('ffprobe',['-v','error','-show_entries','stream=codec_name,codec_type:stream_tags=language','-of','json',out])).streams;
 a.equal(streams.find(s=>s.codec_type==='subtitle').codec_name,'mov_text');a.equal(streams.find(s=>s.codec_type==='subtitle').tags.language,'spa');a.equal(streams.find(s=>s.codec_type==='video').codec_name,'h264');a.equal(streams.find(s=>s.codec_type==='audio').codec_name,'aac');
 await execute('ffmpeg',['-v','error','-xerror','-i',out,'-map','0:v:0','-map','0:a:0','-f','null','-']);
});
