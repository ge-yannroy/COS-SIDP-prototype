import pkg from '/opt/npm-tools/node_modules/playwright/index.js';
const { chromium } = pkg;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const logs=[]; p.on('pageerror',e=>logs.push('ERR '+e.message));
const vue=()=>p.evaluate(()=>document.querySelector('.vue.active').id.replace('vue-',''));
await p.goto('http://localhost:8765/v6.html?role=operateur'); await p.waitForTimeout(2000);
const r={};
for (const t of ['IN','REF','PP','LC']) {
  await p.evaluate(t=>document.querySelector(`sidp-list-item[data-type="${t}"]`).click(), t); await p.waitForTimeout(300);
  r[t] = await p.evaluate(()=>[...document.querySelectorAll('#tableau-collectes tr.ligne-operation')].map(tr=>[...tr.querySelectorAll('.cellule-actions sidp-icon-button')].map(b=>(b.hasAttribute('disabled')?'(off)':'')+b.title).join(' | ')));
}
await p.evaluate(()=>document.querySelector('sidp-list-item[data-type="REF"]').click()); await p.waitForTimeout(300);
await p.screenshot({path:'captures-v64-liste.png'});
await p.evaluate(()=>document.querySelector('#tableau-collectes tr.ligne-operation sidp-icon-button[title^="Reprendre"]').click()); await p.waitForTimeout(600);
r.clic = [await vue(), await p.evaluate(()=>document.querySelector('#s-contexte').textContent), await p.evaluate(()=>document.querySelector('#vue-saisie [data-retour]')?.title)];
console.log(JSON.stringify(r,null,1), logs); await b.close();
