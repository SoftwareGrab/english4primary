const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim()+'/@playwright/mcp/node_modules/playwright-core');
const APP = 'file://' + require('path').resolve(__dirname, '../index.html');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const p=await (await b.newContext({viewport:{width:400,height:800}})).newPage();
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto(APP);
 const seen={};
 for(let r=0;r<40&&Object.keys(seen).length<6;r++){
  await p.click('[data-act=topic][data-world=body]');await p.click('[data-act=play][data-mode=pick]');
  for(let i=0;i<14;i++){
   if(await p.$('.result'))break;
   if(await p.$('.pointer')){
     const info=await p.evaluate(()=>{const g=document.querySelector('.pointer').getBoundingClientRect();return {x:Math.round(g.right),y:Math.round(g.top+g.height/2)}});
     const key=info.x+','+info.y;
     if(!seen[key]){seen[key]=1;await p.screenshot({path:'/tmp/arrow'+Object.keys(seen).length+'.png'});}
   }
   const a=await p.$$('.ans'); if(a.length) await a[0].click({timeout:1500}).catch(()=>{}); else { const q=await p.$$('.fig .part'); if(q.length) await q[0].dispatchEvent('click'); }
   await p.waitForTimeout(1900);
  }
  if(await p.$('.result')) await p.goto(APP);
 }
 console.log(Object.keys(seen).length,errs);await b.close();})();
