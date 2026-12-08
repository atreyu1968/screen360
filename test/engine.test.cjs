const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),{createEngine,checksum,validId}=require('../media-engine.cjs');
const hash='a'.repeat(64),id='engine-12345678-1234-1234-1234-123456789abc';
test('SHA-256 simple',()=>a.equal(checksum(hash),hash));
test('SHA-256 con nombre',()=>a.equal(checksum(hash.toUpperCase()+'  archivo.zip\r\n'),hash));
test('rechaza checksum incorrecto',()=>a.throws(()=>checksum('error')));
test('identificador restringido',()=>{a.ok(validId(id));a.ok(!validId('../otro'));});
test('usa PATH si no hay motor local',async t=>{const dir=await fs.mkdtemp(path.join(os.tmpdir(),'s360-engine-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));a.equal(createEngine(dir).resolve().kind,'PATH');});
test('resuelve motor local persistente',async t=>{const dir=await fs.mkdtemp(path.join(os.tmpdir(),'s360-engine-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));await fs.mkdir(path.join(dir,id));for(const f of ['ffmpeg.exe','ffprobe.exe'])await fs.writeFile(path.join(dir,id,f),'test');await fs.writeFile(path.join(dir,'current.json'),JSON.stringify({id}));a.equal(createEngine(dir).resolve().ffmpeg,path.join(dir,id,'ffmpeg.exe'));});
test('motor incompleto vuelve a PATH',async t=>{const dir=await fs.mkdtemp(path.join(os.tmpdir(),'s360-engine-'));t.after(()=>fs.rm(dir,{recursive:true,force:true}));await fs.writeFile(path.join(dir,'current.json'),JSON.stringify({id}));a.equal(createEngine(dir).resolve().kind,'PATH');});
