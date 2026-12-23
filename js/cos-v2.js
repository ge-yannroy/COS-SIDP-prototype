// COS - prototype de co-conception, version 2. Toutes les données sont fictives.

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const mille = v => v.toLocaleString('fr-CH').replace(/[  ]/g, '’');
const sansAccent = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// ---------------------------------------------------------------- dates

const AUJOURDHUI = '2026-12-15';
const versDate = iso => { const [a, m, j] = iso.split('-').map(Number); return new Date(a, m - 1, j); };
const versIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const courte = iso => iso ? iso.split('-').reverse().join('.') : '';
const longue = iso => iso ? versDate(iso).toLocaleDateString('fr-CH', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

// Règle provisoire, à valider : 18 mois au fédéral pour une initiative,
// 4 mois au cantonal et au communal, 40 jours pour un référendum.
function finDeRecolte(type, portee, publication) {
  if (!publication) return '';
  const d = versDate(publication);
  if (type === 'REF') d.setDate(d.getDate() + 40);
  else d.setMonth(d.getMonth() + (portee === 'FED' ? 18 : 4));
  return versIso(d);
}

// Valeurs fictives, en attendant le branchement sur ICARE ou ROP.
function seuil(type, portee, commune) {
  if (portee === 'FED') return type === 'IN' ? 100000 : 50000;
  if (portee === 'CAN') return type === 'IN' ? 5500 : 2750;
  const grande = commune === 'Genève';
  return type === 'IN' ? (grande ? 4000 : 800) : (grande ? 2000 : 500);
}

// ---------------------------------------------------------------- données

const PORTEES = { FED: 'Fédérale', CAN: 'Cantonale', COM: 'Communale' };
// Initiative est féminin, référendum masculin : l'adjectif s'accorde.
const nature = c => c.type === 'IN'
  ? 'Initiative ' + { FED: 'fédérale', CAN: 'cantonale', COM: 'communale' }[c.portee]
  : 'Référendum ' + { FED: 'fédéral', CAN: 'cantonal', COM: 'communal' }[c.portee];
const TYPES = { IN: 'Initiative', REF: 'Référendum' };
const ROLES = { mandataire: 'Mandataire', suppleant: 'Suppléant·e', membre: 'Membre' };
const STATUTS = {
  'Active':         { ton: 'success', icone: 'check_circle' },
  'En préparation': { ton: 'warning', icone: 'schedule' },
  'Désactivée':     { ton: 'neutre',  icone: 'block' },
  'Clôturée':       { ton: 'info',    icone: 'inventory' },
};

// Extrait fictif du registre électoral (ICARE).
// SR : Suisse résident · SE : Suisse de l'étranger · ER : étranger résident.
const REGISTRE = [
  ['Dupraz', 'Hélène', '14.03.1962', 'Rue de Lausanne 12', 'Genève', 'SR'],
  ['Dupraz', 'Julien', '02.11.1991', 'Rue de Lausanne 12', 'Genève', 'SR'],
  ['Dupont', 'Marie', '27.07.1985', 'Chemin des Vignes 4', 'Lancy', 'SR'],
  ['Dupont', 'Marie', '09.01.1958', 'Route de Meyrin 210', 'Vernier', 'SR'],
  ['Durand', 'Olivier', '30.05.1974', 'Avenue Wendt 33', 'Genève', 'ER'],
  ['Duvoisin', 'Claire', '18.12.1969', 'Rue Ancienne 8', 'Carouge', 'SR'],
  ['Dubois', 'Amina', '05.06.1999', 'Chemin du Bois 2', 'Meyrin', 'ER'],
  ['Ducret', 'Pierre', '22.02.1947', 'Rue du Marché 41', 'Carouge', 'SR', 'A déménagé à Lancy le 20.11.2026'],
  ['Favre', 'Lucie', '11.10.1988', 'Route de Chêne 77', 'Chêne-Bougeries', 'SR'],
  ['Favre', 'Thomas', '03.04.1980', 'Route de Chêne 77', 'Chêne-Bougeries', 'SR'],
  ['Fernandes', 'Ana', '19.09.1993', 'Avenue de Vaudagne 9', 'Meyrin', 'ER'],
  ['Martin', 'Paul', '28.08.1977', 'Rue de Carouge 101', 'Genève', 'SR'],
  ['Martinez', 'Sofia', '15.01.2001', 'Chemin de la Gravière 6', 'Lancy', 'SR'],
  ['Mercier', 'Jean', '07.07.1955', 'Route de Vernier 180', 'Vernier', 'SE'],
  ['Meyer', 'Anne', '23.03.1966', 'Rue des Eaux-Vives 54', 'Genève', 'SR'],
  ['Rochat', 'Nicolas', '12.12.1984', 'Avenue de Thônex 15', 'Thônex', 'SR'],
  ['Rossier', 'Isabelle', '01.06.1972', 'Rue de la Servette 88', 'Genève', 'SR'],
  ['Rossi', 'Marco', '16.11.1990', 'Rue de Bâle 3', 'Genève', 'ER'],
  ['Bernard', 'Élodie', '25.02.1995', 'Chemin des Palettes 20', 'Lancy', 'SR'],
  ['Berset', 'Louis', '08.09.1960', 'Route de Ferney 140', 'Le Grand-Saconnex', 'SR'],
  ['Bertrand', 'Camille', '13.05.1987', 'Rue Vautier 19', 'Carouge', 'SR'],
  ['Bonvin', 'Sarah', '29.10.1978', 'Avenue Louis-Casaï 60', 'Vernier', 'SR'],
  // Personnes engagées dans des comités
  ['Perrin', 'Laure', '04.02.1971', 'Rue de Lyon 18', 'Genève', 'SR'],
  ['Sauthier', 'Hugo', '17.08.1983', 'Chemin Galiffe 5', 'Genève', 'SR', 'A quitté le canton le 01.12.2026'],
  ['Blanc', 'Inès', '09.11.1990', 'Route de Frontenex 61', 'Genève', 'SR'],
  ['Morel', 'Yves', '30.01.1958', 'Rue des Moraines 3', 'Carouge', 'SR'],
  ['Keller', 'Anna', '12.06.1979', 'Avenue de la Praille 22', 'Carouge', 'SR'],
  ['Pittet', 'Claude', '21.03.1966', 'Chemin de la Montagne 8', 'Chêne-Bougeries', 'SR'],
  ['Jaccard', 'Léa', '05.09.1994', 'Rue de Montchoisy 40', 'Genève', 'SR'],
  ['Rey', 'Simon', '14.04.1987', 'Route de Chancy 120', 'Lancy', 'SR'],
  ['Chappuis', 'Nora', '28.12.1975', 'Avenue du Lignon 30', 'Vernier', 'SR'],
  ['Vuille', 'Marc', '07.10.1969', 'Rue Jacques-Dalphin 14', 'Carouge', 'SR'],
].map(([nom, prenom, naissance, adresse, commune, statut, icare], i) =>
  ({ id: 'p' + i, nom, prenom, naissance, adresse, commune, statut, icare: icare || '', email: '', tel: '' }));

// Personnes saisies à la main, absentes d'ICARE (comités fédéraux hors canton).
const MANUELS = [];
function creerManuel(prenom, nom, adresse, naissance = '') {
  const p = { id: 'm' + MANUELS.length, nom, prenom, naissance, adresse, commune: 'Hors canton',
              statut: '', icare: '', manuel: true, email: '', tel: '' };
  MANUELS.push(p);
  return p;
}
const trouver = id => REGISTRE.find(p => p.id === id) || MANUELS.find(p => p.id === id);

const P = (nom, prenom) => REGISTRE.find(p => p.nom === nom && p.prenom === prenom).id;
const role = (pid, r) => ({ pid, role: r });
const horsCanton = (prenom, nom, adresse, r) => ({ pid: creerManuel(prenom, nom, adresse).id, role: r });

const COLLECTES = [
  { id: 'IN203', code: 'IN 203', type: 'IN', portee: 'CAN', commune: '',
    intitule: '« Pour des préaux ouverts le soir »', publication: '2026-11-02', fin: '2027-03-02',
    seuil: 5500, valides: 3214, rejets: 88, refus: 41, doublons: 17, ajouts: 3, statut: 'Active',
    pdf: 'IN203-liste-signatures.pdf', lienFao: 'https://fao.ge.ch/…', lienWeb: '',
    personnes: [role(P('Perrin', 'Laure'), 'mandataire'), role(P('Sauthier', 'Hugo'), 'suppleant'),
      role(P('Blanc', 'Inès'), 'membre'), role(P('Morel', 'Yves'), 'membre'), role(P('Keller', 'Anna'), 'membre'),
      role(P('Pittet', 'Claude'), 'membre'), role(P('Jaccard', 'Léa'), 'membre'), role(P('Rey', 'Simon'), 'membre'),
      role(P('Chappuis', 'Nora'), 'membre')] },
  { id: 'REF41', code: 'REF 41', type: 'REF', portee: 'CAN', commune: '',
    intitule: 'Référendum contre la loi 13542 du 6 novembre 2026 sur la mobilité douce',
    publication: '2026-11-16', fin: '2026-12-28',
    seuil: 2750, valides: 2980, rejets: 54, refus: 22, doublons: 9, ajouts: 1, statut: 'Active',
    pdf: '', lienFao: 'https://fao.ge.ch/…', lienWeb: '',
    personnes: [role(P('Sauthier', 'Hugo'), 'mandataire'), role(P('Vuille', 'Marc'), 'suppleant'),
      role(P('Morel', 'Yves'), 'membre')] },
  { id: 'REFC9', code: 'REF COM 9', type: 'REF', portee: 'COM', commune: 'Carouge',
    intitule: 'Référendum contre la délibération du Conseil municipal de Carouge du 18 novembre 2026, PR214, concernant le parking de la place du Marché',
    publication: '2026-11-30', fin: '2027-01-18',
    seuil: 500, valides: 212, rejets: 6, refus: 4, doublons: 1, ajouts: 0, statut: 'Active',
    pdf: '', lienFao: '', lienWeb: '',
    personnes: [role(P('Bertrand', 'Camille'), 'mandataire'), role(P('Ducret', 'Pierre'), 'suppleant')] },
  { id: 'INF12', code: 'IN FED 12', type: 'IN', portee: 'FED', commune: '',
    intitule: '« Pour une alimentation de proximité »', publication: '2026-05-05', fin: '2027-11-05',
    seuil: 100000, valides: 1120, rejets: 31, refus: 12, doublons: 4, ajouts: 0, statut: 'Active',
    pdf: 'INF12-liste-signatures.pdf', lienFao: '', lienWeb: '',
    personnes: [horsCanton('Urs', 'Gerber', 'Bahnhofstrasse 4, 3011 Berne', 'mandataire'),
      horsCanton('Sandrine', 'Aebi', 'Rue du Lac 9, 1007 Lausanne', 'membre'),
      role(P('Meyer', 'Anne'), 'membre')] },
  { id: 'IN198', code: 'IN 198', type: 'IN', portee: 'CAN', commune: '',
    intitule: '« Pour des pistes cyclables continues »', publication: '2026-03-10', fin: '2026-07-10',
    seuil: 5500, valides: 6012, rejets: 140, refus: 61, doublons: 22, ajouts: 5, statut: 'Clôturée',
    pdf: 'IN198-liste-signatures.pdf', lienFao: '', lienWeb: '',
    personnes: [role(P('Rochat', 'Nicolas'), 'mandataire'), role(P('Meyer', 'Anne'), 'suppleant')] },
];

const LOTS = [
  { id: 'IN203-L001', col: 'IN203', op: 'Marc D.',   feuilles: 40, lignes: 512, valides: 471, statut: 'Fermé',  date: '04.11.2026' },
  { id: 'IN203-L002', col: 'IN203', op: 'Sophie L.', feuilles: 38, lignes: 498, valides: 462, statut: 'Fermé',  date: '05.11.2026' },
  { id: 'IN203-L003', col: 'IN203', op: 'Nadia R.',  feuilles: 41, lignes: 530, valides: 489, statut: 'Fermé',  date: '12.11.2026' },
  { id: 'IN203-L004', col: 'IN203', op: 'Marc D.',   feuilles: 45, lignes: 601, valides: 556, statut: 'Fermé',  date: '19.11.2026' },
  { id: 'IN203-L005', col: 'IN203', op: 'Sophie L.', feuilles: 44, lignes: 588, valides: 541, statut: 'Fermé',  date: '26.11.2026' },
  { id: 'IN203-L006', col: 'IN203', op: 'Marc D.',   feuilles: 39, lignes: 515, valides: 478, statut: 'Ouvert', date: '03.12.2026' },
  { id: 'IN203-L007', col: 'IN203', op: 'Nadia R.',  feuilles: 2,  lignes: 23,  valides: 21,  statut: 'Ouvert', date: '10.12.2026' },
  { id: 'REF41-L001', col: 'REF41', op: 'Nadia R.',  feuilles: 35, lignes: 455, valides: 421, statut: 'Ouvert', date: '08.12.2026' },
];

// Personnes ayant déjà signé IN 203 : leur ligne sera un doublon.
// La base des personnes : toutes celles rattachées à une collecte, plus celles créées sans rattachement.
const BASE = new Set(COLLECTES.flatMap(c => c.personnes.map(x => x.pid)));
BASE.add(P('Favre', 'Lucie'));

const DEJA_SIGNE = { p2: 'lot IN203-L003, feuille 2', p11: 'lot IN203-L005, feuille 17' };

// ---------------------------------------------------------------- état

const etat = {
  collecte: COLLECTES[0],
  filtreType: '',
  filtreRole: '',
  filtreAlerte: null,
  brouillon: null,
  lot: null, feuille: 1, lignes: [], resultats: [], actif: -1, choix: null,
};

// ---------------------------------------------------------------- outils

function el(tag, classe, texte) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte != null) e.textContent = texte;
  return e;
}

