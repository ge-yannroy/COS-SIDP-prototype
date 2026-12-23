// Ligne des totaux, figée sous l'en-tête de chaque tableau (comme dans SuisseVote / MemIA).
// Elle compte les éléments et additionne les colonnes chiffrées ; elle se recalcule à chaque redessin du tableau.
// Config : colonne du libellé, unité du compte (et colonne où l'écrire), colonnes à additionner.

const n = (k, s, p) => `${k.toLocaleString('fr-CH')} ${k > 1 ? p : s}`;
const nombre = td => {
  const m = (td?.textContent || '').replace(/[\s\u202f\u2009'’]/g, '').match(/\d+/);
  return m ? +m[0] : 0;
};

const TOTAUX = {
  'tableau-collectes': { lignes: 'tr.ligne-operation', libelle: 1, compte: { col: 3, s: 'opération', p: 'opérations' },
                         sommes: [{ col: 5, s: 'comité', p: 'comités' }] },
  'tableau-op-collectes': { compte: { col: 0, s: 'comité', p: 'comités', avecLibelle: true }, sommes: [{ col: 3 }] },
  'tableau-objets': { compte: { col: 0, s: 'objet', p: 'objets', avecLibelle: true } },
  'tableau-personnes': { compte: { col: 0, s: 'personne', p: 'personnes', avecLibelle: true } },
  'tableau-lots': { compte: { col: 0, s: 'lot', p: 'lots', avecLibelle: true }, sommes: [{ col: 3 }, { col: 4 }, { col: 5 }] },
  'tableau-roles': { compte: { col: 0, s: 'personne', p: 'personnes', avecLibelle: true } },
  'tableau-annuaire': { compte: { col: 0, s: 'personne', p: 'personnes', avecLibelle: true } },
  'tableau-fiche': { compte: { col: 0, s: 'comité', p: 'comités', avecLibelle: true } },
  'tableau-mes-lots': { compte: { col: 0, s: 'lot', p: 'lots', avecLibelle: true }, sommes: [{ col: 4 }, { col: 5 }] },
  'tableau-lots-autres': { compte: { col: 0, s: 'lot', p: 'lots', avecLibelle: true }, sommes: [{ col: 5 }, { col: 6 }] },
  'tableau-lots-fermes': { compte: { col: 0, s: 'lot', p: 'lots', avecLibelle: true }, sommes: [{ col: 5 }, { col: 6 }] },
  'tableau-o-lots': { compte: { col: 0, s: 'lot', p: 'lots', avecLibelle: true }, sommes: [{ col: 4 }, { col: 5 }] },
  'tableau-o-membres': { compte: { col: 0, s: 'personne', p: 'personnes', avecLibelle: true } },
  'lignes': { compte: { col: 1, s: 'ligne', p: 'lignes' }, libelle: 0 },
};

function majTotal(table, cfg) {
  const thead = table.tHead, entete = thead?.rows[0];
  if (!entete) return;
  let tr = thead.querySelector('tr.ligne-total');
  if (!tr) { tr = document.createElement('tr'); tr.className = 'ligne-total'; thead.appendChild(tr); }
  // Lignes de données : on ignore les lignes « Aucun … » (une seule cellule fusionnée) et les sous-lignes.
  const lignes = [...table.tBodies[0].rows].filter(r => (cfg.lignes ? r.matches(cfg.lignes) : !r.classList.contains('sous-ligne'))
    && !r.querySelector('td[colspan]'));
  const cellules = [...entete.cells].map(th => {
    const c = document.createElement('th');
    c.className = th.className; c.hidden = th.hidden;
    if (th.classList.contains('masquee')) c.classList.add('masquee');
    return c;
  });
  // v4.3 : tableau paginé. Le total porte sur toute la liste filtrée, pas sur la seule page affichée.
  const t = table._total;
  const k = t ? t.k : lignes.length;
  if (cfg.libelle !== undefined) cellules[cfg.libelle].textContent = 'Total';
  const cp = cfg.compte;
  cellules[cp.col].textContent = (cp.avecLibelle ? 'Total · ' : '') + n(k, cp.s, cp.p);
  for (const s of cfg.sommes || []) {
    const somme = t ? (t.sommes[s.col] || 0) : lignes.reduce((x, r) => x + nombre(r.cells[s.col]), 0);
    cellules[s.col].textContent = s.s ? n(somme, s.s, s.p) : somme.toLocaleString('fr-CH');
  }
  tr.replaceChildren(...cellules);
}

for (const [id, cfg] of Object.entries(TOTAUX)) {
  const table = document.getElementById(id);
  if (!table?.tBodies[0]) continue;
  const maj = () => majTotal(table, cfg);
  new MutationObserver(maj).observe(table.tBodies[0], { childList: true });
  // Les colonnes masquées selon le type (ex. Objets) changent sur l'en-tête : on suit aussi ses classes.
  new MutationObserver(maj).observe(table.tHead.rows[0], { attributes: true, subtree: true, attributeFilter: ['class', 'hidden'] });
  maj();
}
