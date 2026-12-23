import pkg from '/opt/npm-tools/node_modules/playwright/index.js';
const { chromium } = pkg;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const logs=[]; p.on('pageerror',e=>logs.push('ERR '+e.stack.split('\n').slice(0,2).join(' | ')));
const vue=()=>p.evaluate(()=>document.querySelector('.vue.active').id.replace('vue-',''));
await p.goto('http://localhost:8765/v6.html?role=operateur'); await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('sidp-list-item[data-type="REF"]').click()); await p.waitForTimeout(300);
const r = {};
for (const portee of ['Cantonale', 'Fédérale']) {
  await p.click('#btn-creer'); await p.waitForTimeout(600);
  await p.evaluate(l=>[...document.querySelectorAll('sidp-radio[name="portee"]')].find(x=>x.getAttribute('label')===l).click(), portee); await p.waitForTimeout(300);
  await p.locator('#f-numero').click(); await p.keyboard.type(portee === 'Fédérale' ? '98' : '99'); await p.locator('#f-objet').click(); await p.keyboard.type('la loi de test');
  await p.evaluate(()=>{ const d=document.querySelector('#f-adoption'); d.value='2026-11-06'; d.dispatchEvent(new Event('change')); });
  await p.locator('#f-publication').click(); await p.keyboard.type('20.12.2026'); await p.waitForTimeout(200);
  await p.locator('#f-seuil').click(); await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace'); await p.waitForTimeout(200);
  const btn = await p.evaluate(()=>[...document.querySelectorAll('#vue-creation sidp-button[filled]')].map(b=>b.id).join());
  await p.evaluate(id=>document.querySelector('#'+id).click(), btn.split(',')[0]); await p.waitForTimeout(600);
  await p.screenshot({path:'captures-v63-'+portee+'.png', fullPage:true});
  r[portee] = { seuilVal: await p.evaluate(()=>document.querySelector('#f-seuil').value), btn, alerte: await p.evaluate(()=>[...document.querySelectorAll('#vue-creation sidp-text-field')].filter(f=>f.error).map(f=>f.id+':'+f.error).join(' | ')), vue: await vue(), erreur: await p.evaluate(()=>document.querySelector('#f-seuil').error), seuil: await p.evaluate(()=>[...document.querySelectorAll('#o-infos dt, #o-infos .info-libelle')].length ? document.querySelector('#o-infos').innerText.replace(/\s+/g,' ') : '') };
  if (r[portee].vue !== 'collectes' && r[portee].vue !== 'operation') { await p.evaluate(()=>document.querySelector('#vue-creation [data-retour]')?.click()); await p.waitForTimeout(400); }
}
await p.screenshot({path:'captures-v63-fed-cree.png'});
console.log(JSON.stringify(r,null,1), logs); await b.close();