function pill(ton, icone, libelle) {
  const span = el('span', 'statut ' + ton);
  span.append(el('sidp-icon', '', icone), libelle);
  return span;
}
const statutPill = libelle => { const s = STATUTS[libelle] || { ton: 'neutre', icone: 'circle' }; return pill(s.ton, s.icone, libelle); };

function td(contenu, classe) {
  const c = el('td', classe);
  if (contenu instanceof Node) c.appendChild(contenu); else c.textContent = contenu ?? '';
  return c;
}

function boutonIcone(icone, titre, action) {
  const b = el('sidp-icon-button');
  b.title = titre;
  b.appendChild(el('sidp-icon', '', icone));
  b.addEventListener('click', e => { e.stopPropagation(); action(); });
  return b;
}

function bouton(libelle, action, attrs = {}) {
  const b = el('sidp-button', '', libelle);
  b.setAttribute('type', 'button');
  for (const [k, v] of Object.entries(attrs)) b.setAttribute(k, v);
  b.addEventListener('click', e => { e.stopPropagation(); action(); });
  return b;
}

function annoncer(texte) {
  const sn = $('#snackbar');
  sn.open = false;
  sn.text = texte;
  requestAnimationFrame(() => { sn.open = true; });
}

// sidp-breadcrumb ajoute son chevron dans l'élément : on ne touche qu'au texte.
function texteFil(e, texte) {
  const n = [...e.childNodes].find(x => x.nodeType === Node.TEXT_NODE && x.textContent.trim());
  if (n) n.textContent = texte; else e.prepend(texte);
}

// sidp-radio vide value (et l'attribut reflété) quand il n'est pas coché :
// la valeur d'origine vit dans initialValue.
const radios = nom => $$('sidp-radio').filter(r => r.name === nom);
const valeurRadio = nom => radios(nom).find(r => r.checked)?.initialValue;
function poserRadio(nom, valeur) { for (const r of radios(nom)) r.checked = r.initialValue === valeur; }

// Une entrée de liste de personnes, qu'elle vienne d'ICARE ou d'une saisie manuelle.
const personne = entree => trouver(entree.pid);
const nomComplet = p => `${p.prenom} ${p.nom}`;
const mandataire = c => { const m = c.personnes.find(x => x.role === 'mandataire'); return m ? personne(m) : null; };
const circonscription = c => c.portee === 'FED' ? 'Confédération' : c.portee === 'CAN' ? 'Canton de Genève' : 'Commune de ' + c.commune;

// Autres collectes actives où la personne est mandataire.
function mandatsAilleurs(pid, saufId) {
  return COLLECTES.filter(c => c.id !== saufId && c.statut === 'Active'
    && c.personnes.some(x => x.pid === pid && x.role === 'mandataire'));
}

// ---------------------------------------------------------------- navigation

// La saisie garde l'entrée du tiroir d'où l'on vient.
const RANG_TIROIR = { collectes: 0, creation: 0, collecte: 0, personnes: 1, personne: 1, 'edition-personne': 1, lots: 2 };

function montrer(vue) {
  for (const s of $$('.vue')) s.classList.toggle('active', s.id === 'vue-' + vue);
  if (vue in RANG_TIROIR) $$('sidp-list-item').forEach((item, i) => item.toggleAttribute('selected', i === RANG_TIROIR[vue]));
  window.scrollTo(0, 0);
  ({ collectes: dessinerCollectes, collecte: dessinerCollecte, personnes: dessinerAnnuaire,
     lots: dessinerMesLots, personne: dessinerFiche, 'edition-personne': preparerPagePersonne, creation: nouvelleCollecte, saisie: entrerSaisie })[vue]?.();
  majCompteurMenu();
}

function ouvrirCollecte(c) { etat.collecte = c; montrer('collecte'); }

// ---------------------------------------------------------------- collectes

// ---------------------------------------------------------------- à traiter

// Un changement ICARE ne compte que là où il touche les droits contrôlés :
// un départ du canton pour une collecte cantonale ou communale,
// un changement de commune pour une collecte de l'ancienne commune.
// Une initiative fédérale ne contrôle pas les droits : rien à signaler.
function collectesTouchees(p) {
  if (!p.icare || p.icareVu) return [];
  const depart = /quitté le canton/i.test(p.icare);
  return COLLECTES.filter(c => c.statut === 'Active' && c.personnes.some(x => x.pid === p.id)
    && (depart ? c.portee !== 'FED' : c.portee === 'COM' && c.commune === p.commune));
}
const aTraiterIcare = () => [...BASE].map(trouver).filter(p => collectesTouchees(p).length);

function joursRestants(c) { return Math.round((versDate(c.fin) - versDate(AUJOURDHUI)) / 864e5); }

function aTraiter() {
  const actives = COLLECTES.filter(c => c.statut === 'Active');
  const pluriel = (n, un, plus) => `${n} ${n > 1 ? plus : un}`;
  const lignes = [];
  const icare = aTraiterIcare();
  if (icare.length) lignes.push({ icone: 'person_alert', ton: 'warning',
    n: icare.length, texte: pluriel(icare.length, 'changement ICARE', 'changements ICARE'), detail: icare.map(nomComplet).join(', '),
    action: 'Voir', aller: () => { etat.filtreRole = 'icare'; poserSelect($('#filtre-role'), 'icare'); montrer('personnes'); } });
  const filtrer = (libelle, liste) => () => { etat.filtreAlerte = { libelle, ids: new Set(liste.map(c => c.id)) }; montrer('collectes'); };
  const sans = actives.filter(c => !c.personnes.some(x => x.role === 'mandataire'));
  if (sans.length) lignes.push({ icone: 'person_off', ton: 'error',
    n: sans.length, texte: pluriel(sans.length, 'collecte sans mandataire', 'collectes sans mandataire'), detail: sans.map(c => c.code).join(', '),
    action: 'Voir', aller: filtrer('Sans mandataire', sans) });
  const incompletes = actives.filter(c => c.personnes.length < reglePersonnes(c.type, c.portee).min);
  if (incompletes.length) lignes.push({ icone: 'group', ton: 'warning',
    n: incompletes.length, texte: pluriel(incompletes.length, 'comité incomplet', 'comités incomplets'),
    detail: incompletes.map(c => `${c.code} (${c.personnes.length}/${reglePersonnes(c.type, c.portee).cible})`).join(', '),
    action: 'Voir', aller: filtrer('Comité incomplet', incompletes) });
  const proches = actives.filter(c => { const j = joursRestants(c); return j >= 0 && j <= 14; });
  if (proches.length) lignes.push({ icone: 'hourglass_bottom', ton: 'info',
    n: proches.length, texte: pluriel(proches.length, 'fin de récolte dans 14 jours', 'fins de récolte dans 14 jours'),
    detail: proches.map(c => `${c.code} (${courte(c.fin)})`).join(', '),
    action: 'Voir', aller: filtrer('Fin dans 14 jours', proches) });
  return lignes;
}

function dessinerATraiter() {
  const lignes = aTraiter();
  $('#a-traiter').classList.toggle('masquee', !lignes.length);
  // Replié par défaut : l'entête résume chaque type par son icône et son nombre.
  const ouvert = !!etat.aTraiterOuvert;
  $('#a-traiter-bascule').setAttribute('aria-expanded', ouvert);
  $('#liste-a-traiter').hidden = !ouvert;
  const resume = $('#a-traiter-resume');
  resume.textContent = '';
  for (const l of lignes) {
    const s = el('span', 'resume-item ' + l.ton);
    s.title = l.texte;
    s.append(el('sidp-icon', '', l.icone), String(l.n));
    resume.appendChild(s);
  }
  const ul = $('#liste-a-traiter');
  ul.textContent = '';
  for (const l of lignes) {
    const li = el('li', l.ton);
    const ic = el('sidp-icon', '', l.icone);
    const t = el('span', 'a-traiter-texte');
    t.append(el('strong', '', l.texte), el('span', 'sous', l.detail));
    li.append(ic, t, bouton(l.action, l.aller, { icon: 'arrow_forward' }));
    ul.appendChild(li);
  }
  majCompteurMenu();
}

function majCompteurMenu() {
  const n = aTraiterIcare().length;
  const c = $('#compteur-menu-personnes');
  c.classList.toggle('masquee', !n);
  c.textContent = '';
  if (n) { c.append(el('sidp-icon', '', 'warning'), String(n)); c.title = `${n} changement${n > 1 ? 's' : ''} ICARE à traiter`; }
}

