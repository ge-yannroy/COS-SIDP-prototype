import pkg from '/opt/npm-tools/node_modules/playwright/index.js';
const { chromium } = pkg;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const logs=[]; p.on('pageerror',e=>logs.push('ERR '+e.stack.split('\n').slice(0,2).join(' | ')));
const vue=()=>p.evaluate(()=>document.querySelector('.vue.active').id.replace('vue-',''));
const r={};
await p.goto('http://localhost:8765/v6.html?role=operateur'); await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('sidp-list-item[data-type="REF"]').click()); await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('#tableau-collectes tr.ligne-operation sidp-icon-button[title^="Lots de"]').click()); await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('#tableau-o-lots sidp-icon-button[title^="Saisir"]').click()); await p.waitForTimeout(800);
r.ouvert = { vue: await vue(), repere: await p.evaluate(()=>document.querySelector('#s-repere').textContent), resume: await p.evaluate(()=>document.querySelector('#t-feuille-resume').textContent),
  rows: await p.evaluate(()=>document.querySelectorAll('#lignes tbody tr').length), dernier: await p.evaluate(()=>document.querySelector('#lignes tbody tr:last-child').innerText.trim()),
  champs: await p.evaluate(()=>[...document.querySelectorAll('#vue-saisie .recherche sidp-text-field')].map(f=>f.getAttribute('label'))),
  focus: await p.evaluate(()=>document.activeElement?.id), compteurs: await p.evaluate(()=>document.querySelector('#compteurs').innerText.replace(/\s+/g,' ').slice(0,160)) };
await p.screenshot({path:'captures-v62-saisie.png'});
await p.evaluate(()=>document.querySelector('#lignes tr.ligne-chargement').scrollIntoView()); await p.waitForTimeout(900);
r.apresDefil = await p.evaluate(()=>document.querySelectorAll('#lignes tbody tr').length);
// recherche date de naissance puis nom
await p.evaluate(()=>document.querySelector('#vue-saisie').scrollIntoView());
const nais = await p.evaluate(()=>{ return null; });
await p.locator('#r-naissance').click(); await p.keyboard.type('1'); await p.waitForTimeout(200);
await p.keyboard.press('Backspace'); await p.waitForTimeout(200);
const one = await p.evaluate(()=>document.querySelectorAll('#resultats tbody tr').length);
await p.locator('#r-nom').click(); await p.keyboard.type('mar'); await p.waitForTimeout(300);
r.recherche = await p.evaluate(()=>[...document.querySelectorAll('#resultats tbody tr')].map(t=>t.cells[0].textContent+' '+t.cells[1].textContent+' '+t.cells[2].textContent));
await p.keyboard.press('Enter'); await p.waitForTimeout(400);
r.apresSaisie = [await p.evaluate(()=>document.querySelector('#s-repere').textContent), await p.evaluate(()=>document.querySelector('#lignes tbody tr').innerText.replace(/\s+/g,' ')), await p.evaluate(()=>document.activeElement?.id)];
console.log(JSON.stringify(r,null,1), logs); await b.close();
