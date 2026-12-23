import pkg from '/opt/npm-tools/node_modules/playwright/index.js';
const { chromium } = pkg;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const logs=[]; p.on('pageerror',e=>logs.push('ERR '+e.message));
const vue=()=>p.evaluate(()=>document.querySelector('.vue.active').id.replace('vue-',''));
await p.goto('http://localhost:8765/v6.html?role=operateur'); await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('sidp-list-item[data-type="REF"]').click()); await p.waitForTimeout(300);
await p.click('#tout-deplier'); await p.waitForTimeout(400);
const r = { sousLignes: await p.evaluate(()=>[...document.querySelectorAll('#tableau-collectes tbody tr:not(.ligne-operation)')].map(tr=>[...tr.querySelectorAll('.cellule-actions > *')].map(x=>x.tagName==='SPAN'?'_':x.title.split(' ').slice(0,3).join(' ')).join(' | '))),
  oeil: await p.evaluate(()=>document.querySelectorAll('#tableau-collectes sidp-icon-button[title^="Voir"]').length) };
await p.screenshot({path:'captures-v67-liste.png'});
// comité sans lot à moi : Comité Martin (REF41-2)
await p.evaluate(()=>[...document.querySelectorAll('#tableau-collectes tbody tr:not(.ligne-operation) sidp-icon-button[title^="Saisir pour"]')][0]?.click()); await p.waitForTimeout(700);
r.saisie = [await vue(), await p.evaluate(()=>document.querySelector('#s-contexte').textContent)];
await p.click('#btn-renommer-lot'); await p.waitForTimeout(400);
await p.locator('#rn-titre').click(); await p.keyboard.press('Control+A'); await p.keyboard.type('Envoi du comité Martin');
await p.click('#rn-valider'); await p.waitForTimeout(400);
r.renomme = await p.evaluate(()=>document.querySelector('#s-contexte').textContent);
await p.screenshot({path:'captures-v67-saisie.png'});
console.log(JSON.stringify(r,null,1), logs); await b.close();