function dessinerCollectes() {
  dessinerATraiter();
  const fa = etat.filtreAlerte;
  const chips = $('#filtre-alerte');
  chips.classList.toggle('masquee', !fa);
  chips.textContent = '';
  if (fa) {
    // Puce recréée à chaque fois : sidp-chip se masque elle-même quand on la retire.
    const chip = el('sidp-chip');
    chip.setAttribute('input', ''); chip.setAttribute('label', fa.libelle);
    chip.addEventListener('remove', () => { etat.filtreAlerte = null; dessinerCollectes(); });
    chips.appendChild(chip);
  }
  const q = sansAccent(($('#recherche-collectes').value || '').trim());
  const actives = $('#actives').selected;
  const tb = $('#tableau-collectes tbody');
  tb.textContent = '';
  let n = 0;
  for (const c of COLLECTES) {
    if (actives && c.statut !== 'Active') continue;
    if (fa && !fa.ids.has(c.id)) continue;
    if (etat.filtreType && c.type !== etat.filtreType) continue;
    let viaPersonne = null;
    if (q) {
      const texte = sansAccent(c.code + ' ' + c.intitule).includes(q);
      viaPersonne = c.personnes.find(x => {
        const p = personne(x);
        return sansAccent(p.nom).startsWith(q) || sansAccent(p.prenom).startsWith(q) || sansAccent(nomComplet(p)).startsWith(q);
      });
      if (!texte && !viaPersonne) continue;
    }
    n++;
    const tr = el('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => ouvrirCollecte(c));

    // Le code porte déjà le type et la portée (IN, IN FED, REF COM) : pas de colonne Portée.
    const num = el('strong', 'code', c.code);
    num.title = `${nature(c)} · ${circonscription(c)}`;
    tr.appendChild(td(num));

    const intit = td('', 'texte intitule-ligne');
    if (viaPersonne) intit.appendChild(el('span', 'correspond', `${nomComplet(personne(viaPersonne))} · ${ROLES[viaPersonne.role].toLowerCase()}`));
    intit.append(c.intitule);
    intit.title = c.intitule;
    tr.appendChild(intit);

    const m = mandataire(c);
    const cm = el('span', 'mandataire-ligne', m ? nomComplet(m) : '—');
    if (m && collectesTouchees(m).includes(c)) {
      const w = el('sidp-icon', 'signal-icone', 'warning'); w.title = `Changement ICARE : ${m.icare}`; cm.appendChild(w);
    }
    tr.append(td(cm), td(courte(c.fin)));

    const av = el('div', 'avancement-ligne');
    const pr = el('sidp-linear-progress');
    pr.setAttribute('value', Math.min(1, c.valides / c.seuil).toFixed(2));
    av.append(el('span', '', `${mille(c.valides)} / ${mille(c.seuil)}`), pr);
    tr.append(td(av), td(statutPill(c.statut)));
    const a = td('', 'cellule-actions');
    a.append(boutonIcone('edit', `Modifier ${c.code}`, () => modifierCollecte(c)),
             boutonIcone('delete', `Supprimer ${c.code}`, () => supprimerCollecte(c)));
    tr.appendChild(a);
    tb.appendChild(tr);
  }
  $('#resume-collectes').textContent = n + (n > 1 ? ' collectes' : ' collecte');
  $('#collectes-vide').classList.toggle('masquee', n > 0);
}

// ---------------------------------------------------------------- nouvelle collecte

// Même formulaire pour créer et modifier (CRUD) : etat.edition porte la collecte modifiée.
function nouvelleCollecte() {
  const c = etat.edition;
  etat.brouillon = { personnes: c ? c.personnes.map(x => ({ ...x })) : [], intituleManuel: !!c,
                     pdf: c?.pdf || '', pdfTaille: c?.pdfTaille || 0 };
  poserRadio('type', c?.type || 'IN');
  poserRadio('portee', c?.portee || 'CAN');
  if (c?.commune) poserSelect($('#f-commune'), c.commune);
  for (const id of ['#f-titre', '#f-numero', '#f-objet', '#f-intitule', '#f-lien-fao', '#f-lien-web',
                    '#f-comite', '#f-texte']) {
    $(id).value = ''; $(id).error = '';
  }
  if (c) {
    $(c.type === 'IN' ? '#f-titre' : '#f-intitule').value = c.intitule;
    $('#f-lien-fao').value = c.lienFao || ''; $('#f-lien-web').value = c.lienWeb || '';
    $('#f-comite').value = c.comite || ''; $('#f-texte').value = c.texte || '';
  }
  // sidp-date-picker garde son texte affiché quand on vide value : on repart d'un champ neuf.
  for (const id of ['#f-publication', '#f-adoption']) {
    const ancien = $(id), neuf = ancien.cloneNode(false);
    neuf.removeAttribute('value'); neuf.removeAttribute('error');
    if (c && id === '#f-publication') neuf.setAttribute('value', c.publication);
    ancien.replaceWith(neuf);
    brancherDate(neuf);
  }
  // Le texte est facultatif : replié, sauf s'il est déjà saisi.
  montrerTexte(!!c?.texte);
  $('#btn-supprimer-collecte').classList.toggle('masquee', !c);

  texteFil($('#fil-creation'), c ? `Modifier ${c.code}` : 'Nouvelle collecte');
  $('#titre-creation').textContent = c ? `Modifier ${c.code}` : 'Nouvelle collecte';
  $('#icone-creation').textContent = c ? 'edit' : 'add_circle';
  $('#btn-enregistrer').textContent = c ? 'Enregistrer' : 'Créer la collecte';
  // Type et portée fixent la numérotation : on ne les change plus une fois la collecte créée.
  for (const r of [...radios('type'), ...radios('portee')]) r.disabled = !!c;
  requestAnimationFrame(majFormulaire);
}


function montrerTexte(ouvert) {
  $('#f-texte').classList.toggle('masquee', !ouvert);
  $('#btn-texte').classList.toggle('masquee', ouvert);
}

// Toute suppression ou tout retrait de données enregistrées passe par cette confirmation.
function confirmer({ titre, texte, libelle = 'Supprimer', action }) {
  $('#cf-titre').textContent = titre;
  $('#cf-texte').textContent = texte;
  $('#cf-confirmer').textContent = libelle;
  etat.confirmation = action;
  $('#modale-confirmation').show();
}

function supprimerCollecte(c = etat.edition) {
  confirmer({
    titre: `Supprimer ${c.code} ?`,
    texte: `${c.intitule}. ` + (c.valides ? `${mille(c.valides)} signatures validées et tous les lots seront supprimés.` : 'Aucune signature saisie.'),
    action: () => {
      COLLECTES.splice(COLLECTES.indexOf(c), 1);
      LOTS.splice(0, LOTS.length, ...LOTS.filter(l => l.col !== c.id));
      etat.edition = null;
      montrer('collectes');
      annoncer(`${c.code} supprimée.`);
    },
  });
}

function modifierCollecte(c) {
  etat.retour = document.querySelector('.vue.active').id.replace('vue-', '');
  etat.edition = c;
  montrer('creation');
}

const typeForm = () => valeurRadio('type') || 'IN';
const porteeForm = () => valeurRadio('portee') || 'CAN';
const communeForm = () => $('#f-commune').value || 'Genève';

function majFormulaire() {
  const type = typeForm(), portee = porteeForm(), commune = communeForm();
  for (const b of $$('#formulaire [data-pour]')) b.hidden = b.dataset.pour !== type;
  $('#titre-comite').textContent = type === 'IN' ? 'Comité d\'initiative' : 'Comité référendaire';

  // Une seule circonscription possible hors communal : on l'affiche sans la demander.
  $('#f-commune').classList.toggle('masquee', portee !== 'COM');
  const fixe = $('#circonscription-fixe');
  fixe.parentElement.classList.toggle('masquee', portee === 'COM');
  fixe.textContent = portee === 'FED' ? 'Confédération' : 'Canton de Genève';

  $('#f-seuil').textContent = mille(seuil(type, portee, commune));
  $('#f-seuil-source').textContent = portee === 'FED' ? 'Décompté par la Chancellerie fédérale' : 'Valeur ICARE, branchement à venir';
  const fin = finDeRecolte(type, portee, $('#f-publication').value);
  $('#f-fin').textContent = fin ? courte(fin) : '—';
  $('#f-fin-regle').textContent = type === 'REF' ? 'Publication + 40 jours (règle à valider)'
    : portee === 'FED' ? 'Publication + 18 mois' : 'Publication + 4 mois (règle à valider)';

  if (type === 'REF' && !etat.brouillon.intituleManuel) $('#f-intitule').value = intituleRef();
  dessinerPersonnesForm();
}

function brancherDate(e) {
  e.addEventListener('input', majFormulaire);
  e.addEventListener('change', majFormulaire);
}

function intituleRef() {
  const acte = $('#f-acte').value || 'loi';
  const n = ($('#f-numero').value || '').trim() || '…';
  const date = $('#f-adoption').value ? longue($('#f-adoption').value) : '…';
  const objet = ($('#f-objet').value || '').trim();
  const portee = porteeForm(), commune = communeForm();
  if (acte === 'deliberation') {
    const conseil = portee === 'COM' ? `du Conseil municipal de ${commune === 'Genève' ? 'la Ville de Genève' : commune}` : 'du Grand Conseil';
    return `Référendum contre la délibération ${conseil}, du ${date}, ${n}${objet ? ', concernant ' + objet : ''}`;
  }
  const nom = acte === 'arrete' ? 'l\'arrêté' : 'la loi';
  return `Référendum contre ${nom} ${n} du ${date}${objet ? ' ' + objet : ''}`;
}

function reglePersonnes(type, portee) {
  if (type === 'REF') return { cible: 'jusqu\'à 9', min: 1, max: 9,
    aide: 'Jusqu\'à 9 personnes, recherchées dans ICARE. La liste est propre à ce référendum.' };
  if (portee === 'FED') return { cible: '7 à 27', min: 7, max: 27,
    aide: 'Comité d\'initiative fédéral : 7 à 27 personnes, droits non contrôlés. Les personnes hors canton se saisissent à la main.' };
  if (portee === 'CAN') return { cible: '9', min: 9, max: 9,
    aide: 'Comité d\'initiative : 9 électeurs, recherchés dans ICARE. Un mandataire et un suppléant parmi eux.' };
  return { cible: '5', min: 5, max: 5,
    aide: 'Comité d\'initiative communal : 5 électeurs de la commune, recherchés dans ICARE.' };
}

// Un seul mandataire et un seul suppléant : en désigner un nouveau rend l'ancien membre.
function changerRole(liste, entree, nouveau) {
  let rendu = null;
  if (nouveau !== 'membre') {
    const avant = liste.find(x => x !== entree && x.role === nouveau);
    if (avant) { avant.role = 'membre'; rendu = avant; }
  }
  entree.role = nouveau;
  if (rendu) annoncer(`${nomComplet(personne(rendu))} devient membre.`);
}

// Rôle dans une ligne de tableau : un bouton texte qui ouvre un menu.
// Un sidp-select fait 56 px de haut et déborde de la ligne.
let numeroMenu = 0;
function selectRole(entree, auChangement) {
  const id = 'role-' + (++numeroMenu);
  const span = el('span', 'menu-role');
  const b = el('sidp-button', '', ROLES[entree.role]);
  b.id = id;
  b.setAttribute('type', 'button');
  b.setAttribute('icon', 'arrow_drop_down');
  b.setAttribute('trailing-icon', '');
  b.setAttribute('aria-label', `Rôle : ${ROLES[entree.role]}, changer`);
  b.addEventListener('click', e => e.stopPropagation());
  const m = el('sidp-menu');
  m.setAttribute('anchor', id);
  m.setAttribute('positioning', 'popover');
  for (const [v, libelle] of Object.entries(ROLES)) {
    const it = el('sidp-menu-item');
    it.setAttribute('headline', libelle);
    if (v === entree.role) it.setAttribute('selected', '');
    it.addEventListener('click', e => { e.stopPropagation(); if (v !== entree.role) auChangement(v); });
    m.appendChild(it);
  }
  span.append(b, m);
  return span;
}

// Signaux sur la ligne du nom : une icône par signal, le détail au survol.
// Le texte complet reste sur la fiche personne et dans « À traiter ».
function signaux(entree, saufId) {
  const box = el('span', 'signaux');
  const ajouter = (icone, ton, texte) => {
    const i = el('sidp-icon', 'signal-icone ' + ton, icone);
    i.title = texte; i.setAttribute('aria-label', texte); i.setAttribute('role', 'img');
    box.appendChild(i);
  };
  const p = personne(entree);
  if (p.manuel) { ajouter('public', 'neutre', 'Hors canton, saisie manuelle'); return box; }
  if (p.icare && !p.icareVu) ajouter('warning', 'warning', `ICARE : ${p.icare}`);
  const ailleurs = mandatsAilleurs(entree.pid, saufId);
  if (ailleurs.length) ajouter('info', 'info', 'Mandataire de ' + ailleurs.map(c => c.code).join(', '));
  return box;
}

function dessinerPersonnesForm() {
  const b = etat.brouillon;
  const regle = reglePersonnes(typeForm(), porteeForm());
  const n = b.personnes.length;
  const cpt = $('#compteur-personnes');
  const complet = n >= regle.min && n <= regle.max;
  cpt.textContent = '';
  cpt.append(el('sidp-icon', '', complet ? 'check_circle' : 'pending'), `${n} / ${regle.cible}`);
  cpt.className = 'pastille ' + (complet ? 'success' : 'warning');
  cpt.title = regle.aide;

  const tb = $('#tableau-personnes tbody');
  tb.textContent = '';
  b.personnes.forEach((x, i) => {
    const p = personne(x);
    const tr = el('tr');
    const nom = el('span', 'nom-signaux', p.nom);
    nom.appendChild(signaux(x, null));
    tr.append(td(nom), td(p.prenom), td(p.manuel ? p.adresse : `${p.adresse}, ${p.commune}`, 'texte'));
    tr.appendChild(td(selectRole(x, r => { changerRole(b.personnes, x, r); dessinerPersonnesForm(); })));
    const a = td('', 'cellule-actions');
    a.appendChild(boutonIcone('person_remove', 'Retirer', () => { b.personnes.splice(i, 1); dessinerPersonnesForm(); }));
    tr.appendChild(a);
    tb.appendChild(tr);
  });
  $('#personnes-vide').classList.toggle('masquee', n > 0);
}

function ajouterPersonne(pid) {
  const liste = etat.brouillon.personnes;
  // Les deux premières personnes deviennent mandataire puis suppléant : un clic de moins.
  const r = !liste.some(x => x.role === 'mandataire') ? 'mandataire'
          : !liste.some(x => x.role === 'suppleant') ? 'suppleant' : 'membre';
  liste.push({ pid, role: r });
  dessinerPersonnesForm();
}

function enregistrerCollecte() {
  const type = typeForm(), portee = porteeForm(), commune = portee === 'COM' ? communeForm() : '';
  const champ = type === 'IN' ? $('#f-titre') : $('#f-intitule');
  const intitule = (champ.value || '').trim();
  let ok = true;
  // L'erreur s'affiche sur le champ à compléter, pas sur l'intitulé composé.
  if (type === 'IN') {
    if (!intitule) { champ.error = 'Saisissez le titre'; ok = false; } else champ.error = '';
  } else if (!etat.edition) {
    for (const [id, msg] of [['#f-numero', 'Saisissez le numéro'], ['#f-adoption', 'Indiquez la date d\'adoption'], ['#f-objet', 'Saisissez l\'objet']]) {
      if (!$(id).value) { $(id).error = msg; ok = false; } else $(id).error = '';
    }
    if (!intitule) { champ.error = 'Saisissez l\'intitulé'; ok = false; } else champ.error = '';
  }
  const pub = $('#f-publication').value;
  if (!pub) { $('#f-publication').error = 'Indiquez la date de publication'; ok = false; } else $('#f-publication').error = '';
  if (!etat.brouillon.personnes.some(x => x.role === 'mandataire')) { annoncer('Désignez un mandataire.'); ok = false; }
  if (!ok) return;

  if (etat.edition) {
    const c = etat.edition;
    Object.assign(c, { commune, intitule: type === 'IN' && !/^«/.test(intitule) ? `« ${intitule} »` : intitule,
      publication: pub, fin: finDeRecolte(type, portee, pub), pdf: etat.brouillon.pdf,
      lienFao: $('#f-lien-fao').value || '', lienWeb: $('#f-lien-web').value || '', personnes: etat.brouillon.personnes,
      pdfTaille: etat.brouillon.pdfTaille, comite: $('#f-comite').value || '',
      texte: $('#f-texte').value || '' });
    for (const x of c.personnes) BASE.add(x.pid);
    etat.edition = null;
    ouvrirCollecte(c);
    annoncer(`${c.code} enregistrée.`);
    return;
  }

  const prefixe = type === 'IN' ? (portee === 'FED' ? 'IN FED' : 'IN') : (portee === 'COM' ? 'REF COM' : 'REF');
  const num = type === 'IN' ? 204 + COLLECTES.length : 42 + COLLECTES.length;
  const c = {
    id: prefixe.replace(/ /g, '') + num, code: `${prefixe} ${num}`, type, portee, commune,
    intitule: type === 'IN' && !/^«/.test(intitule) ? `« ${intitule} »` : intitule,
    publication: pub, fin: finDeRecolte(type, portee, pub), seuil: seuil(type, portee, commune),
    valides: 0, rejets: 0, refus: 0, doublons: 0, ajouts: 0, statut: 'Active',
    pdf: etat.brouillon.pdf, pdfTaille: etat.brouillon.pdfTaille, lienFao: $('#f-lien-fao').value || '', lienWeb: $('#f-lien-web').value || '',
    comite: $('#f-comite').value || '', texte: $('#f-texte').value || '',
    personnes: etat.brouillon.personnes,
  };
  COLLECTES.unshift(c);
  for (const x of c.personnes) BASE.add(x.pid);
  ouvrirCollecte(c);
  annoncer(`Collecte ${c.code} créée. L'avis FAO est prêt.`);
}

// ---------------------------------------------------------------- avis FAO

function avisFao(c) {
  const box = $('#avis-fao');
  box.textContent = '';
  if (c.portee === 'FED') {
    box.appendChild(el('p', '', 'Collecte fédérale : la publication se fait dans la Feuille fédérale, par la Chancellerie fédérale. Aucun avis FAO à produire.'));
    return;
  }
  const commune = c.commune === 'Genève' ? 'la Ville de Genève' : c.commune;
  const niveau = c.portee === 'CAN' ? 'cantonal' : 'communal';
  const destinataire = c.portee === 'CAN' ? 'la chancellerie d\'État' : `le conseil administratif de ${commune}`;
  box.appendChild(el('p', 'rubrique', `Feuille d'avis officielle · ${longue(c.publication) || 'date de publication'} · Chancellerie`));
  if (c.type === 'IN') {
    box.appendChild(el('h3', '', `Lancement d'une initiative populaire ${niveau}e (*)`));
    box.appendChild(el('p', '', `Le comité d'initiative a informé ${destinataire} du lancement de l'initiative populaire ${niveau}e ${c.intitule}.`));
  } else {
    box.appendChild(el('h3', '', `Lancement d'un référendum ${niveau} (*)`));
    const objet = c.intitule.replace(/^Référendum /, '');
    box.appendChild(el('p', '', `Le comité référendaire a informé ${destinataire} du lancement d'un référendum ${niveau} ${objet}.`));
  }
  box.appendChild(el('p', 'note', `(*) Échéance du délai de récolte des signatures : le ${longue(c.fin) || '…'}.`));
}

function ouvrirAvis(c) { avisFao(c); $('#modale-fao').show(); }


// ---------------------------------------------------------------- détail

function kpi(icone, libelle, valeur, detail, principal) {
  const d = el('div', 'carte kpi' + (principal ? ' principal' : ''));
  const l = el('span', 'kpi-label'); l.append(el('sidp-icon', '', icone), el('span', '', libelle));
  d.append(l, el('span', 'kpi-valeur', valeur), el('span', 'kpi-detail', detail || ''));
  return d;
}

function dessinerCollecte() {
  const c = etat.collecte;
  for (const e of $$('.fil-collecte')) texteFil(e, c.code);
  $('#d-titre').textContent = `${c.code} ${c.type === 'IN' ? c.intitule : ''}`.trim();
  const sous = $('#d-sous-titre');
  sous.textContent = `${c.type === 'REF' ? c.intitule + ' · ' : ''}${nature(c)} · ${circonscription(c)} · fin de récolte le ${courte(c.fin)} · `;
  sous.appendChild(statutPill(c.statut));
  $('#btn-desactiver').textContent = c.statut === 'Désactivée' ? 'Réactiver' : 'Désactiver';
  $('#btn-creer-lot').toggleAttribute('disabled', c.statut !== 'Active');

  const k = $('#kpis');
  k.textContent = '';
  const principal = kpi('check_circle', 'Signatures valides', mille(c.valides),
    `sur ${mille(c.seuil)} requises (${Math.round(c.valides / c.seuil * 100)} %)`, true);
  const pr = el('sidp-linear-progress');
  pr.setAttribute('value', Math.min(1, c.valides / c.seuil).toFixed(2));
  principal.appendChild(pr);
  k.append(principal,
    kpi('do_not_disturb_on', 'Rejetées', mille(c.rejets), 'Correspondance partielle'),
    kpi('cancel', 'Refusées', mille(c.refus), 'Droits insuffisants ou inconnus'),
    kpi('content_copy', 'Doublons', mille(c.doublons), 'Non comptés'),
    kpi('description', 'Origine', 'Papier', 'Électronique dès la Release 2'));

  dessinerLots(c);
  dessinerRoles(c);

  const m = mandataire(c);
  const infos = [
    ['Type', nature(c)], ['Circonscription', circonscription(c)],
    ['Intitulé', c.intitule], ['Publication', longue(c.publication)], ['Fin de récolte', longue(c.fin)],
    ['Signatures requises', mille(c.seuil)], ['Mandataire', m ? nomComplet(m) : 'À désigner'],
    ['Liste de signatures', c.pdf || 'Aucun fichier'], ['Lien FAO', c.lienFao || '—'], ['Page web', c.lienWeb || '—'],
  ];
  const dl = $('#d-infos');
  dl.textContent = '';
  for (const [t, v] of infos) dl.append(el('dt', '', t), el('dd', '', v));
}

function dessinerLots(c) {
  const tb = $('#tableau-lots tbody');
  tb.textContent = '';
  for (const l of LOTS.filter(l => l.col === c.id)) {
    const tr = el('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => ouvrirLot(l));
    tr.append(td(l.id), td(l.op), td(String(l.feuilles), 'number'), td(mille(l.lignes), 'number'),
              td(mille(l.valides), 'number'),
              td(l.statut === 'Ouvert' ? pill('info', 'lock_open', 'Ouvert') : pill('neutre', 'lock', 'Fermé')), td(l.date));
    const a = td('', 'cellule-actions');
    if (l.statut === 'Ouvert') a.appendChild(boutonIcone('edit_note', 'Reprendre la saisie', () => ouvrirLot(l)));
    else a.appendChild(boutonIcone('lock_open', 'Rouvrir le lot (administrateur)', () => {
      l.statut = 'Ouvert'; dessinerLots(c); annoncer(`Lot ${l.id} rouvert.`);
    }));
    tr.appendChild(a);
    tb.appendChild(tr);
  }
  if (!tb.rows.length) {
    const tr = el('tr'); const cell = td('Aucun lot pour cette collecte.'); cell.colSpan = 8;
    tr.appendChild(cell); tb.appendChild(tr);
  }
}

function dessinerRoles(c) {
  const tb = $('#tableau-roles tbody');
  tb.textContent = '';
  for (const x of c.personnes) {
    const p = personne(x);
    const tr = el('tr');
    const nom = el('span', 'nom-signaux', p.nom);
    nom.appendChild(signaux(x, c.id));
    tr.append(td(nom), td(p.prenom), td(p.commune));
    tr.appendChild(td(selectRole(x, r => { changerRole(c.personnes, x, r); dessinerRoles(c); })));
    // Autres collectes en une ligne, comme dans l'annuaire.
    const autres = rattachements(x.pid).filter(r => r.c !== c).map(r => `${r.c.code} · ${ROLES[r.role]}`);
    const cAutres = td(autres.length ? autres.join(', ') : '—', 'texte');
    cAutres.title = autres.join('\n');
    tr.appendChild(cAutres);
    const a = td('', 'cellule-actions');
    if (x.role === 'mandataire') a.appendChild(boutonIcone('logout', 'Désistement du mandataire', () => desistement(c)));
    else a.appendChild(boutonIcone('person_remove', 'Retirer de la collecte', () => confirmer({
      titre: `Retirer ${nomComplet(p)} ?`, texte: `${nomComplet(p)} ne sera plus ${ROLES[x.role].toLowerCase()} de ${c.code}.`, libelle: 'Retirer',
      action: () => { c.personnes.splice(c.personnes.indexOf(x), 1); dessinerRoles(c); annoncer(`${nomComplet(p)} retiré·e de ${c.code}.`); },
    })));
    tr.appendChild(a);
    tb.appendChild(tr);
  }
}

function lienCollecte(c, r) {
  const b = el('button', 'lien-collecte');
  b.type = 'button';
  b.append(el('strong', '', c.code), ' · ' + ROLES[r]);
  b.title = c.intitule;
  b.addEventListener('click', e => { e.stopPropagation(); ouvrirCollecte(c); });
  return b;
}

// Désistement : le suppléant est proposé d'office, l'administrateur peut choisir quelqu'un d'autre.
function desistement(c) {
  const m = c.personnes.find(x => x.role === 'mandataire');
  const autres = c.personnes.filter(x => x !== m);
  $('#ds-texte').textContent = `${nomComplet(personne(m))} se retire de ${c.code}. Qui devient mandataire ?`;
  const s = $('#ds-nouveau');
  s.textContent = '';
  const proposition = autres.find(x => x.role === 'suppleant') || autres[0];
  for (const x of autres) {
    const o = el('sidp-select-option');
    o.setAttribute('value', autres.indexOf(x));
    if (x === proposition) o.setAttribute('selected', '');
    const h = el('div', '', `${nomComplet(personne(x))} (${ROLES[x.role].toLowerCase()})`); h.slot = 'headline';
    o.appendChild(h); s.appendChild(o);
  }
  etat.desistement = { c, m, autres };
  $('#modale-desistement').show();
}

function confirmerDesistement() {
  const { c, m, autres } = etat.desistement;
  const choisi = autres[Number($('#ds-nouveau').value || 0)];
  c.personnes.splice(c.personnes.indexOf(m), 1);
  const etaitSuppleant = choisi.role === 'suppleant';
  choisi.role = 'mandataire';
  $('#modale-desistement').close('ok');
  dessinerRoles(c);
  dessinerCollecte();
  annoncer(`${nomComplet(personne(choisi))} devient mandataire.` + (etaitSuppleant ? ' Suppléant à désigner.' : ''));
}

// ---------------------------------------------------------------- personnes

function rattachements(pid) {
  return COLLECTES.flatMap(c => c.personnes.filter(x => x.pid === pid).map(x => ({ c, role: x.role })));
}

function dessinerAnnuaire() {
  const q = sansAccent(($('#recherche-personnes').value || '').trim());
  const f = etat.filtreRole;
  const tb = $('#tableau-annuaire tbody');
  tb.textContent = '';
  let n = 0;
  const lignes = [...BASE].map(id => ({ p: trouver(id), roles: rattachements(id) }))
    .sort((a, b) => collectesTouchees(b.p).length - collectesTouchees(a.p).length || a.p.nom.localeCompare(b.p.nom));
  for (const { p, roles } of lignes) {
    if (q && !(sansAccent(p.nom).startsWith(q) || sansAccent(p.prenom).startsWith(q) || sansAccent(nomComplet(p)).startsWith(q))) continue;
    if (f === 'icare' && !collectesTouchees(p).length) continue;
    if (f === 'aucune' && roles.length) continue;
    if (ROLES[f] && !roles.some(r => r.role === f)) continue;
    n++;
    const tr = el('tr');
    tr.setAttribute('selectable', '');
    tr.title = 'Ouvrir la fiche';
    tr.addEventListener('click', () => ouvrirFiche(p.id));
    const situation = p.manuel ? pill('neutre', 'edit', 'Saisie manuelle')
      : collectesTouchees(p).length ? pill('warning', 'warning', p.icare)
      : p.icare ? pill('neutre', 'done', p.icare) : pill('success', 'check_circle', 'ICARE à jour');
    tr.append(td(p.nom), td(p.prenom), td(p.naissance || '—'), td(p.commune), td(situation));
    const a = td('', 'cellule-actions');
    const retirer = boutonIcone('person_remove', 'Retirer de toutes ses collectes', () => confirmer({
      titre: `Retirer ${nomComplet(p)} de ses collectes ?`, texte: `Rôles concernés : ${roles.map(r => `${ROLES[r.role].toLowerCase()} de ${r.c.code}`).join(', ')}.`,
      libelle: 'Retirer', action: () => retirerPartout(p.id) }));
    if (!roles.length) retirer.setAttribute('disabled', '');
    a.append(boutonIcone('visibility', `Voir la fiche de ${nomComplet(p)}`, () => ouvrirFiche(p.id)),
             retirer);
    tr.appendChild(a);
    tb.appendChild(tr);
  }
  $('#annuaire-vide').classList.toggle('masquee', n > 0);
  $('#resume-personnes').textContent = n + (n > 1 ? ' personnes' : ' personne');
}

// Rattacher une personne à une collecte, avec un rôle. Si elle y est déjà, seul son rôle change.
function rattacher(pid, c, r) {
  let x = c.personnes.find(y => y.pid === pid);
  if (!x) { x = { pid, role: 'membre' }; c.personnes.push(x); }
  changerRole(c.personnes, x, r);
  BASE.add(pid);
}

function remplirSelect(sel, options) {
  sel.textContent = '';
  for (const { value, label, selected } of options) {
    const o = el('sidp-select-option');
    o.setAttribute('value', value);
    if (selected) o.setAttribute('selected', '');
    const h = el('div', '', label); h.slot = 'headline';
    o.appendChild(h);
    sel.appendChild(o);
  }
  // sidp-select garde sa valeur d'avant quand on remplace ses options : on la repose.
  poserSelect(sel, (options.find(o => o.selected) || options[0] || {}).value ?? '');
}

// sidp-select ne transmet pas value au md-select qu'il enveloppe : posée par script,
// la valeur ne s'affiche pas. On la pose des deux côtés, une fois les options lues.
function poserSelect(sel, v) {
  sel.value = v;
  requestAnimationFrame(() => {
    const md = sel.shadowRoot?.querySelector('md-outlined-select, md-filled-select');
    if (md) md.value = v;
    sel.value = v;
  });
}

const optionsCollectes = vide => [
  ...(vide ? [{ value: '', label: 'Aucune pour l\'instant', selected: true }] : []),
  ...COLLECTES.filter(c => c.statut !== 'Clôturée').map((c, i) => ({
    value: c.id, label: `${c.code} ${c.type === 'IN' ? c.intitule : '- ' + c.intitule.replace(/^Référendum /, '')}`,
    selected: !vide && i === 0 })),
];
const optionsRoles = () => Object.entries(ROLES).map(([value, label]) => ({ value, label, selected: value === 'membre' }));

function ouvrirRattacher(pid) {
  const p = trouver(pid);
  etat.rattacher = pid;
  $('#rt-personne').textContent = p.manuel ? `${nomComplet(p)} · saisie manuelle, hors canton`
    : `${nomComplet(p)} · ${p.naissance} · ${p.commune}`;
  remplirSelect($('#rt-collecte'), optionsCollectes(false));
  remplirSelect($('#rt-role'), optionsRoles());
  $('#modale-rattacher').show();
  requestAnimationFrame(majConsequence);
}

// Annonce ce que le rattachement va changer, avant de confirmer.
function majConsequence() {
  const c = COLLECTES.find(x => x.id === $('#rt-collecte').value);
  const r = $('#rt-role').value;
  const box = $('#rt-consequence');
  if (!c) { box.classList.add('masquee'); return; }
  const deja = c.personnes.find(y => y.pid === etat.rattacher);
  const titulaire = r !== 'membre' && c.personnes.find(y => y.role === r && y.pid !== etat.rattacher);
  const phrases = [];
  if (deja) phrases.push(`Déjà ${ROLES[deja.role].toLowerCase()} de ${c.code} : seul son rôle changera.`);
  if (titulaire) phrases.push(`${nomComplet(personne(titulaire))}, actuel·le ${ROLES[r].toLowerCase()}, deviendra membre.`);
  if (r === 'mandataire') {
    const ailleurs = mandatsAilleurs(etat.rattacher, c.id);
    if (ailleurs.length) phrases.push(`Déjà mandataire de ${ailleurs.map(o => o.code).join(', ')}.`);
  }
  box.classList.toggle('masquee', !phrases.length);
  $('#rt-consequence-texte').textContent = phrases.join(' ');
}

function confirmerRattacher() {
  const c = COLLECTES.find(x => x.id === $('#rt-collecte').value);
  const r = $('#rt-role').value || 'membre';
  if (!c) return;
  rattacher(etat.rattacher, c, r);
  $('#modale-rattacher').close('ok');
  if ($('#vue-personne').classList.contains('active')) dessinerFiche(); else dessinerAnnuaire();
  annoncer(`${nomComplet(trouver(etat.rattacher))} rattaché·e à ${c.code} comme ${ROLES[r].toLowerCase()}.`);
}

// Modale personne, la même partout.
// Création : d'abord ICARE, la saisie manuelle en dernier recours.
// Édition : une personne ICARE ne change que ses compléments ; une saisie manuelle change tout.
function ouvrirModalePersonne({ mode, contexte, pid }) {
  etat.modale = { mode, contexte, pid: pid || null };
  for (const id of ['#np-recherche', '#np-prenom', '#np-nom', '#np-naissance', '#np-rue', '#np-npa', '#np-localite', '#np-email', '#np-tel']) {
    $(id).value = ''; $(id).error = '';
  }
  $('#np-resultats').textContent = '';
  const edition = mode === 'edition';
  const p = edition ? trouver(pid) : null;
  $('#np-titre').textContent = edition ? `Modifier ${nomComplet(p)}` : 'Nouvelle personne';
  $('#np-ajouter').textContent = edition ? 'Enregistrer'
    : contexte === 'collecte' ? 'Terminer' : 'Ajouter à la base';
  $('#np-titre').textContent = edition ? `Modifier ${nomComplet(p)}` : contexte === 'collecte' ? 'Ajouter au comité' : 'Nouvelle personne';
  majAideRecherche();
  $('#np-icare').classList.toggle('masquee', edition);
  $('#np-choix').classList.toggle('masquee', !(edition && !p.manuel));
  $('#np-changer').classList.toggle('masquee', edition);
  $('#np-manuel').classList.toggle('masquee', !(edition && p.manuel));
  $('#np-manuel-aide').classList.toggle('masquee', edition);
  $('#np-contact').classList.toggle('masquee', !edition);
  $('#np-rattachement').classList.toggle('masquee', edition || contexte !== 'base');
  $('#np-roles').classList.toggle('masquee', !edition);
  if (edition) { etat.modale.roles = rattachements(pid).map(r => ({ c: r.c, role: r.role })); dessinerRolesModale(); }
  if (edition) {
    if (p.manuel) {
      $('#np-prenom').value = p.prenom; $('#np-nom').value = p.nom; $('#np-naissance').value = p.naissance || '';
      // Les saisies anciennes n'ont qu'une adresse d'un bloc : « rue, NPA localité ».
      const [, rue = p.adresse, npa = '', localite = ''] = /^(.*),\s*(\d{4,5})\s+(.+)$/.exec(p.adresse) || [];
      $('#np-rue').value = p.rue ?? rue; $('#np-npa').value = p.npa ?? npa; $('#np-localite').value = p.localite ?? localite;
    } else $('#np-choix-texte').textContent = `${nomComplet(p)} · ${p.naissance} · ${p.adresse}, ${p.commune}`;
    $('#np-email').value = p.email || ''; $('#np-tel').value = p.tel || '';
  } else {
    remplirSelect($('#np-collecte'), optionsCollectes(true));
    remplirSelect($('#np-role'), optionsRoles());
  }
  $('#modale-personne').show();
  setTimeout(() => $(edition ? (p.manuel ? '#np-prenom' : '#np-email') : '#np-recherche').focus(), 300);
}

// Rôles de la personne en cours de modification : appliqués seulement à l'enregistrement.
function dessinerRolesModale() {
  const roles = etat.modale.roles;
  const ul = $('#np-roles-liste');
  ul.textContent = '';
  for (const r of roles) {
    const li = el('li');
    const nomC = el('span', 'texte-role'); nomC.append(el('strong', '', r.c.code), ' ' + r.c.intitule); nomC.title = r.c.intitule;
    li.append(nomC, selectRole(r, v => { r.role = v; }),
              boutonIcone('link_off', `Retirer de ${r.c.code}`, () => { roles.splice(roles.indexOf(r), 1); dessinerRolesModale(); }));
    ul.appendChild(li);
  }
  if (!roles.length) ul.appendChild(el('li', 'sous', 'Aucune collecte.'));
  const libres = COLLECTES.filter(c => c.statut !== 'Clôturée' && !roles.some(r => r.c === c));
  remplirSelect($('#np-ajout-collecte'), libres.map((c, i) => ({ value: c.id, label: c.intitule.length > 34 ? `${c.code} - ${c.intitule.slice(0, 32)}…` : `${c.code} - ${c.intitule}`, selected: i === 0 })));
  remplirSelect($('#np-ajout-role'), optionsRoles());
  $('#np-ajout-btn').toggleAttribute('disabled', !libres.length);
}

function appliquerRoles(pid, apres = etat.modale.roles) {
  const avant = rattachements(pid), messages = [];
  for (const { c } of avant) if (!apres.some(r => r.c === c)) { const m = retirerDe(pid, c); if (m) messages.push(m); }
  for (const r of apres) {
    const x = r.c.personnes.find(y => y.pid === pid);
    if (x && x.role === r.role) continue;
    const titulaire = r.role !== 'membre' && r.c.personnes.find(y => y.role === r.role && y.pid !== pid);
    rattacher(pid, r.c, r.role);
    if (titulaire) messages.push(`${nomComplet(personne(titulaire))} devient membre de ${r.c.code}.`);
  }
  return messages;
}

// Depuis le comité : base des personnes d'abord, puis ICARE ; chaque choix ajoute aussitôt
// et la modale reste ouverte pour la personne suivante.
function majAideRecherche() {
  const enSerie = etat.modale?.contexte === 'collecte' && etat.modale.mode !== 'edition';
  $('#np-aide-recherche').textContent = enSerie
    ? `Base des personnes, puis ICARE. Entrée ajoute la première proposition. Comité : ${$('#compteur-personnes').textContent.replace(/^\D+/, '')}.`
    : 'Cherchez d\'abord dans ICARE : les données viennent du registre et restent à jour.';
  $('#np-recherche').label = enSerie ? 'Rechercher une personne' : 'Rechercher dans ICARE';
}

function chercherNouvelle() {
  const q = sansAccent(($('#np-recherche').value || '').trim());
  const ul = $('#np-resultats');
  ul.textContent = '';
  if (q.length < 2) return;
  const enSerie = etat.modale.contexte === 'collecte';
  const correspond = p => sansAccent(p.nom).startsWith(q) || sansAccent(p.prenom).startsWith(q) || (p.naissance || '').startsWith(q);
  const deja = new Set(enSerie ? etat.brouillon.personnes.map(x => x.pid) : []);
  const base = enSerie ? [...BASE].map(trouver).filter(correspond) : [];
  const icare = REGISTRE.filter(p => correspond(p) && !(enSerie && BASE.has(p.id)) && !(enSerie && p.statut === 'ER'));
  const trouves = [...base.map(p => [p, 'base']), ...icare.map(p => [p, 'icare'])].slice(0, 6);
  for (const [p, origine] of trouves) {
    const li = el('li');
    const qui = el('span', 'qui');
    const titre = el('strong', '', `${p.nom} ${p.prenom}`);
    if (enSerie) titre.appendChild(el('span', 'origine ' + origine, origine === 'base' ? 'Dans la base' : 'ICARE'));
    qui.append(titre, el('span', '', [p.naissance, p.manuel ? p.adresse : `${p.adresse}, ${p.commune}`].filter(Boolean).join(' · ')));
    li.append(qui, deja.has(p.id) ? bouton('Déjà dans le comité', () => {}, { disabled: '' })
      : enSerie ? bouton('Ajouter', () => ajouterEnSerie(p.id), { icon: 'person_add' })
      : BASE.has(p.id) && etat.modale.contexte === 'base' ? bouton('Voir sa fiche', () => { $('#modale-personne').close('fiche'); ouvrirFiche(p.id); })
      : bouton('Choisir', () => choisirNouvelle(p.id), { icon: 'check' }));
    ul.appendChild(li);
  }
  if (!trouves.length) ul.appendChild(el('li', 'sous', 'Introuvable. Vérifiez l\'orthographe, ou saisissez à la main.'));
}

function ajouterEnSerie(pid) {
  ajouterPersonne(pid);
  annoncer(`${nomComplet(trouver(pid))} ajouté·e au comité.`);
  $('#np-recherche').value = '';
  $('#np-resultats').textContent = '';
  majAideRecherche();
  $('#np-recherche').focus();
}

function choisirNouvelle(pid) {
  const p = trouver(pid);
  etat.modale.pid = pid;
  $('#np-icare').classList.add('masquee');
  $('#np-choix').classList.remove('masquee');
  $('#np-contact').classList.remove('masquee');
  $('#np-choix-texte').textContent = `${nomComplet(p)} · ${p.naissance} · ${p.adresse}, ${p.commune}`;
}

function saisieManuelle() {
  etat.modale.pid = 'manuel';
  if (etat.modale.contexte === 'collecte') $('#np-ajouter').textContent = 'Ajouter au comité';
  $('#np-icare').classList.add('masquee');
  $('#np-choix').classList.add('masquee');
  $('#np-manuel').classList.remove('masquee');
  $('#np-contact').classList.remove('masquee');
  const q = ($('#np-recherche').value || '').trim();
  if (q && !/\d/.test(q)) $('#np-nom').value = q.charAt(0).toUpperCase() + q.slice(1);
  setTimeout(() => $('#np-prenom').focus(), 50);
}

function enregistrerModale() {
  const v = id => ($(id).value || '').trim();
  const m = etat.modale;
  let pid = m.pid;
  // Ajout en série au comité : « Terminer » ferme simplement la modale.
  if (!pid && m.contexte === 'collecte' && m.mode !== 'edition') { $('#modale-personne').close('ok'); return; }
  if (!pid) { $('#np-recherche').error = 'Choisissez une personne, ou saisissez-la à la main'; return; }
  const manuel = pid === 'manuel' || trouver(pid)?.manuel;
  if (manuel) {
    if (!v('#np-nom')) { $('#np-nom').error = 'Saisissez le nom'; return; }
    const adresse = [v('#np-rue'), [v('#np-npa'), v('#np-localite')].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    const p = pid === 'manuel' ? creerManuel(v('#np-prenom'), v('#np-nom'), adresse, v('#np-naissance')) : trouver(pid);
    Object.assign(p, { prenom: v('#np-prenom'), nom: v('#np-nom'), naissance: v('#np-naissance'), adresse,
                       rue: v('#np-rue'), npa: v('#np-npa'), localite: v('#np-localite') });
    pid = p.id;
  }
  Object.assign(trouver(pid), { email: v('#np-email'), tel: v('#np-tel') });
  $('#modale-personne').close('ok');

  if (m.mode === 'edition') {
    const messages = appliquerRoles(pid);
    annoncer(`${nomComplet(trouver(pid))} enregistré·e. ${messages.join(' ')}`.trim());
    montrer(document.querySelector('.vue.active').id.replace('vue-', ''));
    return;
  }
  if (m.contexte === 'collecte') { ajouterPersonne(pid); annoncer(`${nomComplet(trouver(pid))} ajouté·e à la collecte.`); return; }
  BASE.add(pid);
  const c = COLLECTES.find(x => x.id === $('#np-collecte').value);
  const r = $('#np-role').value || 'membre';
  if (c) rattacher(pid, c, r);
  dessinerAnnuaire();
  annoncer(`${nomComplet(trouver(pid))} ajouté·e à la base` + (c ? `, ${ROLES[r].toLowerCase()} de ${c.code}.` : '.'));
}

// ---------------------------------------------------------------- page personne
// Même masque que la collecte : une page pour créer ou modifier, actions fixes en haut à droite.
// Les rattachements sont un brouillon, appliqué seulement à l'enregistrement.

function ouvrirPagePersonne(pid = null) {
  etat.pp = { pid, choix: pid, roles: pid ? rattachements(pid).map(r => ({ c: r.c, role: r.role })) : [] };
  etat.retourPersonne = pid ? 'personne' : 'personnes';
  montrer('edition-personne');
}

function preparerPagePersonne() {
  const { pid } = etat.pp;
  const p = pid ? trouver(pid) : null;
  for (const id of ['#pp-recherche', '#pp-prenom', '#pp-nom', '#pp-naissance', '#pp-rue', '#pp-npa', '#pp-localite', '#pp-email', '#pp-tel']) {
    $(id).value = ''; $(id).error = '';
  }
  $('#pp-resultats').textContent = '';
  const titre = p ? `Modifier ${nomComplet(p)}` : 'Nouvelle personne';
  texteFil($('#fil-edition-personne'), titre);
  $('#titre-edition-personne').textContent = titre;
  $('#icone-edition-personne').textContent = p ? 'edit' : 'person_add';
  $('#pp-enregistrer').textContent = p ? 'Enregistrer' : 'Créer la personne';
  if (p?.manuel) {
    $('#pp-prenom').value = p.prenom; $('#pp-nom').value = p.nom; $('#pp-naissance').value = p.naissance || '';
    const [, rue = p.adresse, npa = '', localite = ''] = /^(.*),\s*(\d{4,5})\s+(.+)$/.exec(p.adresse) || [];
    $('#pp-rue').value = p.rue ?? rue; $('#pp-npa').value = p.npa ?? npa; $('#pp-localite').value = p.localite ?? localite;
  }
  if (p) { $('#pp-email').value = p.email || ''; $('#pp-tel').value = p.tel || ''; }
  majIdentitePage();
  dessinerRolesPage();
  setTimeout(() => $(p ? '#pp-email' : '#pp-recherche').focus(), 200);
}

// Trois états : recherche ICARE, personne ICARE choisie (lecture seule), saisie manuelle.
function majIdentitePage() {
  const { pid, choix } = etat.pp;
  const p = choix && choix !== 'manuel' ? trouver(choix) : null;
  const manuel = choix === 'manuel' || !!p?.manuel;
  $('#pp-icare').classList.toggle('masquee', !!choix);
  $('#pp-manuel').classList.toggle('masquee', !manuel);
  $('#pp-choix').classList.toggle('masquee', !p || manuel);
  $('#pp-changer').classList.toggle('masquee', !!pid);
  if (p && !manuel) $('#pp-choix-texte').textContent = `${nomComplet(p)} · ${p.naissance} · ${p.adresse}, ${p.commune}`;
}

function ppChercher() {
  const q = sansAccent(($('#pp-recherche').value || '').trim());
  const ul = $('#pp-resultats');
  ul.textContent = '';
  if (q.length < 2) return;
  const trouves = REGISTRE.filter(p => sansAccent(p.nom).startsWith(q) || sansAccent(p.prenom).startsWith(q) || p.naissance.startsWith(q)).slice(0, 6);
  for (const p of trouves) {
    const li = el('li');
    const qui = el('span', 'qui');
    qui.append(el('strong', '', `${p.nom} ${p.prenom}`), el('span', '', `${p.naissance} · ${p.adresse}, ${p.commune}`));
    li.append(qui, BASE.has(p.id)
      ? bouton('Déjà dans la base · voir sa fiche', () => ouvrirFiche(p.id))
      : bouton('Choisir', () => { etat.pp.choix = p.id; majIdentitePage(); $('#pp-email').focus(); }, { icon: 'check' }));
    ul.appendChild(li);
  }
  if (!trouves.length) ul.appendChild(el('li', 'sous', 'Introuvable dans ICARE. Vérifiez l\'orthographe, ou saisissez à la main.'));
}

function dessinerRolesPage() {
  const roles = etat.pp.roles;
  const tb = $('#tableau-pp-roles tbody');
  tb.textContent = '';
  for (const r of roles) {
    const tr = el('tr');
    const nomC = td('', 'texte'); nomC.append(el('strong', '', r.c.code), ' ' + r.c.intitule); nomC.title = r.c.intitule;
    const a = td('', 'cellule-actions');
    a.appendChild(boutonIcone('link_off', `Retirer de ${r.c.code}`, () => { roles.splice(roles.indexOf(r), 1); dessinerRolesPage(); }));
    tr.append(nomC, td(selectRole(r, v => { r.role = v; dessinerRolesPage(); })), a);
    tb.appendChild(tr);
  }
  $('#pp-roles-vide').classList.toggle('masquee', roles.length > 0);
  const libres = COLLECTES.filter(c => c.statut !== 'Clôturée' && !roles.some(r => r.c === c));
  remplirSelect($('#pp-ajout-collecte'), libres.map((c, i) => ({ value: c.id,
    label: c.intitule.length > 50 ? `${c.code} - ${c.intitule.slice(0, 48)}…` : `${c.code} - ${c.intitule}`, selected: i === 0 })));
  remplirSelect($('#pp-ajout-role'), optionsRoles());
  $('#pp-ajout-btn').toggleAttribute('disabled', !libres.length);
}

function ppEnregistrer() {
  const v = id => ($(id).value || '').trim();
  const { pid, choix, roles } = etat.pp;
  if (!choix) { $('#pp-recherche').error = 'Choisissez une personne dans ICARE, ou saisissez-la à la main'; $('#pp-recherche').focus(); return; }
  let id = choix;
  if (choix === 'manuel' || trouver(choix)?.manuel) {
    if (!v('#pp-nom')) { $('#pp-nom').error = 'Saisissez le nom'; $('#pp-nom').focus(); return; }
    const adresse = [v('#pp-rue'), [v('#pp-npa'), v('#pp-localite')].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    const p = choix === 'manuel' ? creerManuel(v('#pp-prenom'), v('#pp-nom'), adresse, v('#pp-naissance')) : trouver(choix);
    Object.assign(p, { prenom: v('#pp-prenom'), nom: v('#pp-nom'), naissance: v('#pp-naissance'), adresse,
                       rue: v('#pp-rue'), npa: v('#pp-npa'), localite: v('#pp-localite') });
    id = p.id;
  }
  Object.assign(trouver(id), { email: v('#pp-email'), tel: v('#pp-tel') });
  BASE.add(id);
  const messages = appliquerRoles(id, roles);
  ouvrirFiche(id);
  annoncer(`${nomComplet(trouver(id))} ${pid ? 'enregistré·e' : 'créé·e'}. ${messages.join(' ')}`.trim());
}

// ---------------------------------------------------------------- fiche personne

function ouvrirFiche(pid) { etat.personne = pid; montrer('personne'); }

function dessinerFiche() {
  const p = trouver(etat.personne);
  texteFil($('#fil-personne'), nomComplet(p));
  $('#f-nom-personne').textContent = `${p.prenom} ${p.nom.toUpperCase()}`;
  $('#f-origine').textContent = p.manuel ? 'Saisie manuelle, hors canton : droits non contrôlés' : 'Électeur ou électrice inscrit·e dans ICARE';
  $('#btn-rafraichir-icare').classList.toggle('masquee', !!p.manuel);
  const touchees = collectesTouchees(p);
  $('#f-alerte-icare').classList.toggle('masquee', !touchees.length);
  $('#f-alerte-icare-texte').textContent = touchees.length
    ? `ICARE : ${p.icare.charAt(0).toLowerCase() + p.icare.slice(1)}. Concerne ${touchees.map(c => c.code).join(', ')}.` : '';
  $('#f-source').textContent = p.manuel ? 'Modifiables' : 'Identité et adresse en lecture seule, issues d\'ICARE';

  const champs = [
    ['Nom', p.nom], ['Prénom', p.prenom], ['Date de naissance', p.naissance || '—'],
    ['Adresse', p.manuel ? p.adresse : `${p.adresse}, ${p.commune}`],
    ['Commune politique', p.manuel ? '—' : p.commune],
    ...(p.icare ? [['Changement ICARE', p.icare + (p.icareVu ? ' (traité)' : '')]] : []),
    ['Situation', p.manuel ? 'Hors canton' : ({ SR: 'Suisse résident·e', SE: 'Suisse de l\'étranger', ER: 'Étranger·ère résident·e' })[p.statut]],
    ['E-mail', p.email || '—'], ['Téléphone', p.tel || '—'],
  ];
  const dl = $('#f-coordonnees');
  dl.textContent = '';
  for (const [t, v] of champs) dl.append(el('dt', '', t), el('dd', '', v));

  const roles = rattachements(p.id);
  $('#f-resume-roles').textContent = roles.length ? `${roles.length} collecte${roles.length > 1 ? 's' : ''}` : '';
  const tb = $('#tableau-fiche tbody');
  tb.textContent = '';
  for (const { c } of roles) {
    const x = c.personnes.find(y => y.pid === p.id);
    const tr = el('tr');
    tr.append(td(lienCollecteTexte(c), 'texte'), td(courte(c.fin)), td(statutPill(c.statut)),
              td(selectRole(x, r => { changerRole(c.personnes, x, r); dessinerFiche(); })));
    const a = td('', 'cellule-actions');
    a.appendChild(boutonIcone('link_off', `Retirer de ${c.code}`, () => confirmer({
      titre: `Retirer de ${c.code} ?`, texte: `${nomComplet(p)} ne sera plus ${ROLES[x.role].toLowerCase()} de ${c.code}.`
        + (x.role === 'mandataire' ? ' Le suppléant deviendra mandataire.' : ''), libelle: 'Retirer',
      action: () => {
        const msg = retirerDe(p.id, c);
        dessinerFiche();
        annoncer(`${nomComplet(p)} retiré·e de ${c.code}.` + (msg ? ' ' + msg : ''));
      },
    })));
    tr.appendChild(a);
    tb.appendChild(tr);
  }
  $('#fiche-vide').classList.toggle('masquee', roles.length > 0);
}

function lienCollecteTexte(c) {
  const b = el('button', 'lien-texte');
  b.type = 'button';
  b.append(el('strong', '', c.code), ' ' + (c.type === 'IN' ? c.intitule : c.intitule.replace(/^Référendum /, '')));
  b.addEventListener('click', () => ouvrirCollecte(c));
  return b;
}

// Retrait d'une collecte : là où la personne était mandataire, son suppléant prend le relais.
function retirerDe(pid, c) {
  const x = c.personnes.find(y => y.pid === pid);
  if (!x) return '';
  c.personnes.splice(c.personnes.indexOf(x), 1);
  if (x.role !== 'mandataire') return '';
  const s = c.personnes.find(y => y.role === 'suppleant');
  if (s) { s.role = 'mandataire'; return `${nomComplet(personne(s))} devient mandataire de ${c.code}.`; }
  return `${c.code} n'a plus de mandataire.`;
}

// Retrait global : là où la personne était mandataire, son suppléant prend le relais.
function retirerPartout(pid) {
  const p = trouver(pid);
  const messages = COLLECTES.filter(c => c.personnes.some(y => y.pid === pid)).map(c => retirerDe(pid, c)).filter(Boolean);
  p.icareVu = true;
  dessinerAnnuaire();
  majCompteurMenu();
  annoncer(`${nomComplet(p)} retiré·e de ses collectes. ${messages.join(' ')}`.trim());
}

// ---------------------------------------------------------------- lots et saisie

function nomNouveauLot() {
  const c = etat.collecte;
  return `${c.id}-L${String(LOTS.filter(l => l.col === c.id).length + 1).padStart(3, '0')}`;
}

function ouvrirLot(l) {
  if (l.statut !== 'Ouvert') { annoncer(`Lot ${l.id} fermé : à rouvrir par un administrateur pour saisir.`); return; }
  etat.collecte = COLLECTES.find(c => c.id === l.col) || etat.collecte;
  etat.lot = l;
  etat.feuille = Math.max(1, l.feuilles);
  etat.lignes = lignesExemple();
  montrer('saisie');
}

function lignesExemple() {
  const p = id => REGISTRE.find(x => x.id === id);
  return [
    { personne: p('p0'),  statut: 'Validée' },
    { personne: p('p8'),  statut: 'Validée' },
    { personne: p('p4'),  statut: 'Refusée', motif: 'Droits politiques insuffisants' },
    { personne: p('p15'), statut: 'Validée' },
    { personne: p('p2'),  statut: 'Doublon', motif: 'Déjà signé dans cette collecte' },
    { personne: p('p11'), statut: 'Validée' },
    { personne: p('p14'), statut: 'Rejetée', motif: 'Adresse différente du registre' },
    { personne: p('p16'), statut: 'Validée' },
    { personne: p('p9'),  statut: 'Rejetée', motif: 'Plusieurs lignes de la même main' },
  ];
}

const TONS_LIGNE = {
  'Validée': ['success', 'check_circle'], 'Rejetée': ['warning', 'do_not_disturb_on'],
  'Refusée': ['error', 'cancel'], 'Doublon': ['neutre', 'content_copy'], 'Ajoutée': ['info', 'add_circle'],
};

function droits(p) {
  const c = etat.collecte;
  if (c.portee === 'COM') {
    if (p.commune !== c.commune) return { ok: false, texte: `Non : domicilié·e à ${p.commune}` };
    return { ok: true, texte: p.statut === 'ER' ? 'Oui (droits communaux)' : 'Oui' };
  }
  if (p.statut === 'ER') return { ok: false, texte: 'Non : étranger résident, droits communaux seulement' };
  return { ok: true, texte: 'Oui' };
}

function entrerSaisie() {
  const c = etat.collecte, l = etat.lot;
  for (const e of $$('.fil-collecte')) texteFil(e, c.code);
  texteFil($('#fil-lot'), l.id);
  $('#s-contexte').textContent = `${c.code} · ${circonscription(c)} · Lot ${l.id} · ${l.op}`;
  effacer();
  dessinerLignes();
  // Après la fermeture d'une modale, le focus revient à son déclencheur : on attend.
  setTimeout(() => $('#r-nom').focus(), 300);
}

// Motifs de rejet, à reprendre de l'ordonnance fédérale.
const MOTIFS_REJET = ['Adresse différente du registre', 'Date de naissance différente', 'Données illisibles ou incomplètes',
                      'Plusieurs lignes de la même main', 'Signature manquante'];

// Le système connaît le verdict : doublon, droits insuffisants, ou valide.
function verdict(p) {
  const rang = etat.lignes.findIndex(l => l.personne.id === p.id && l.statut === 'Validée');
  const deja = (etat.collecte.id === 'IN203' && DEJA_SIGNE[p.id]) || (rang >= 0 && `feuille ${etat.feuille}, ligne ${rang + 1}`);
  if (deja) return { statut: 'Doublon', motif: `Déjà signé (${deja})` };
  const d = droits(p);
  if (!d.ok) { const m = d.texte.replace('Non : ', ''); return { statut: 'Refusée', motif: m.charAt(0).toUpperCase() + m.slice(1) }; }
  return { statut: 'Validée', motif: '' };
}

function chercher() {
  const nom = sansAccent(($('#r-nom').value || '').trim());
  const nais = ($('#r-naissance').value || '').trim().replace(/[-/]/g, '.');
  const com = sansAccent(($('#r-commune').value || '').trim());
  const assez = nom.length >= 2 || nais.length >= 2 || com.length >= 2;
  etat.resultats = !assez ? [] : REGISTRE.filter(p =>
    (!nom || sansAccent(p.nom).startsWith(nom) || sansAccent(p.prenom).startsWith(nom)) &&
    (!nais || p.naissance.startsWith(nais)) &&
    (!com || sansAccent(p.commune).startsWith(com))).slice(0, 6);
  etat.actif = etat.resultats.length ? 0 : -1;
  dessinerResultats(assez);
}

function dessinerResultats(assez) {
  const tb = $('#resultats tbody');
  tb.textContent = '';
  etat.resultats.forEach((p, i) => {
    const v = verdict(p);
    const tr = el('tr');
    tr.setAttribute('selectable', '');
    tr.classList.toggle('actif', i === etat.actif);
    tr.title = 'Enregistrer avec ce verdict';
    const [ton, icone] = TONS_LIGNE[v.statut];
    const verd = el('span', 'verdict');
    verd.append(pill(ton, icone, v.statut === 'Validée' ? 'Valide' : v.statut));
    if (v.motif) verd.append(el('span', 'sous', v.motif));
    tr.append(td(p.nom), td(p.prenom), td(p.naissance), td(`${p.adresse}, ${p.commune}`, 'texte'), td(verd));
    const a = td('', 'cellule-actions');
    a.appendChild(menuRejet(i));
    tr.appendChild(a);
    tr.addEventListener('click', () => enregistrerLigne(p, v));
    tb.appendChild(tr);
  });
  const vide = $('#resultats-vide');
  vide.textContent = '';
  const introuvable = assez;
  vide.classList.toggle('masquee', !introuvable && etat.resultats.length > 0);
  if (!assez) { vide.textContent = 'Tapez 2 ou 3 lettres du nom, ou la date de naissance.'; return; }
  // Toujours proposé, même avec des résultats : la personne de la feuille peut ne pas être dans la liste.
  const g = el('span', 'introuvable');
  g.append(el('span', '', etat.resultats.length ? 'Pas dans la liste ?' : 'Introuvable dans le registre électoral.'),
           bouton('Interroger Calvin', () => refuserInconnu(true), { icon: 'travel_explore' }),
           bouton('Refuser : non inscrit·e', () => refuserInconnu(false), { outlined: '', icon: 'cancel' }));
  vide.appendChild(g);
}

let numeroRejet = 0;
function menuRejet(i) {
  const id = 'rejet-' + (++numeroRejet);
  const span = el('span', 'menu-role');
  const b = el('sidp-button', '', 'Rejeter');
  b.id = id;
  b.setAttribute('type', 'button'); b.setAttribute('icon', 'arrow_drop_down'); b.setAttribute('trailing-icon', '');
  b.addEventListener('click', e => e.stopPropagation());
  const m = el('sidp-menu');
  m.setAttribute('anchor', id); m.setAttribute('positioning', 'popover');
  for (const motif of MOTIFS_REJET) {
    const it = el('sidp-menu-item');
    it.setAttribute('headline', motif);
    it.addEventListener('click', e => { e.stopPropagation(); enregistrerLigne(etat.resultats[i], { statut: 'Rejetée', motif }); });
    m.appendChild(it);
  }
  span.append(b, m);
  return span;
}

function deplacer(pas) {
  if (!etat.resultats.length) return;
  etat.actif = (etat.actif + pas + etat.resultats.length) % etat.resultats.length;
  $$('#resultats tbody tr').forEach((tr, i) => tr.classList.toggle('actif', i === etat.actif));
}

function refuserInconnu(calvin) {
  const nom = ($('#r-nom').value || '').trim() || 'Inconnu';
  const personne = { nom: nom.charAt(0).toUpperCase() + nom.slice(1), prenom: '',
                     naissance: $('#r-naissance').value || '', commune: $('#r-commune').value || '' };
  enregistrerLigne(personne, { statut: 'Refusée',
    motif: calvin ? 'Connue de Calvin, non inscrite au registre' : 'Non inscrite au registre électoral' });
}

const COMPTE = { Validée: 'valides', Rejetée: 'rejets', Refusée: 'refus', Doublon: 'doublons' };

function enregistrerLigne(personne, v) {
  if (!personne) return;
  const ligne = { personne, statut: v.statut, motif: v.motif };
  etat.lignes.push(ligne);
  const c = etat.collecte;
  c[COMPTE[v.statut]]++;
  if (v.statut === 'Validée') etat.lot.valides++;
  etat.lot.lignes++;
  effacer();
  dessinerLignes();
  // Corriger plutôt que confirmer : la ligne s'annule tant que la notification est affichée.
  etat.derniereLigne = ligne;
  const sn = $('#snackbar-ligne');
  sn.open = false;
  sn.text = `Ligne ${etat.lignes.length} : ${personne.prenom} ${personne.nom}, ${v.statut.toLowerCase()}`.replace('  ', ' ');
  requestAnimationFrame(() => { sn.open = true; });
  $('#r-nom').focus();
}

function annulerDerniereLigne() {
  const l = etat.derniereLigne;
  if (!l || etat.lignes.at(-1) !== l) return;
  etat.lignes.pop();
  etat.collecte[COMPTE[l.statut]]--;
  if (l.statut === 'Validée') etat.lot.valides--;
  etat.lot.lignes--;
  etat.derniereLigne = null;
  $('#snackbar-ligne').open = false;
  dessinerLignes();
  annoncer('Ligne annulée.');
  $('#r-nom').focus();
}

function effacer() {
  for (const id of ['#r-nom', '#r-naissance', '#r-commune']) $(id).value = '';
  etat.resultats = []; etat.actif = -1;
  dessinerResultats(false);
}

// Statut et motif dans la même cellule : le motif prend la place restante.
function statutMotif(ton, icone, l) {
  const sp = el('span', 'statut-motif');
  sp.append(pill(ton, icone, l.statut));
  if (l.motif) { const m = el('span', 'sous', l.motif); sp.appendChild(m); sp.title = l.motif; }
  return sp;
}

function dessinerLignes() {
  const tb = $('#lignes tbody');
  tb.textContent = '';
  // La dernière ligne saisie en haut : toujours visible sans défiler.
  [...etat.lignes.entries()].reverse().forEach(([i, l]) => {
    const tr = el('tr');
    const [ton, icone] = TONS_LIGNE[l.statut];
    tr.append(td(String(i + 1), 'number'), td(l.personne.nom), td(l.personne.prenom || '—'),
              td(l.personne.naissance || '—'), td(statutMotif(ton, icone, l), 'texte motif-ligne'));
    const a = td('', 'cellule-actions');
    a.appendChild(boutonIcone('delete', 'Supprimer la ligne', () => confirmer({
      titre: `Supprimer la ligne ${i + 1} ?`, texte: 'La signature saisie sur cette ligne sera supprimée.',
      action: () => {
        etat.lignes.splice(i, 1);
        etat.collecte[COMPTE[l.statut]]--; if (l.statut === 'Validée') etat.lot.valides--; etat.lot.lignes--;
        dessinerLignes();
      },
    })));
    tr.appendChild(a);
    tb.appendChild(tr);
  });
  $('#lignes-vide').classList.toggle('masquee', etat.lignes.length > 0);
  $('#s-repere').textContent = `Feuille ${etat.feuille} · Ligne ${etat.lignes.length + 1}`;
  $('#t-feuille').textContent = `Feuille ${etat.feuille}`;
  $('#t-feuille-resume').textContent = `${etat.lignes.length} ligne${etat.lignes.length > 1 ? 's' : ''}`;
  const n = s => etat.lignes.filter(l => l.statut === s).length;
  const cpt = $('#compteurs-feuille');
  cpt.textContent = '';
  for (const s of ['Validée', 'Rejetée', 'Refusée', 'Doublon']) {
    const [ton, icone] = TONS_LIGNE[s];
    const sp = el('span', 'resume-item ' + (ton === 'neutre' ? 'neutre' : ton));
    sp.title = `${n(s)} ${s.toLowerCase()}${n(s) > 1 ? 's' : ''} sur cette feuille`;
    sp.append(el('sidp-icon', '', icone), String(n(s)));
    cpt.appendChild(sp);
  }
  dessinerCompteurs();
}

function dessinerCompteurs() {
  const c = etat.collecte, l = etat.lot;
  const sections = [
    [`Lot ${l.id}`, [['Feuilles', etat.feuille], ['Lignes', mille(l.lignes)], ['Validées', mille(l.valides)]]],
    [`Collecte ${c.code}`, [['Validées', `${mille(c.valides)} / ${mille(c.seuil)}`], ['Rejetées', mille(c.rejets)],
                            ['Refusées', mille(c.refus)], ['Doublons', mille(c.doublons)], ['Ajoutées', mille(c.ajouts)]]],
  ];
  const aside = $('#compteurs');
  aside.textContent = '';
  for (const [titre, lignes] of sections) {
    const s = el('section');
    const dl = el('dl');
    for (const [t, v] of lignes) dl.append(el('dt', '', t), el('dd', '', String(v)));
    s.append(el('h3', '', titre), dl);
    aside.appendChild(s);
  }
}

function dessinerMesLots() {
  const tb = $('#tableau-mes-lots tbody');
  tb.textContent = '';
  const rang = l => l.statut === 'Ouvert' ? 0 : 1;
  for (const l of LOTS.filter(l => l.op === 'Nadia R.').sort((x, y) => rang(x) - rang(y))) {
    const c = COLLECTES.find(x => x.id === l.col);
    const tr = el('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => ouvrirLot(l));
    tr.append(td(l.id), td(`${c.code} ${c.type === 'IN' ? c.intitule : ''}`, 'texte'), td(String(l.feuilles), 'number'),
              td(mille(l.lignes), 'number'),
              td(l.statut === 'Ouvert' ? pill('info', 'lock_open', 'Ouvert') : pill('neutre', 'lock', 'Fermé')));
    const a = td('', 'cellule-actions');
    if (l.statut === 'Ouvert') a.appendChild(boutonIcone('edit_note', 'Reprendre la saisie', () => ouvrirLot(l)));
    tr.appendChild(a);
    tb.appendChild(tr);
  }
}

// ---------------------------------------------------------------- branchements

Promise.all(['sidp-list-item', 'sidp-radio', 'sidp-text-field', 'sidp-chip', 'sidp-switch']
  .map(t => customElements.whenDefined(t))).then(() => {

  // Depuis le menu, on repart d'une liste sans filtre d'alerte.
  $$('sidp-list-item[data-vue]').forEach(item => item.addEventListener('click', () => {
    if (item.dataset.vue === 'collectes') etat.filtreAlerte = null;
    montrer(item.dataset.vue);
  }));
  // Version : voir le bandeau (js/versions.js).
  $$('[data-aller]').forEach(e => e.addEventListener('click', ev => { ev.preventDefault(); montrer(e.dataset.aller); }));

  $('#btn-questions').addEventListener('click', () => {
    const on = document.body.classList.toggle('questions');
    annoncer(on ? 'Questions ouvertes de l\'atelier affichées.' : 'Questions ouvertes masquées.');
  });

  // Collectes
  $('#recherche-collectes').addEventListener('input', dessinerCollectes);
  $('#actives').addEventListener('change', dessinerCollectes);
  $('#filtre-type').addEventListener('change', () => { etat.filtreType = $('#filtre-type').value; dessinerCollectes(); });
  $('#btn-creer').addEventListener('click', () => { etat.edition = null; montrer('creation'); });
  $('#a-traiter-bascule').addEventListener('click', () => { etat.aTraiterOuvert = !etat.aTraiterOuvert; dessinerATraiter(); });
  $('#np-ajout-btn').addEventListener('click', () => {
    const c = COLLECTES.find(x => x.id === $('#np-ajout-collecte').value);
    if (!c) return;
    etat.modale.roles.push({ c, role: $('#np-ajout-role').value || 'membre' });
    dessinerRolesModale();
  });
  $('#btn-conserver').addEventListener('click', () => {
    const p = trouver(etat.personne);
    p.icareVu = true;
    dessinerFiche(); majCompteurMenu();
    annoncer(`${nomComplet(p)} : rôles conservés, changement ICARE traité.`);
  });

  // Nouvelle collecte
  for (const id of ['#radios-type', '#radios-portee']) {
    $(id).addEventListener('change', majFormulaire);
    $(id).addEventListener('click', () => setTimeout(majFormulaire));
  }
  for (const id of ['#f-commune', '#f-acte']) $(id).addEventListener('change', majFormulaire);
  for (const id of ['#f-numero', '#f-objet']) $(id).addEventListener('input', majFormulaire);
  $('#f-intitule').addEventListener('input', () => { etat.brouillon.intituleManuel = true; });

  $('#btn-texte').addEventListener('click', () => { montrerTexte(true); $('#f-texte').focus(); });
  $('#btn-supprimer-collecte').addEventListener('click', () => supprimerCollecte());
  $('#cf-annuler').addEventListener('click', () => $('#modale-confirmation').close('annuler'));
  $('#cf-confirmer').addEventListener('click', () => {
    $('#modale-confirmation').close('ok');
    const action = etat.confirmation; etat.confirmation = null;
    action?.();
  });

  $('#btn-personne-form').addEventListener('click', () => ouvrirModalePersonne({ mode: 'creation', contexte: 'collecte' }));

  $('#btn-annuler-creation').addEventListener('click', () => {
    const c = etat.edition; etat.edition = null;
    if (c && etat.retour === 'collecte') ouvrirCollecte(c); else montrer('collectes');
  });
  $('#btn-modifier-collecte').addEventListener('click', () => modifierCollecte(etat.collecte));
  $('#btn-enregistrer').addEventListener('click', enregistrerCollecte);

  // Avis FAO
  $('#fao-fermer').addEventListener('click', () => $('#modale-fao').close('fermer'));
  $('#fao-copier').addEventListener('click', async () => {
    const texte = [...$('#avis-fao').children].map(n => n.textContent).join('\n\n');
    try { await navigator.clipboard.writeText(texte); annoncer('Texte de l\'avis copié.'); }
    catch { annoncer('Copie refusée par le navigateur : sélectionnez le texte à la main.'); }
  });

  // Détail
  $('#btn-fao-detail').addEventListener('click', () => ouvrirAvis(etat.collecte));
  const ml = $('#modale-lot');
  $('#btn-creer-lot').addEventListener('click', () => { $('#m-nom-lot').value = nomNouveauLot(); ml.show(); });
  $('#m-annuler').addEventListener('click', () => ml.close('annuler'));
  $('#m-creer').addEventListener('click', () => {
    const l = { id: nomNouveauLot(), col: etat.collecte.id, op: $('#m-operateur').value || 'Nadia R.',
                feuilles: 1, lignes: 0, valides: 0, statut: 'Ouvert', date: '15.12.2026' };
    LOTS.push(l);
    ml.close('creer');
    ouvrirLot(l);
    annoncer(`Lot ${l.id} créé. Feuille 1 prête à la saisie.`);
  });
  $('#btn-desactiver').addEventListener('click', () => {
    const c = etat.collecte;
    c.statut = c.statut === 'Désactivée' ? 'Active' : 'Désactivée';
    dessinerCollecte();
    annoncer(c.statut === 'Active' ? `${c.code} réactivée.` : `${c.code} désactivée : plus aucune saisie possible.`);
  });
  $('#ds-annuler').addEventListener('click', () => $('#modale-desistement').close('annuler'));
  $('#ds-confirmer').addEventListener('click', confirmerDesistement);
  $$('.btn-rapport').forEach(b => b.addEventListener('click', () => annoncer('Rapport généré (prototype : aucun fichier).')));

  // Personnes
  $('#recherche-personnes').addEventListener('input', dessinerAnnuaire);
  $('#filtre-role').addEventListener('change', () => { etat.filtreRole = $('#filtre-role').value; dessinerAnnuaire(); });
  $('#btn-nouvelle-personne').addEventListener('click', () => ouvrirPagePersonne());
  $('#btn-modifier-personne').addEventListener('click', () => ouvrirPagePersonne(etat.personne));
  $('#pp-recherche').addEventListener('input', ppChercher);
  $('#pp-recherche').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    $('#pp-resultats li sidp-button')?.click();
  });
  $('#pp-manuel-lien').addEventListener('click', () => {
    etat.pp.choix = 'manuel';
    const q = ($('#pp-recherche').value || '').trim();
    if (q && !/\d/.test(q)) $('#pp-nom').value = q.charAt(0).toUpperCase() + q.slice(1);
    majIdentitePage(); $('#pp-prenom').focus();
  });
  $('#pp-changer').addEventListener('click', () => { etat.pp.choix = null; majIdentitePage(); $('#pp-recherche').focus(); });
  $('#pp-ajout-btn').addEventListener('click', () => {
    const c = COLLECTES.find(x => x.id === $('#pp-ajout-collecte').value);
    if (!c) return;
    etat.pp.roles.push({ c, role: $('#pp-ajout-role').value || 'membre' });
    dessinerRolesPage();
  });
  $('#pp-annuler').addEventListener('click', () => montrer(etat.retourPersonne || 'personnes'));
  $('#pp-enregistrer').addEventListener('click', ppEnregistrer);
  $('#btn-rattacher-fiche').addEventListener('click', () => ouvrirRattacher(etat.personne));
  $('#btn-rafraichir-icare').addEventListener('click', () => annoncer('Données ICARE relues (prototype : aucun changement).'));
  $('#np-recherche').addEventListener('input', chercherNouvelle);
  $('#np-recherche').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    $('#np-resultats li sidp-button:not([disabled])')?.click();
  });
  $('#np-manuel-lien').addEventListener('click', saisieManuelle);
  $('#np-changer').addEventListener('click', () => {
    etat.modale.pid = null;
    $('#np-choix').classList.add('masquee'); $('#np-contact').classList.add('masquee');
    $('#np-icare').classList.remove('masquee');
  });
  $('#np-annuler').addEventListener('click', () => $('#modale-personne').close('annuler'));
  $('#np-ajouter').addEventListener('click', enregistrerModale);
  for (const id of ['#rt-collecte', '#rt-role']) $(id).addEventListener('change', majConsequence);
  $('#rt-annuler').addEventListener('click', () => $('#modale-rattacher').close('annuler'));
  $('#rt-confirmer').addEventListener('click', confirmerRattacher);

  // Saisie
  for (const id of ['#r-nom', '#r-naissance', '#r-commune']) $(id).addEventListener('input', chercher);
  $('#vue-saisie').addEventListener('keydown', e => {
    if (e.target.closest('sidp-menu')) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); deplacer(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); deplacer(-1); }
    else if (e.key === 'Enter' && etat.actif >= 0) {
      e.preventDefault();
      const p = etat.resultats[etat.actif];
      enregistrerLigne(p, verdict(p));
    }
    else if (e.key === 'Escape') { effacer(); $('#r-nom').focus(); }
  });
  $('#btn-annuler-ligne').addEventListener('click', annulerDerniereLigne);
  $('#btn-fermer-feuille').addEventListener('click', () => {
    const n = etat.lignes.length;
    etat.feuille++; etat.lot.feuilles = etat.feuille; etat.lignes = [];
    dessinerLignes();
    annoncer(`Feuille ${etat.feuille - 1} terminée (${n} lignes). Feuille ${etat.feuille}.`);
    $('#r-nom').focus();
  });
  $('#btn-fermer-lot').addEventListener('click', () => confirmer({
    titre: `Fermer le lot ${etat.lot.id} ?`, texte: 'Plus aucune ligne ne pourra être saisie. Seul un administrateur pourra le rouvrir.',
    libelle: 'Fermer le lot',
    action: () => { etat.lot.statut = 'Fermé'; annoncer(`Lot ${etat.lot.id} fermé.`); montrer('collecte'); },
  }));

  const fenetreBasse = matchMedia('(max-height: 720px)');
  const densite = () => $$('#tableau-collectes, #tableau-lots, #tableau-mes-lots, #tableau-annuaire')
    .forEach(t => t.classList.toggle('dense', fenetreBasse.matches));
  fenetreBasse.addEventListener('change', densite);
  densite();

  montrer('collectes');
});
