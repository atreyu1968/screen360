'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
for(const [file,expected] of [['main.cjs',['picker.html','AulaREC360.html']],['editor-main.cjs',['editor.html']],['library-main.cjs',['library.html']],['subtitles-main.cjs',['subtitles.html']]]){
 test('carga independiente del directorio de arranque: '+file,()=>{const src=fs.readFileSync(path.join(root,file),'utf8');const names=[...src.matchAll(/\.loadFile\(require\('node:path'\)\.join\(__dirname,'([^']+)'\)\)/g)].map(m=>m[1]);a.deepEqual(names,expected);for(const n of names)a.ok(fs.existsSync(path.join(root,n)),n);a.equal([...src.matchAll(/\.loadFile\(/g)].length,names.length);});
}
