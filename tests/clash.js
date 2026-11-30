const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim()+'/@playwright/mcp/node_modules/playwright-core');
const APP = 'file://' + require('path').resolve(__dirname, '../index.html');
const P=[['teeth','mouth'],['legs','knee'],['arms','hands'],['arms','shoulders'],['hands','shoulders'],['hands','fingers'],['face','eyes'],['face','nose'],['face','ears'],['face','hair'],['face','mouth']];
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const p=await (await b.newContext({viewport:{width:400,height:800}})).newPage();
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto(APP);
 await p.click('[data-act=topic][data-world=body]');await p.click('[data-act=play][data-mode=pick]');
 let n=0,bad=0;const t0=Date.now();
 while(Date.now()-t0<80000){
  if(await p.$('.result')){await p.goto(APP);await p.click('[data-act=topic][data-world=body]');await p.click('[data-act=play][data-mode=pick]');continue;}
  const arr=await p.evaluate(()=>document.querySelector('.fig[data-arrow]')?.dataset.arrow);
  const ans=await p.$$eval('.ans',e=>e.map(x=>x.dataset.val));
  if(arr){n++;for(const [x,y] of P){if((arr===x&&ans.includes(y))||(arr===y&&ans.includes(x)))bad++;}}
  const a=await p.$$('.ans'); if(a.length) await a[0].click({timeout:800}).catch(()=>{});
  await p.waitForTimeout(1750);
 }
 console.log('questions',n,'clashes',bad,errs);await b.close();})();
