const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {createEngine,verify}=require('../media-engine.cjs'),{execute,inspect}=require('../editor-main.cjs');
test('descarga, SHA-256, extracción, persistencia y codificación del motor gestionado',{timeout:900000,skip:process.platform!=='win32'},async t=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'Screen360 engine test '));
 t.after(()=>fs.rm(dir,{recursive:true,force:true}));
 const engine=createEngine(dir);const p=await engine.install(msg=>console.log(msg));a.equal(p.kind,'local');
 a.ok(path.isAbsolute(p.ffmpeg));a.equal(createEngine(dir).resolve().ffmpeg,p.ffmpeg);await verify(p);
 const provenance=JSON.parse(await fs.readFile(path.join(path.dirname(p.ffmpeg),'provenance.json'),'utf8'));
 a.match(provenance.sha256,/^[a-f0-9]{64}$/);a.equal(new URL(provenance.url).hostname,'www.gyan.dev');
 const out=path.join(dir,'prueba.mp4');await execute(p.ffmpeg,['-hide_banner','-v','error','-f','lavfi','-i','color=c=blue:s=320x240:r=30','-f','lavfi','-i','sine=frequency=440','-t','1','-c:v','libx264','-c:a','aac',out]);const info=await inspect(p.ffprobe,out);a.equal(info.width,320);a.equal(info.height,240);a.ok(info.audio);a.ok(info.duration>.9&&info.duration<1.2);
});
