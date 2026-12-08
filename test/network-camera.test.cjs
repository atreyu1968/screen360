const {test}=require('node:test'),a=require('node:assert/strict'),{validate,args,FrameCollector}=require('../network-camera.cjs');
test('acepta dirección RTSP',()=>a.equal(validate('rtsp://192.168.1.50:554/live'),'rtsp://192.168.1.50:554/live'));
test('rechaza HTTP y archivos locales',()=>{for(const u of ['http://127.0.0.1','file:///c:/x','-i','rtsp://'])a.throws(()=>validate(u));});
test('rechaza caracteres de control',()=>a.throws(()=>validate('rtsp://cam/x\n')));
test('argumentos sin shell, TCP y sin audio',()=>{const r=args('rtsp://cam/live');a.ok(r.includes('tcp'));a.ok(r.includes('-an'));a.equal(r.at(-1),'pipe:1');});
test('fotograma dividido en varios fragmentos',()=>{const c=new FrameCollector(4);c.push(Buffer.from([1,2]));a.equal(c.frame(),null);c.push(Buffer.from([3,4]));a.deepEqual([...c.frame().data],[1,2,3,4]);});
test('conserva únicamente el último fotograma completo',()=>{const c=new FrameCollector(4);c.push(Buffer.from([1,2,3,4,5,6,7,8,9]));a.equal(c.frame().seq,2);a.deepEqual([...c.frame().data],[5,6,7,8]);a.equal(c.frame(2),null);c.push(Buffer.from([10,11,12]));a.deepEqual([...c.frame(2).data],[9,10,11,12]);});
test('la copia recibida no modifica el fotograma',()=>{const c=new FrameCollector(4);c.push(Buffer.from([1,2,3,4]));c.frame().data[0]=99;a.equal(c.frame().data[0],1);});
