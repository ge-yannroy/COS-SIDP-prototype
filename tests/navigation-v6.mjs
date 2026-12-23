import pkg from '/opt/npm-tools/node_modules/playwright/index.js';
const { chromium } = pkg;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const logs=[]; p.on('pageerror',e=>logs.push('ERR '+e.message));
const vue=()=>p.evaluate(()=>document.querySelector('.vue.active').id.replace('vue-',''));
const sel=()=>p.evaluate(()=>[...document.querySelectorAll('sidp-list [data-vue]')].filter(i=>i.hasAttribute('selected')).map(i=>i.getAttribute('text')).join());
await p.goto('http://localhost:8765/v6.html?role=operateur'); await p.waitForTimeout(2000);
const r = { build: await p.evaluate(()=>document.body.innerText.match(/build [\d.]+/)?.[0]), vue: await vue(), menu: await p.evaluate(()=>[...document.querySelectorAll('sidp-list [data-vue]')].map(i=>i.getAttribute('text')+' '+i.textContent.trim())), sel: await sel() };
await p.screenshot({path:'captures-v6-liste.png'});
await p.evaluate(()=>document.querySelector('sidp-list-item[data-type="REF"]').click()); await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('#tableau-collectes tr.ligne-operation sidp-icon-button[title^="Lots de"]').click()); await p.waitForTimeout(600);
r.lots = { vue: await vue(), sel: await sel(), tabs: await p.evaluate(()=>[...document.querySelectorAll('#onglets-objet sidp-primary-tab')].map(t=>t.textContent)),
  rows: await p.evaluate(()=>[...document.querySelectorAll('#tableau-o-lots tbody tr')].slice(0,3).map(t=>t.innerText.replace(/\s+/g,' '))),
  total: await p.evaluate(()=>document.querySelector('#tableau-o-lots tr.ligne-total')?.innerText.replace(/\s+/g,' ')),
  debord: await p.evaluate(()=>{ const c=document.querySelector('#tableau-o-lots').closest('.table-container'); return c.scrollWidth-c.clientWidth; }) };
await p.screenshot({path:'captures-v6-lots.png'});
await p.evaluate(()=>document.querySelector('#ong-o-membres').click()); await p.waitForTimeout(300);
r.membres = await p.evaluate(()=>[document.querySelectorAll('#tableau-o-membres tbody tr').length, document.querySelector('#tableau-o-membres tr.ligne-total')?.innerText.replace(/\s+/g,' ')]);
await p.screenshot({path:'captures-v6-membres.png'});
await p.evaluate(()=>document.querySelector('#ong-o-comites').click()); await p.waitForTimeout(300);
await p.screenshot({path:'captures-v6-comites.png'});
console.log(JSON.stringify(r,null,1), logs); await b.close();
