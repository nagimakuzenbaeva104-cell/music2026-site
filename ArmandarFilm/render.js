const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const mode=process.argv[2];const fps=+process.argv[3]||30;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:720,height:1280}});
p.on('console',m=>console.log('console:',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForFunction('window.READY',{timeout:30000});
const T=await p.evaluate('TOTAL');console.log('total',T);
if(mode==='preview'){const ts=process.argv.slice(3).map(Number);for(const t of ts){await p.evaluate(t=>renderAt(t),t);await p.screenshot({path:`prev_${t}.png`})}}
else{fs.mkdirSync('frames',{recursive:true});const n=Math.ceil(T*fps);for(let i=+(process.argv[4]||0);i<n;i++){await p.evaluate(t=>renderAt(t),i/fps);await p.screenshot({path:`frames/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});if(i%100==0)console.log(i,'/',n)}}
await b.close()})();
