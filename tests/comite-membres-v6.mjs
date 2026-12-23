import pkg from '/opt/npm-tools/node_modules/playwright/index.js';
const { chromium } = pkg;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const logs=[]; p.on('pageerror',e=>logs.push('ERR '+e.stack.split('\n').slice(0,2).join(' | ')));
const vue=()=>p.evaluate(()=>document.querySelector('.vue.active').id.replace('vue-',''));
const r={};
await p.goto('http://localhost:8765/v6.html?role=operateur'); await p.waitForTimeout(2000);
const ouvrirObjet = async (type, idx=0) => {
  await p.evaluate(t=>document.querySelector(`sidp-list-item[data-type="${t}"]`).click(), type); await p.waitForTimeout(300);
  await p.evaluate(i=>document.querySelectorAll('#tableau-collectes tr.ligne-operation sidp-icon-button[title^="Voir"]')[i].click(), idx); await p.waitForTimeout(500);
};
// comité sur un REF cantonal
await ouvrirObjet('REF');
await p.evaluate(()=>document.querySelector('#ong-o-comites').click()); await p.waitForTimeout(200);
await p.evaluate(()=>document.querySelector('#btn-ajouter-collecte').click()); await p.waitForTimeout(600);
r.comite = { vue: await vue(), origineVisible: await p.evaluate(()=>!!document.querySelector('#ec-bloc-origine')?.getClientRects().length),
  h2: await p.evaluate(()=>[...document.querySelectorAll('#vue-edition-collecte h2')].filter(h=>h.getClientRects().length).map(h=>h.textContent.trim().split('\n')[0])) };
await p.screenshot({path:'captures-v63-comite.png', fullPage:true});
await p.evaluate(()=>document.querySelector('#btn-personne-form').click()); await p.waitForTimeout(500);
r.modaleCAN = await p.evaluate(()=>({ champs: [...document.querySelectorAll('#np-recherche-champs sidp-text-field, #np-recherche-champs sidp-select')].map(f=>f.getAttribute('label')), manuel: !document.querySelector('#np-manuel-lien').classList.contains('masquee') }));
await p.locator('#np-r-naissance').click(); await p.keyboard.type('carouge'); await p.waitForTimeout(300);
r.rechercheAdresse = await p.evaluate(()=>[...document.querySelectorAll('#np-resultats li')].slice(0,3).map(l=>l.innerText.replace(/\s+/g,' ')));
await p.screenshot({path:'captures-v63-membre-can.png'});
await p.evaluate(()=>document.querySelector('#modale-personne').close('x')); await p.waitForTimeout(300);
// fédéral : IN FED 12
await ouvrirObjet('IN', 1);
r.objetFed = await p.evaluate(()=>document.querySelector('#o-titre').textContent);
await p.evaluate(()=>document.querySelector('#ong-o-comites').click()); await p.waitForTimeout(200);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('#tableau-op-collectes sidp-icon-button')].find(x=>x.title.startsWith('Modifier')); b.click(); }); await p.waitForTimeout(600);
await p.evaluate(()=>document.querySelector('#btn-personne-form').click()); await p.waitForTimeout(500);
r.modaleFED = await p.evaluate(()=>!document.querySelector('#np-manuel-lien').classList.contains('masquee'));
await p.evaluate(()=>document.querySelector('#np-manuel-lien').click()); await p.waitForTimeout(400);
r.manuelChamps = await p.evaluate(()=>[...document.querySelectorAll('#np-manuel .champs > sidp-text-field')].map(f=>f.getAttribute('label')));
await p.screenshot({path:'captures-v63-membre-fed.png'});
await p.evaluate(()=>document.querySelector('#modale-personne').close('x')); await p.waitForTimeout(300);
// création d'objet : CAN vide = erreur ; FED vide = ok
await p.evaluate(()=>document.querySelector('sidp-list-item[data-type="REF"]').click()); await p.waitForTimeout(300);
await p.click('#btn-creer'); await p.waitForTimeout(600);
r.groupeType = await p.evaluate(()=>document.querySelector('#groupe-type').hidden);
r.seuilCAN = await p.evaluate(()=>[document.querySelector('#f-seuil').getAttribute('label'), document.querySelector('#f-seuil').hasAttribute('required')]);
await p.evaluate(()=>[...document.querySelectorAll('sidp-radio[name="portee"]')].find(x=>x.getAttribute('label')==='Fédérale').click()); await p.waitForTimeout(400);
r.seuilFED = await p.evaluate(()=>[document.querySelector('#f-seuil').getAttribute('label'), document.querySelector('#f-seuil').hasAttribute('required')]);
await p.screenshot({path:'captures-v63-creation-fed.png', fullPage:true});
console.log(JSON.stringify(r,null,1), logs); await b.close();
