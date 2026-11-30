const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim()+'/@playwright/mcp/node_modules/playwright-core');
const APP = 'file://' + require('path').resolve(__dirname, '../index.html');
const issues=[]; const log=(...a)=>console.log(...a);
(async()=>{
  const b = await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const ctx=await b.newContext({viewport:{width:400,height:800},acceptDownloads:true}); const p=await ctx.newPage();
  p.on('pageerror',e=>issues.push('PAGEERROR '+e)); p.on('console',m=>{ if(m.type()==='error' && !/ERR_|Failed to load resource/.test(m.text())) issues.push('CONSOLE '+m.text()); });
  await p.goto(APP);
  await p.screenshot({path:'/tmp/home.png',fullPage:true});
  const topics = await p.$$eval('[data-act=topic]',els=>els.map(e=>e.dataset.world));
  log('topics:',topics.join(','));
  const cache={};
  async function qkey(){ return p.evaluate(()=>{const c=document.querySelector('.qcard'); return c?c.innerText.replace(/\s+/g,' ').slice(0,90):''}); }
  async function play(label){
    let n=0, kinds={};
    for(; n<70; n++){
      if(await p.$('.result')) break;
      const kind = await p.evaluate(()=>{
        if(document.querySelector('#ti')) return 'type';
        if(document.querySelector('.wtile')) return 'phrasetiles';
        if(document.querySelector('.tile')) return 'tiles';
        if(document.querySelector('.ans')) return 'choice';
        if(document.querySelector('.fig .part')) return 'tap';
        return 'none';});
      kinds[kind]=(kinds[kind]||0)+1;
      const key=await qkey();
      if(kind==='choice'){
        const want=cache[key];
        const btns=await p.$$('.ans');
        let target=btns[0];
        if(want){ for(const bt of btns){ if((await bt.getAttribute('data-val'))===want){target=bt;break;} } }
        await target.click();
        const ok=await p.$('.ans.ok'); if(ok && !(await p.$('.fb.good'))) cache[key]=await ok.getAttribute('data-val');
      } else if(kind==='tiles'){
        for(let i=0;i<30 && !(await p.$('.fb:not(.idle)'));i++) await p.click('[data-act=hint]').catch(()=>{});
      } else if(kind==='phrasetiles'){
        for(let i=0;i<30 && !(await p.$('.fb.good, .fb.bad:has([data-act=next])'));i++) await p.click('[data-act=whint]').catch(()=>{});
      } else if(kind==='type'){
        const want=cache[key];
        if(want){ await p.fill('#ti',want); await p.keyboard.press('Enter'); }
        else { await p.fill('#ti','zzz'); await p.keyboard.press('Enter'); await p.fill('#ti','qqq'); await p.keyboard.press('Enter'); const v=await p.inputValue('#ti'); if(v && v!=='qqq') cache[key]=v; }
      } else if(kind==='tap'){
        const w=(await p.evaluate(()=>{const q=document.querySelector('.qbig'); return q?q.textContent.trim():'';}));
        const groups = await p.$$('.fig .part'); let found=0;
        for(const g of groups){ const parts=(await g.getAttribute('data-parts')||'').split(','); if(!parts.includes(w)) continue; found++;
          const bb=await g.evaluate(el=>{const r=el.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]});
          await g.evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
          if(await p.$('.fb.good')) break; }
        if(!found) issues.push(label+' tap: no part group for "'+w+'"');
      } else { issues.push(label+' unknown question kind: '+key); break; }
      try{ await p.waitForSelector('.fb:not(.idle), .result',{timeout:3000}); }catch(e){ issues.push(label+' stuck kind='+kind+' q='+key); break; }
      if(await p.$('[data-act=next]')) await p.click('[data-act=next]',{timeout:1500}).catch(()=>{});
    }
    const ok=!!(await p.$('.result'));
    log((ok?'OK  ':'FAIL')+' '+label+' kinds='+JSON.stringify(kinds)); if(!ok) issues.push(label+' no result');
    return ok;
  }
  for(const t of topics){
    const modes=[];
    await p.click(`[data-act=topic][data-world=${t}]`);
    const ms=await p.$$eval('[data-act=play][data-mode]',els=>els.map(e=>e.dataset.mode));
    for(const m of ms){
      if(!(await p.$(`[data-act=play][data-world=${t}][data-mode=${m}]`))){ await p.click('[data-act=home]'); await p.click(`[data-act=topic][data-world=${t}]`); }
      await p.click(`[data-act=play][data-world=${t}][data-mode=${m}]`);
      await play(t+'/'+m);
      if(t==='body'&&m==='phrases') await p.screenshot({path:'/tmp/result.png'});
      await p.click('[data-act=home]');
      await p.click(`[data-act=topic][data-world=${t}]`);
    }
    await p.click('[data-act=home]');
  }
  // challenge
  const ch=await p.$('[data-act=play][data-world=mix]');
  if(ch){ await ch.click(); await play('challenge'); await p.click('[data-act=home]'); }
  log('--- style / pets ---');
  if(await p.$('[data-act=openStyle]')){
    await p.click('[data-act=openStyle]'); await p.screenshot({path:'/tmp/style.png'});
    const pets=await p.$$('[data-act=setPet]'), bgs=await p.$$('[data-act=setBg]');
    log('pets',pets.length,'bgs',bgs.length);
    for(const e of pets.slice(0,3)) await e.click().catch(()=>{});
    for(const e of bgs.slice(0,3)) await e.click().catch(()=>{});
    await p.screenshot({path:'/tmp/style2.png'});
    await p.click('[data-act=closeModal]').catch(()=>{});
  }
  // export/import
  await p.click('[data-act=exportOpen]'); const code=await p.inputValue('#codebox');
  await p.click('[data-act=closeModal]');
  const before=await p.evaluate(()=>localStorage.getItem('zippo-hunger-v1'));
  await p.click('[data-act=resetAsk]'); await p.click('[data-act=resetYes]');
  await p.click('[data-act=importOpen]'); await p.fill('#codebox',code); await p.click('[data-act=importCheck]'); await p.click('[data-act=importApply]');
  const after=await p.evaluate(()=>localStorage.getItem('zippo-hunger-v1'));
  const bj=JSON.parse(before), aj=JSON.parse(after);
  log('export/import roundtrip:', bj.xp===aj.xp && JSON.stringify(bj.mastery)===JSON.stringify(aj.mastery), 'xp',aj.xp);
  await p.click('[data-act=album]'); await p.screenshot({path:'/tmp/album.png',fullPage:true});
  log('ISSUES:', issues.length? issues : 'none');
  await b.close();
})().catch(e=>{console.log('ERR',e.stack);process.exit(1)});
