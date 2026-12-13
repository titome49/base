const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const root = __dirname;
const srv = http.createServer((req,res)=>{ const p=path.join(root, decodeURIComponent(req.url.split('?')[0])==='/'?'index.html':decodeURIComponent(req.url.split('?')[0])); if(!fs.existsSync(p)){res.writeHead(404);return res.end();} res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':'text/html'}); fs.createReadStream(p).pipe(res); }).listen(8765);
(async()=>{
  const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const pg = await b.newPage({viewport:{width:1600,height:1000}, deviceScaleFactor:2});
  pg.on('console', m=>console.log('console:', m.text())); pg.on('pageerror', e=>console.log('err:', e.message));
  await pg.goto('http://localhost:8765/index.html');
  await pg.waitForFunction(()=>window.__ready, null, {timeout:60000});
  await pg.waitForTimeout(500);
  await pg.screenshot({path: process.argv[2] || 'out.png'});
  await b.close(); srv.close();
})();
