// COS - prototype de co-conception, version 3 : opérations de collecte et collectes. Toutes les données sont fictives.

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
// v6 : un seuil peut être absent (facultatif en fédéral) : « — ».
const mille = v => v == null || Number.isNaN(v) ? '—' : v.toLocaleString('fr-CH').replace(/[  ]/g, '’');
const sansAccent = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// ---------------------------------------------------------------- dates

const AUJOURDHUI = '2026-12-16';
const versDate = iso => { const [a, m, j] = iso.split('-').map(Number); return new Date(a, m - 1, j); };
const versIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const courte = iso => iso ? iso.split('-').reverse().join('.') : '';
// « 30.04.2027 » (ou 30/4/2027) → « 2027-04-30 » ; chaîne vide si la date n'est pas valide.
const depuisCourte = t => {
  const m = (t || '').trim().match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (!m) return '';
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? versIso(d) : '';
};
const longue = iso => iso ? versDate(iso).toLocaleDateString('fr-CH', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

// Règle provisoire, à valider : 18 mois au fédéral pour une initiative,
// 4 mois au cantonal et au communal, 40 jours pour un référendum.
function finDeRecolte(type, portee, publication) {
  if (!publication) return '';
  const d = versDate(publication);
  if (type === 'REF') d.setDate(d.getDate() + 40);
  else if (type === 'PP' || type === 'LC') d.setDate(d.getDate() + 21);
  else d.setMonth(d.getMonth() + (portee === 'FED' ? 18 : 4));
  return versIso(d);
}

// Valeurs fictives, en attendant le branchement sur ICARE ou ROP.
function seuil(type, portee, commune) {
  if (type === 'PP' || type === 'LC') return commune === 'Genève' || portee !== 'COM' ? 50 : 30;
  if (portee === 'FED') return type === 'IN' ? 100000 : 50000;
  if (portee === 'CAN') return type === 'IN' ? 5500 : 2750;
  const grande = commune === 'Genève';
  return type === 'IN' ? (grande ? 4000 : 800) : (grande ? 2000 : 500);
}

// ---------------------------------------------------------------- données

const PORTEES = { FED: 'Fédérale', CAN: 'Cantonale', COM: 'Communale' };
// Initiative est féminin, référendum masculin : l'adjectif s'accorde.
const FEM = { FED: 'fédérale', CAN: 'cantonale', COM: 'communale' };
const nature = c => ({
  IN: 'Initiative ' + FEM[c.portee],
  REF: 'Référendum ' + { FED: 'fédéral', CAN: 'cantonal', COM: 'communal' }[c.portee],
  PP: 'Prises de position',
  LC: 'Listes de candidats',
})[c.type];
const TYPES = { IN: 'Initiative', REF: 'Référendum', PP: 'Prise de position', LC: 'Liste de candidats' };
// v5 : libellés de la liste par type (menu, titre, fil d'Ariane, retour, bouton de création).
const LISTES = {
  '': { titre: 'Opérations de collecte', ariane: 'Opérations', retour: 'aux opérations', nouveau: 'Nouvelle opération' },
  IN: { titre: 'Initiatives', ariane: 'Initiatives', retour: 'aux initiatives', nouveau: 'Nouvelle initiative' },
  REF: { titre: 'Référendums', ariane: 'Référendums', retour: 'aux référendums', nouveau: 'Nouveau référendum' },
  PP: { titre: 'Prises de position', ariane: 'Prises de position', retour: 'aux prises de position', nouveau: 'Nouvelle prise de position' },
  LC: { titre: 'Listes de candidats', ariane: 'Listes de candidats', retour: 'aux listes de candidats', nouveau: 'Nouvelle liste de candidats' },
};
const liste = () => LISTES[etat.filtreType || ''];
// Seule l'initiative a une collecte unique : les autres types en ont une par comité.
const unique = type => type === 'IN';
const CONTROLES = {
  'En attente': { ton: 'neutre',  icone: 'hourglass_empty' },
  'En cours':   { ton: 'info',    icone: 'pending' },
  'Validé':     { ton: 'success', icone: 'verified' },
};
const controlePill = s => { const c = CONTROLES[s]; return pill(c.ton, c.icone, s); };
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

// Opération de collecte : ce que l'acte officiel fixe (titre, dates, seuil, circonscription).
// Collecte : un comité, son contrôle et ses signatures. Contrôle et collecte vont 1 à 1.
const OPERATIONS = [
  { id: 'OIN203', code: 'IN 203', type: 'IN', portee: 'CAN', commune: '',
    intitule: '« Pour des préaux ouverts le soir »', publication: '2026-11-02', fin: '2027-03-02',
    seuil: 5500, statut: 'Active', lienWeb: 'https://www.ge.ch/initiatives/in-203', pj: 'IN203-liste-signatures.pdf',
    texte: '<p><strong>Art. 1</strong> Ouverture des préaux</p><ol><li><p>Les préaux des écoles primaires sont ouverts au public jusqu’à 22 h, du 1<sup>er</sup> avril au 31 octobre.</p></li><li><p>La commune peut prévoir des exceptions pour :</p><ol type="a"><li><p>des raisons de sécurité ;</p></li><li><p>des travaux.</p></li></ol></li></ol><p><strong>Art. 2</strong> Entrée en vigueur</p><p>Le Conseil d’État fixe la date d’entrée en vigueur.</p>' },
  { id: 'OREF41', code: 'REF 41', type: 'REF', portee: 'CAN', commune: '',
    intitule: 'Référendum contre la loi 13542 du 6 novembre 2026 sur la mobilité douce',
    publication: '2026-11-18', fin: '2026-12-28', seuil: 2750, statut: 'Active', lienWeb: '', pj: '', texte: '' },
  { id: 'OREFC9', code: 'REF COM 9', type: 'REF', portee: 'COM', commune: 'Carouge',
    intitule: 'Référendum contre la délibération du Conseil municipal de Carouge du 18 novembre 2026, PR214, concernant le parking de la place du Marché',
    publication: '2026-11-30', fin: '2027-01-18', seuil: 500, statut: 'Active', lienWeb: '', pj: '', texte: '' },
  { id: 'OPP27', code: 'PP 2027-03', type: 'PP', portee: 'CAN', commune: '',
    intitule: 'Prises de position pour la votation du 7 mars 2027', votation: '2027-03-07',
    objets: [{ id: 'o1', portee: 'FED', libelle: 'Pour des arbres toujours verts' },
             { id: 'o2', portee: 'CAN', libelle: 'Priorité aux voitures' }],
    publication: '2026-12-10', fin: '2026-12-31', seuil: 50, statut: 'Active', lienWeb: '', pj: '', texte: '' },
  { id: 'OLC27', code: 'LC VER 27', type: 'LC', portee: 'COM', commune: 'Vernier',
    intitule: 'Listes de candidats - élection du Conseil municipal de Vernier 2027',
    publication: '2026-12-22', fin: '2027-01-12', seuil: 30, statut: 'Active', lienWeb: '', pj: '', texte: '' },
  { id: 'OINF12', code: 'IN FED 12', type: 'IN', portee: 'FED', commune: '',
    intitule: '« Pour une alimentation de proximité »', publication: '2026-05-05', fin: '2027-11-05',
    seuil: 100000, statut: 'Active', lienWeb: '', pj: 'INF12-liste-signatures.pdf', texte: '' },
  { id: 'OIN198', code: 'IN 198', type: 'IN', portee: 'CAN', commune: '',
    intitule: '« Pour des pistes cyclables continues »', publication: '2026-03-10', fin: '2026-07-10',
    seuil: 5500, statut: 'Clôturée', lienWeb: '', pj: 'IN198-liste-signatures.pdf', texte: '' },
];
const operation = id => OPERATIONS.find(o => o.id === id);

// Ce qui vient de l'opération se lit au travers de la collecte (type, dates, seuil…).
const DE_L_OPERATION = ['type', 'portee', 'commune', 'intitule', 'publication', 'fin', 'seuil', 'statut', 'lienWeb', 'texte'];
function collecte(c) {
  for (const k of DE_L_OPERATION) Object.defineProperty(c, k, { get() { return this.op[k]; }, configurable: true });
  Object.defineProperty(c, 'code', { get() { return unique(this.op.type) ? this.op.code : `${this.op.code} · ${this.num}`; } });
  Object.defineProperty(c, 'pdf', { get() { return this.op.pj; } });
  Object.defineProperty(c, 'lienFao', { get() { return ''; } });
  return c;
}
const nouvelleCollecteDe = (op, champs) => collecte({ valides: 0, rejets: 0, refus: 0, doublons: 0, ajouts: 0,
  controle: 'En attente', personnes: [], objets: [], ...champs, op });

// Nom affiché d'un comité : celui saisi par l'opérateur, sinon « Comité » + nom du mandataire, sinon « Comité n° x ».
function nomComite(c) {
  if (c.nom) return c.nom;
  const m = mandataire(c);
  return m ? `Comité ${m.nom}` : `Comité n° ${c.num}`;
}

const COLLECTES = [
  nouvelleCollecteDe(operation('OIN203'), { id: 'IN203', num: 1, nom: 'Collectif Préaux pour tous', valides: 3214, rejets: 88, refus: 41, doublons: 17, ajouts: 3, controle: 'En cours',
    personnes: [role(P('Perrin', 'Laure'), 'mandataire'), role(P('Sauthier', 'Hugo'), 'suppleant'),
      role(P('Blanc', 'Inès'), 'membre'), role(P('Morel', 'Yves'), 'membre'), role(P('Keller', 'Anna'), 'membre'),
      role(P('Pittet', 'Claude'), 'membre'), role(P('Jaccard', 'Léa'), 'membre'), role(P('Rey', 'Simon'), 'membre'),
      role(P('Chappuis', 'Nora'), 'membre')] }),
  // Deux comités pour le même référendum : les signatures valables s'additionnent.
  nouvelleCollecteDe(operation('OREF41'), { id: 'REF41-1', num: 1, nom: 'Comité unitaire Mobilité douce, non merci', valides: 1980, rejets: 40, refus: 15, doublons: 6, ajouts: 1, controle: 'En cours',
    personnes: [role(P('Sauthier', 'Hugo'), 'mandataire'), role(P('Vuille', 'Marc'), 'suppleant'), role(P('Morel', 'Yves'), 'membre')] }),
  nouvelleCollecteDe(operation('OREF41'), { id: 'REF41-2', num: 2, valides: 1000, rejets: 14, refus: 7, doublons: 3, controle: 'En cours',
    personnes: [role(P('Martin', 'Paul'), 'mandataire'), role(P('Bonvin', 'Sarah'), 'suppleant')] }),
  nouvelleCollecteDe(operation('OREFC9'), { id: 'REFC9-1', num: 1, valides: 212, rejets: 6, refus: 4, doublons: 1, controle: 'En cours',
    personnes: [role(P('Bertrand', 'Camille'), 'mandataire'), role(P('Ducret', 'Pierre'), 'suppleant')] }),
  // Prise de position : chaque comité choisit les objets sur lesquels il se prononce.
  nouvelleCollecteDe(operation('OPP27'), { id: 'PP27-1', num: 1, nom: 'Association Arbres en ville', valides: 38, controle: 'En cours', objets: ['o1', 'o2'],
    personnes: [role(P('Perrin', 'Laure'), 'mandataire'), role(P('Blanc', 'Inès'), 'suppleant'), role(P('Jaccard', 'Léa'), 'membre')] }),
  nouvelleCollecteDe(operation('OPP27'), { id: 'PP27-2', num: 2, valides: 52, controle: 'Validé', objets: ['o2'],
    personnes: [role(P('Rochat', 'Nicolas'), 'mandataire'), role(P('Rey', 'Simon'), 'suppleant')] }),
  nouvelleCollecteDe(operation('OPP27'), { id: 'PP27-3', num: 3, nom: 'Jeunesse pour le climat', objets: ['o1'],
    personnes: [role(P('Favre', 'Thomas'), 'mandataire'), role(P('Bernard', 'Élodie'), 'suppleant')] }),
  nouvelleCollecteDe(operation('OLC27'), { id: 'LC27-1', num: 1, nom: 'Liste Vernier Ensemble', valides: 31, controle: 'Validé',
    personnes: [role(P('Chappuis', 'Nora'), 'mandataire'), role(P('Mercier', 'Jean'), 'suppleant')] }),
  nouvelleCollecteDe(operation('OLC27'), { id: 'LC27-2', num: 2, valides: 12, controle: 'En cours',
    personnes: [role(P('Bonvin', 'Sarah'), 'mandataire')] }),
  nouvelleCollecteDe(operation('OINF12'), { id: 'INF12', num: 1, valides: 1120, rejets: 31, refus: 12, doublons: 4, controle: 'En cours',
    personnes: [horsCanton('Urs', 'Gerber', 'Bahnhofstrasse 4, 3011 Berne', 'mandataire'),
      horsCanton('Sandrine', 'Aebi', 'Rue du Lac 9, 1007 Lausanne', 'membre'), role(P('Meyer', 'Anne'), 'membre')] }),
  nouvelleCollecteDe(operation('OIN198'), { id: 'IN198', num: 1, nom: 'Comité Logements abordables', valides: 6012, rejets: 140, refus: 61, doublons: 22, ajouts: 5, controle: 'Validé',
    personnes: [role(P('Rochat', 'Nicolas'), 'mandataire'), role(P('Meyer', 'Anne'), 'suppleant')] }),
];
const collectesDe = op => COLLECTES.filter(c => c.op === op);
const totalValides = op => collectesDe(op).reduce((t, c) => t + c.valides, 0);

const LOTS = [
  { id: 'IN203-L001', col: 'IN203', op: 'Marc D.',   feuilles: 40, lignes: 512, valides: 471, statut: 'Fermé',  date: '04.11.2026' },
  { id: 'IN203-L002', col: 'IN203', op: 'Sophie L.', feuilles: 38, lignes: 498, valides: 462, statut: 'Fermé',  date: '05.11.2026' },
  { id: 'IN203-L003', col: 'IN203', op: 'Nadia R.',  feuilles: 41, lignes: 530, valides: 489, statut: 'Fermé',  date: '12.11.2026' },
  { id: 'IN203-L004', col: 'IN203', op: 'Marc D.',   feuilles: 45, lignes: 601, valides: 556, statut: 'Fermé',  date: '19.11.2026' },
  { id: 'IN203-L005', col: 'IN203', op: 'Sophie L.', feuilles: 44, lignes: 588, valides: 541, statut: 'Fermé',  date: '26.11.2026' },
  { id: 'IN203-L006', col: 'IN203', op: 'Marc D.',   feuilles: 39, lignes: 515, valides: 478, statut: 'Ouvert', date: '03.12.2026' },
  { id: 'IN203-L007', col: 'IN203', op: 'Nadia R.',  feuilles: 2,  lignes: 23,  valides: 21,  statut: 'Ouvert', date: '10.12.2026', derniereSaisie: '2026-12-17T10:12' },
  { id: 'REF41-1-L001', col: 'REF41-1', op: 'Nadia R.', feuilles: 35, lignes: 455, valides: 421, statut: 'Ouvert', date: '08.12.2026', derniereSaisie: '2026-12-18T15:40' },
  { id: 'REF41-2-L001', col: 'REF41-2', op: 'Marc D.',  feuilles: 20, lignes: 260, valides: 241, statut: 'Ouvert', date: '11.12.2026' },
  // v4.4 : l'administrateur peut aussi saisir. « op » = la personne assignée au lot.
  { id: 'REFC9-1-L001', col: 'REFC9-1', op: 'Mehdi K.', feuilles: 4, lignes: 47, valides: 44, statut: 'Ouvert', date: '14.12.2026', derniereSaisie: '2026-12-18T11:05' },
  // v4 : lots alimentés par le système (eCollecting, scan IA). Personne n'y saisit : ils se consultent.
  { id: 'IN203-ECOLL', col: 'IN203', op: 'Système', source: 'E-collecting', feuilles: 0, lignes: 214, valides: 209, statut: 'Ouvert', date: '02.11.2026' },
  { id: 'REF41-1-SCAN01', col: 'REF41-1', op: 'Système', source: 'Scan IA', feuilles: 6, lignes: 78, valides: 74, statut: 'Fermé', date: '14.12.2026' },
];
// v4.3 : volume réaliste pour la démo (une cinquantaine de lots ouverts, une centaine de fermés). Données fictives,
// tirées de façon déterministe : la page est la même à chaque chargement.
(function volumeDemo() {
  let graine = 41;
  const hasard = n => { graine = (graine * 1103515245 + 12345) % 2147483648; return (graine >>> 16) % n; };
  const AUTRES = ['Marc D.', 'Sophie L.', 'Julien P.', 'Amélie B.', 'Karim S.', 'Léa T.', 'Olivier M.', 'Chloé V.'];
  const jour = (a, m, j) => `${String(j).padStart(2, '0')}.${String(m).padStart(2, '0')}.${a}`;
  const ajouter = (col, nombre, statut, debut, fin) => {
    for (let i = 0; i < nombre; i++) {
      const num = LOTS.filter(l => l.col === col && !l.source).length + 1;
      const feuilles = statut === 'Ouvert' ? 1 + hasard(30) : 30 + hasard(16);
      const lignes = feuilles * 12 + hasard(feuilles * 2 + 1);
      const valides = Math.round(lignes * (0.9 + hasard(7) / 100));
      const t = debut + hasard(fin - debut + 1);           // jour de l'année 2026
      const d = new Date(2026, 0, t);
      LOTS.push({ id: `${col}-L${String(num).padStart(3, '0')}`, col, op: AUTRES[hasard(AUTRES.length)],
                  feuilles, lignes, valides, statut, date: jour(2026, d.getMonth() + 1, d.getDate()) });
    }
  };
  // Ouverts (par d'autres personnes) : décembre.
  ajouter('IN203', 16, 'Ouvert', 335, 350); ajouter('REF41-1', 11, 'Ouvert', 330, 350);
  ajouter('REF41-2', 7, 'Ouvert', 335, 350); ajouter('REFC9-1', 5, 'Ouvert', 337, 350);
  ajouter('INF12', 6, 'Ouvert', 320, 350);
  // Fermés : depuis le printemps.
  ajouter('IN198', 38, 'Fermé', 70, 190); ajouter('INF12', 30, 'Fermé', 130, 330);
  ajouter('IN203', 26, 'Fermé', 307, 345); ajouter('REF41-1', 12, 'Fermé', 323, 349);
  ajouter('REF41-2', 6, 'Fermé', 323, 349);
})();
// « 12.11.2026 » → « 2026-11-12 », pour trier.
const isoLot = l => l.date.split('.').reverse().join('-');

// v6 : le lot est rattaché à l'objet (l'opération) ; le comité devient facultatif (« collecte fantôme »).
// Numéro : préfixe de l'objet + L + rang, ex. REF41-L008. Les lots alimentés par le système gardent le leur.
const prefixeObjet = op => {
  const c = COLLECTES.find(x => x.op === op);
  return c ? c.id.replace(/-\d+$/, '') : op.code.replace(/\s+/g, '');
};
const objetDuLot = l => l.objet || COLLECTES.find(x => x.id === l.col)?.op;
const lotsDeObjet = op => LOTS.filter(l => objetDuLot(l) === op);
// Mon lot ouvert le plus récemment saisi dans un objet (saisie manuelle).
const monLotObjet = op => lotsDeObjet(op).filter(l => l.statut === 'Ouvert' && l.op === MOI && !l.source)
  .sort((x, y) => (y.derniereSaisie || isoLot(y)).localeCompare(x.derniereSaisie || isoLot(x)))[0] || null;
const nomLotObjet = op => `${prefixeObjet(op)}-L${String(lotsDeObjet(op).filter(l => !l.source).length + 1).padStart(3, '0')}`;
(function lotsParObjet() {
  const TITRES = ['Envoi postal', 'Dépôt au guichet', 'Courrier du comité', 'Stand de récolte', 'Envoi groupé', 'Retour de listes'];
  let k = 0;
  for (const op of OPERATIONS) {
    const lots = lotsDeObjet(op).filter(l => !l.source).sort((x, y) => isoLot(x).localeCompare(isoLot(y)));
    lots.forEach((l, i) => {
      l.objet = op;
      l.id = `${prefixeObjet(op)}-L${String(i + 1).padStart(3, '0')}`;
      l.titre = l.titre || `${TITRES[k++ % TITRES.length]} du ${l.date.slice(0, 5)}`;
    });
    for (const l of lotsDeObjet(op).filter(l => l.source)) { l.objet = op; l.titre = l.titre || `Signatures ${l.source}`; }
  }
})();
// v6.4 : démo plus parlante. L'opératrice a un lot ouvert dans chaque objet actif (comité facultatif).
(function lotsDemoOperatrice() {
  const TITRES = { IN: 'Envoi postal du 15.12', REF: 'Courrier du comité du 15.12', PP: 'Dépôt au guichet du 15.12', LC: 'Listes reçues le 15.12' };
  for (const op of OPERATIONS.filter(o => o.statut === 'Active')) {
    if (lotsDeObjet(op).some(l => l.statut === 'Ouvert' && l.op === 'Nadia R.' && !l.source)) continue;
    const c = collectesDe(op)[0];
    LOTS.push({ id: nomLotObjet(op), col: c?.id || null, objet: op, titre: TITRES[op.type] || 'Envoi du 15.12', op: 'Nadia R.',
                feuilles: 2, lignes: 18, valides: 16, statut: 'Ouvert', date: '15.12.2026', derniereSaisie: '2026-12-15T16:20' });
  }
})();

// Source d'un lot : saisie manuelle par défaut.
const sourceLot = l => l.source || 'Saisie manuelle';
const lotSysteme = l => l.op === 'Système';

// Personnes ayant déjà signé IN 203 : leur ligne sera un doublon.
// La base des personnes : toutes celles rattachées à une collecte, plus celles créées sans rattachement.
const BASE = new Set(COLLECTES.flatMap(c => c.personnes.map(x => x.pid)));
BASE.add(P('Favre', 'Lucie'));

const DEJA_SIGNE = { p2: 'lot IN203-L003', p11: 'lot IN203-L005' };

// ---------------------------------------------------------------- état

const etat = {
  collecte: COLLECTES[0],
  filtreType: 'IN', filtreStatutOp: 'Active',
  filtreRole: '',
  filtreAlerte: null,
  deplies: new Set(),
  operation: null,
  brouillon: null,
  lot: null, feuille: 1, lignes: [], resultats: [], actif: -1, choix: null,
  // v4.3 : rôle simulé, dernier lot travaillé, filtres et pages des listes de lots.
  role: 'operateur', dernierLot: null,
  filtreLots: { autres: '', assigne: '', fermes: '' }, pageLots: { autres: 0, fermes: 0, comite: 0, objet: 0 },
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
// Badge de type : même forme que les pastilles d'état, sans icône. Le libellé porte l'information.
function typeBadge(op) {
  const span = el('span', 'badge-type type-' + op.type, TYPES[op.type]);
  span.title = `${nature(op)} · ${circonscription(op)}`;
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
const RANG_TIROIR = { lots: 0, saisie: 0, collectes: 1, creation: 1, operation: 1, collecte: 1, 'edition-collecte': 1,
                      personnes: -1, personne: -1, 'edition-personne': -1 };

// Pages de saisie : Annuler et Enregistrer (en modification) ramènent à la page consultée juste avant.
const PAGES_EDITION = ['creation', 'edition-collecte', 'edition-personne'];
function memoriserRetour() {
  const actuelle = document.querySelector('.vue.active')?.id.replace('vue-', '');
  if (!actuelle || PAGES_EDITION.includes(actuelle)) return;
  etat.retourPage = { vue: actuelle, operation: etat.operation, collecte: etat.collecte, personne: etat.personne };
}
function revenir() {
  const r = etat.retourPage || { vue: 'collectes' };
  etat.retourPage = null;
  // L'objet consulté a pu être supprimé entre-temps : on remonte alors à la liste.
  const existe = (r.vue !== 'operation' || OPERATIONS.includes(r.operation))
              && (r.vue !== 'collecte' && r.vue !== 'saisie' || COLLECTES.includes(r.collecte));
  if (!existe) { montrer('collectes'); return; }
  Object.assign(etat, { operation: r.operation, collecte: r.collecte, personne: r.personne });
  montrer(r.vue);
}

function montrer(vue) {
  if (vue !== 'saisie') etat.depuisMesLots = false;
  if (PAGES_EDITION.includes(vue)) memoriserRetour();
  for (const s of $$('.vue')) s.classList.toggle('active', s.id === 'vue-' + vue);
  // v5 : dans la partie Opérations, l'entrée sélectionnée suit le type consulté (« Opérations » = tous les types).
  if (vue in RANG_TIROIR) $$('sidp-list [data-vue]').forEach(item => item.toggleAttribute('selected',
    // Saisie : l'entrée d'où l'on vient (tableau de bord, ou le type de l'opération du lot).
    vue === 'saisie' && !etat.depuisMesLots ? item.dataset.vue === 'collectes' && item.dataset.type === (etat.filtreType || '')
    : RANG_TIROIR[vue] === 0 ? item.dataset.vue === 'lots'
    : RANG_TIROIR[vue] === 1 ? item.dataset.vue === 'collectes' && item.dataset.type === (etat.filtreType || '') : false));
  majListe();
  window.scrollTo(0, 0);
  ({ collectes: dessinerCollectes, operation: dessinerOperation, collecte: dessinerCollecte, personnes: dessinerAnnuaire,
     'edition-collecte': preparerEditionCollecte,
     lots: dessinerMesLots, personne: dessinerFiche, 'edition-personne': preparerPagePersonne, creation: nouvelleCollecte, saisie: entrerSaisie })[vue]?.();
  majCompteurMenu();
  majRetour(vue);
}

// Bouton retour des fiches : remonte d'un niveau et dit où il mène.
// Fiche personne : revient à la page d'où on l'a ouverte (comité, opération ou liste).
function cibleRetour(vue) {
  if (vue === 'operation') return { libelle: `Retour ${liste().retour}`, aller: () => montrer('collectes') };
  if (vue === 'collecte') return { libelle: `Retour à ${etat.collecte.op.code}`, aller: () => ouvrirOperation(etat.collecte.op) };
  if (vue === 'saisie') return etat.depuisMesLots
    ? { libelle: 'Retour au tableau de bord', aller: () => montrer('lots') }
    // v6 : retour vers la page d'où l'on vient (onglet Lots de l'objet, ou fiche du comité).
    : etat.saisieDepuis === 'collectes'
      ? { libelle: `Retour ${liste().retour}`, aller: () => montrer('collectes') }
    : etat.saisieDepuis === 'collecte' && !etat.collecte.fantome
      ? { libelle: 'Retour au comité', aller: () => ouvrirCollecte(etat.collecte) }
      : { libelle: `Retour à ${etat.collecte.op.code}`, aller: () => ouvrirOperation(etat.collecte.op, 'lots') };
  if (PAGES_EDITION.includes(vue)) {
    const r = etat.retourPage || { vue: 'collectes' };
    const libelle = r.vue === 'operation' && r.operation ? `Retour à ${r.operation.code}`
      : r.vue === 'collecte' ? 'Retour au comité'
      : r.vue === 'personne' ? 'Retour à la fiche'
      : r.vue === 'personnes' ? 'Retour à la recherche' : `Retour ${liste().retour}`;
    return { libelle, aller: () => revenir() };
  }
  if (vue === 'personnes') return { libelle: 'Retour au tableau de bord', aller: () => montrer('lots') };
  if (vue === 'personne') {
    const r = etat.retourFiche;
    if (r?.vue === 'collecte' && COLLECTES.includes(r.collecte)) return { libelle: 'Retour au comité', aller: () => ouvrirCollecte(r.collecte) };
    if (r?.vue === 'operation' && OPERATIONS.includes(r.operation)) return { libelle: `Retour à ${r.operation.code}`, aller: () => ouvrirOperation(r.operation) };
    if (r?.vue === 'personnes') return { libelle: 'Retour à la recherche', aller: () => montrer('personnes') };
    return { libelle: `Retour ${liste().retour}`, aller: () => montrer('collectes') };
  }
  return null;
}
function majRetour(vue) {
  const c = cibleRetour(vue);
  const b = $(`#vue-${vue} [data-retour]`);
  if (!c || !b) return;
  if (b.tagName === 'SIDP-BUTTON') b.textContent = c.libelle;
  b.title = c.libelle; b.setAttribute('aria-label', c.libelle);
}
function retourParent() {
  const vue = document.querySelector('.vue.active')?.id.replace('vue-', '');
  cibleRetour(vue)?.aller();
}
document.addEventListener('click', e => { if (e.target.closest('[data-retour]')) retourParent(); });

function ouvrirCollecte(c) { etat.collecte = c; etat.operation = c.op; montrer('collecte'); }
function ouvrirOperation(op, onglet) {
  const autre = etat.operation !== op;
  etat.operation = op;
  if (autre) etat.pageLots.objet = 0;
  montrer('operation');
  // « Lots » depuis la liste : onglet Lots, et la page s'ouvre directement sur le tableau.
  if (onglet || autre) $(`#onglets-objet sidp-primary-tab[aria-controls="panneau-o-${onglet || 'lots'}"]`)?.click();
  if (onglet) requestAnimationFrame(() => $('#onglets-objet').scrollIntoView({ block: 'start' }));
}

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

// v4 : urgence visible. Pastille de délai, avec forme (icône) et libellé : la couleur ne porte pas seule l'information.
function delaiPill(op) {
  if (op.statut !== 'Active') return null;
  const j = joursRestants(op);
  if (j < 0) return pill('error', 'error', 'Délai dépassé');
  if (j <= 14) return pill('warning', 'schedule', j === 0 ? 'Dernier jour' : `${j} jour${j > 1 ? 's' : ''} restant${j > 1 ? 's' : ''}`);
  return null;
}
function celluleFin(op) {
  const c = td(courte(op.fin));
  const p = delaiPill(op);
  if (p) { c.classList.add('fin-urgente'); c.append(' ', p); }
  return c;
}
function joursRestants(c) { return Math.round((versDate(c.fin) - versDate(AUJOURDHUI)) / 864e5); }

function aTraiter() {
  const actives = COLLECTES.filter(c => c.statut === 'Active');
  const pluriel = (n, un, plus) => `${n} ${n > 1 ? plus : un}`;
  const lignes = [];
  const icare = aTraiterIcare();
  if (icare.length) lignes.push({ icone: 'person_alert', ton: 'warning',
    n: icare.length, texte: pluriel(icare.length, 'changement ICARE', 'changements ICARE'), detail: icare.map(nomComplet).join(', '),
    action: 'Voir', aller: () => { etat.filtreRole = 'icare'; poserSelect($('#filtre-role'), 'icare'); montrer('personnes'); } });
  // Le filtre garde les opérations concernées et les déplie, pour voir tout de suite la collecte en cause.
  const filtrer = (libelle, liste) => () => {
    const ops = new Set(liste.map(x => x.op || x));
    etat.filtreAlerte = { libelle, ops };
    etat.filtreType = '';
    for (const o of ops) etat.deplies.add(o.id);
    montrer('collectes');
  };
  const sans = actives.filter(c => !c.personnes.some(x => x.role === 'mandataire'));
  if (sans.length) lignes.push({ icone: 'person_off', ton: 'error',
    n: sans.length, texte: pluriel(sans.length, 'collecte sans mandataire', 'collectes sans mandataire'), detail: sans.map(c => c.code).join(', '),
    action: 'Voir', aller: filtrer('Sans mandataire', sans) });
  const incompletes = actives.filter(c => c.personnes.length < reglePersonnes(c.type, c.portee).min);
  if (incompletes.length) lignes.push({ icone: 'group', ton: 'warning',
    n: incompletes.length, texte: pluriel(incompletes.length, 'comité incomplet', 'comités incomplets'),
    detail: incompletes.map(c => `${c.code} (${c.personnes.length}/${reglePersonnes(c.type, c.portee).cible})`).join(', '),
    action: 'Voir', aller: filtrer('Comité incomplet', incompletes) });
  const proches = OPERATIONS.filter(o => o.statut === 'Active').filter(o => { const j = joursRestants(o); return j >= 0 && j <= 14; });
  if (proches.length) lignes.push({ icone: 'hourglass_bottom', ton: 'info',
    n: proches.length, texte: pluriel(proches.length, 'fin de récolte dans 14 jours', 'fins de récolte dans 14 jours'),
    detail: proches.map(c => `${c.code} (${courte(c.fin)})`).join(', '),
    action: 'Voir', aller: filtrer('Fin dans 14 jours', proches) });
  return lignes;
}

function dessinerATraiter() {
  // Encart retiré de l'accueil le 16.12 : la fonction reste pour un usage ailleurs.
  if (!$('#a-traiter')) return;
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

// v5 : titre, fil d'Ariane et bouton de création suivent le type consulté ; nombres d'opérations actives dans le menu.
function majListe() {
  const l = liste();
  $('#titre-liste').textContent = l.titre;
  // v6 : l'icône du titre reprend celle du type dans le menu.
  const ic = $('#titre-liste')?.previousElementSibling;
  if (ic?.tagName === 'SIDP-ICON') ic.textContent = { IN: 'campaign', REF: 'gavel', PP: 'forum', LC: 'groups' }[etat.filtreType] || 'how_to_vote';
  $$('[data-ariane-liste]').forEach(b => { b.textContent = l.ariane; });
  $('#btn-creer').textContent = l.nouveau;
  for (const c of $$('[data-compte]')) {
    const t = c.dataset.compte;
    const n = OPERATIONS.filter(o => o.statut === 'Active' && (!t || o.type === t)).length;
    c.textContent = String(n);
    c.classList.toggle('zero', n === 0);
    c.closest('sidp-list-item').title = `${n} opération${n > 1 ? 's' : ''} active${n > 1 ? 's' : ''}`;
  }
  $('#tableau-collectes').classList.toggle('type-fixe', !!etat.filtreType);
}

// Puces de statut : nombre d'opérations du type consulté pour chaque statut ; la puce active suit le filtre.
function majPucesStatut() {
  const duType = OPERATIONS.filter(o => !etat.filtreType || o.type === etat.filtreType);
  for (const ch of $$('#filtres-statut-op sidp-chip')) {
    const st = ch.dataset.statut;
    const n = duType.filter(o => !st || o.statut === st).length;
    ch.setAttribute('label', `${{ Active: 'Actives', 'Clôturée': 'Clôturées', '': 'Toutes' }[st]} ${n}`);
    ch.selected = st === etat.filtreStatutOp;
  }
}

// v5.2 : mon lot ouvert dans un comité (saisie manuelle), pour le raccourci « Reprendre ma saisie ».
const monLotOuvert = c => LOTS.find(l => l.col === c.id && l.statut === 'Ouvert' && l.op === MOI && !lotSysteme(l));
// v6.7 : saisie en un clic depuis la ligne d'un comité : mon lot ouvert dans ce comité, sinon un lot créé d'office.
function boutonSaisieComite(c) {
  const l = monLotOuvert(c);
  const actif = c.statut === 'Active' && c.op.statut === 'Active';
  const b = boutonIcone('edit_note',
    !actif ? `${c.code} : plus de saisie` : l ? `Reprendre la saisie · ${l.id}${l.titre ? ' · ' + l.titre : ''}`
      : `Saisir pour ${nomComite(c)} (un lot est créé à votre nom)`,
    () => { if (!actif) return; etat.depuisMesLots = false; ouvrirLot(l || creerLotDirect(c.op, c)); });
  if (!actif) b.setAttribute('disabled', '');
  return b;
}

function boutonReprendre(c) {
  const l = monLotOuvert(c);
  if (!l) return null;
  const b = boutonIcone('edit_note', `Reprendre ma saisie · ${l.id}`, () => {
    etat.depuisMesLots = false; etat.filtreType = etat.filtreType || ''; ouvrirLot(l);
  });
  b.classList.add('reprendre-raccourci');
  return b;
}

function majCompteurMenu() {
  // Plus d'entrée Personnes dans le tiroir : le compteur passe sur la loupe de l'en-tête.
  const n = aTraiterIcare().length;
  const b = $('#btn-recherche-personnes');
  if (b) b.title = n ? `Rechercher une personne · ${n} changement${n > 1 ? 's' : ''} ICARE à traiter` : 'Rechercher une personne dans les comités';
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
  // Une dizaine d'opérations au plus : pas de champ de recherche, le type et « Actives » suffisent.
  const q = '';
  const statutOp = etat.filtreStatutOp;
  majPucesStatut();
  const tb = $('#tableau-collectes tbody');
  tb.textContent = '';
  let n = 0;
  for (const op of OPERATIONS) {
    if (statutOp && op.statut !== statutOp) continue;
    if (fa && !fa.ops.has(op)) continue;
    if (etat.filtreType && op.type !== etat.filtreType) continue;
    const cols = collectesDe(op);
    // Recherche : sur l'opération, ou sur un membre d'un de ses comités (la collecte trouvée se déplie).
    const viaPersonne = new Map();
    if (q) {
      for (const c of cols) {
        const x = c.personnes.find(y => { const p = personne(y);
          return sansAccent(p.nom).startsWith(q) || sansAccent(p.prenom).startsWith(q) || sansAccent(nomComplet(p)).startsWith(q); });
        if (x) viaPersonne.set(c, x);
      }
      if (!sansAccent(op.code + ' ' + op.intitule).includes(q) && !viaPersonne.size) continue;
    }
    n++;
    const ouvert = etat.deplies.has(op.id) || viaPersonne.size > 0;
    const tr = el('tr', 'ligne-operation');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => ouvrirOperation(op));

    const chev = td('', 'col-chevron');
    const b = boutonIcone(ouvert ? 'expand_less' : 'expand_more', ouvert ? 'Replier les collectes' : 'Déplier les collectes', () => {
      if (etat.deplies.has(op.id)) etat.deplies.delete(op.id); else etat.deplies.add(op.id);
      dessinerCollectes();
    });
    b.setAttribute('aria-expanded', ouvert);
    chev.appendChild(b);
    const num = el('strong', 'code', op.code);
    num.title = `${nature(op)} · ${circonscription(op)}`;
    const intit = td(op.intitule, 'texte intitule-ligne');
    intit.title = op.intitule;
    const nb = el('span', 'nb-collectes');
    nb.append(el('sidp-icon', '', unique(op.type) ? 'person' : 'groups'),
              unique(op.type) ? '1 comité' : `${cols.length} comité${cols.length > 1 ? 's' : ''}`);
    tr.append(chev, td(num), td(typeBadge(op)), intit, celluleFin(op), td(nb), td(statutPill(op.statut)));
    const a = td('', 'cellule-actions');
    // Voir et supprimer depuis la liste ; la modification se fait depuis la fiche.
    // v6 : accès direct aux lots de l'objet (un clic de moins), puis la fiche.
    // v6.4 : l'œil laisse la place à « Reprendre la saisie » (la ligne ouvre toujours la fiche).
    // Actif si j'ai un lot ouvert dans cet objet : il reprend le plus récemment saisi.
    // Moins restrictif : sans lot ouvert à mon nom, la même icône démarre un nouveau lot sur cet objet.
    // Grisée seulement pour un objet clôturé (plus de récolte).
    const monLot = monLotObjet(op);
    const actif = op.statut === 'Active';
    const rep = boutonIcone('edit_note',
      !actif ? `${op.code} clôturé : plus de saisie`
      : monLot ? `Reprendre la saisie · ${monLot.id}${monLot.titre ? ' · ' + monLot.titre : ''}`
      : `Saisir dans ${op.code} (un lot est créé à votre nom)`,
      () => {
        if (!actif) return;
        etat.depuisMesLots = false;
        // Un clic, et on est sur l'écran des signatures : sans lot ouvert à mon nom, il est créé d'office.
        ouvrirLot(monLot || creerLotDirect(op));
      });
    if (!actif) rep.setAttribute('disabled', '');
    a.append(boutonIcone('inventory_2', `Lots de ${op.code}`, () => ouvrirOperation(op, 'lots')), rep,
             boutonIcone('delete', `Supprimer ${op.code}`, () => supprimerCollecte(op)));
    tr.appendChild(a);
    tb.appendChild(tr);

    if (!ouvert) continue;
    // Sous-lignes : une par collecte, avec son comité, son contrôle et ses signatures.
    for (const c of cols) {
      const st = el('tr', 'sous-ligne');
      st.setAttribute('selectable', '');
      st.addEventListener('click', () => ouvrirCollecte(c));
      const m = mandataire(c);
      const qui = el('span', 'mandataire-ligne');
      // Le nom du comité ; le mandataire n'est ajouté que si le nom ne le contient pas déjà.
      qui.append(el('sidp-icon', 'icone-arbre', 'subdirectory_arrow_right'), nomComite(c),
                 ...(c.nom && m ? [el('span', 'sous', ` · ${nomComplet(m)}, mandataire`)] : []));
      if (m && collectesTouchees(m).includes(c)) {
        const w = el('sidp-icon', 'signal-icone warning', 'warning'); w.title = `Changement ICARE : ${m.icare}`; qui.appendChild(w);
      }
      const x = viaPersonne.get(c);
      if (x) qui.appendChild(el('span', 'correspond', `${nomComplet(personne(x))} · ${ROLES[x.role].toLowerCase()}`));
      // Même troncature que l'intitulé : le nom complet reste lisible au survol.
      const cellQui = td(qui, 'texte intitule-ligne');
      cellQui.title = qui.textContent.replace(/subdirectory_arrow_right|warning/g, '').trim();
      const sig = el('span', 'sous-signatures', `${mille(c.valides)} valides`);
      const act = td('', 'cellule-actions');
      // v6.7 : plus d'œil ; même règle que la ligne de l'objet (saisie en un clic), alignée sous son icône.
      act.append(el('span', 'espace-icone'), boutonSaisieComite(c));
      // Initiative : la collecte unique ne se supprime qu'avec son opération.
      act.appendChild(unique(op.type) ? el('span', 'espace-icone')
        : boutonIcone('delete', `Supprimer ${c.code}`, () => supprimerCollecteSeule(c, 'liste')));
      st.append(td(''), td(el('span', 'code-collecte', `n° ${c.num}`)), td(''), cellQui,
                td(''), td(sig), td(controlePill(c.controle)), act);
      tb.appendChild(st);
    }
  }
  $('#resume-collectes').textContent = n + (n > 1 ? ' opérations' : ' opération');
  $('#collectes-vide').classList.toggle('masquee', n > 0);
}

// ---------------------------------------------------------------- nouvelle collecte

// Même formulaire pour créer et modifier (CRUD) : etat.edition porte la collecte modifiée.
// Formulaire de l'opération, pour créer et modifier (CRUD) : etat.edition porte l'opération modifiée.
// Pour une initiative, la collecte unique et son comité se saisissent dans le même formulaire.
function nouvelleCollecte() {
  const op = etat.edition;
  const c = op && unique(op.type) ? collectesDe(op)[0] : null;
  etat.brouillon = { personnes: c ? c.personnes.map(x => ({ ...x })) : [], intituleManuel: !!op,
                     pdf: op?.pj || '', pdfTaille: op?.pjTaille || 0,
                     objets: op?.objets ? op.objets.map(o => ({ ...o })) : [],
                     // Fin de récolte et seuil : calculés, sauf si l'opérateur les a changés.
                     finManuelle: !!op && op.fin !== finDeRecolte(op.type, op.portee, op.publication),
                     seuilManuel: !!op && op.seuil !== seuil(op.type, op.portee, op.commune) };
  // v5 : créée depuis la liste d'un type, l'opération a déjà son type : le choix disparaît.
  poserRadio('type', op?.type || etat.filtreType || 'IN');
  $('#groupe-type').hidden = !op && !!etat.filtreType;
  poserRadio('portee', op?.portee || 'CAN');
  if (op?.commune) poserSelect($('#f-commune'), op.commune);
  for (const id of ['#f-titre', '#f-numero', '#f-objet', '#f-intitule', '#f-lien-web', '#f-texte', '#f-election', '#f-objet-libelle']) {
    $(id).value = ''; $(id).error = '';
  }
  if (op) {
    if (op.type === 'IN') $('#f-titre').value = op.intitule;
    if (op.type === 'REF') $('#f-intitule').value = op.intitule;
    if (op.type === 'LC') $('#f-election').value = op.intitule.replace(/^Listes de candidats - /, '');
    $('#f-lien-web').value = op.lienWeb || ''; $('#f-texte').value = op.texte || '';
  }
  // sidp-date-picker garde son texte affiché quand on vide value : on repart d'un champ neuf.
  $('#f-publication').value = op?.publication ? courte(op.publication) : ''; $('#f-publication').error = '';
  for (const id of ['#f-adoption', '#f-votation']) {
    const ancien = $(id), neuf = ancien.cloneNode(false);
    neuf.removeAttribute('value'); neuf.removeAttribute('error');
    if (op?.votation && id === '#f-votation') neuf.setAttribute('value', op.votation);
    ancien.replaceWith(neuf);
    brancherDate(neuf);
  }
  $('#f-fin').value = op?.fin ? courte(op.fin) : ''; $('#f-fin').error = '';
  $('#f-seuil').value = op ? mille(op.seuil) : ''; $('#f-seuil').error = '';
  montrerTexte(!!op?.texte);
  majPieceJointe();
  $('#btn-supprimer-collecte').classList.toggle('masquee', !op);
  const titre = op ? `Modifier ${op.code}` : liste().nouveau;
  texteFil($('#fil-creation'), titre);
  $('#titre-creation').textContent = titre;
  $('#icone-creation').textContent = op ? 'edit' : 'add_circle';
  $('#btn-enregistrer').textContent = op ? 'Enregistrer' : 'Créer l\'opération';
  // Type et portée fixent la numérotation : on ne les change plus une fois l'opération créée.
  for (const r of [...radios('type'), ...radios('portee')]) r.disabled = !!op;
  requestAnimationFrame(majFormulaire);
}

function majPieceJointe() {
  const { pdf, pdfTaille } = etat.brouillon;
  $('#depot-fichier').classList.toggle('masquee', !pdf);
  $('#depot-bouton').classList.toggle('masquee', !!pdf);
  $('#depot-nom').textContent = pdf;
  $('#depot-taille').textContent = pdfTaille ? `${Math.max(1, Math.round(pdfTaille / 1024))} Ko` : '';
}

// Le bloc des membres est unique : on le place dans la page qui en a besoin.
function placerMembres(emplacement) {
  const bloc = $('#bloc-membres');
  if (bloc.parentElement !== emplacement) emplacement.appendChild(bloc);
}

function dessinerObjetsForm() {
  const tb = $('#tableau-objets tbody');
  tb.textContent = '';
  for (const o of etat.brouillon.objets) {
    const tr = el('tr');
    const a = td('', 'cellule-actions');
    a.appendChild(boutonIcone('delete', 'Retirer l\'objet', () => {
      etat.brouillon.objets.splice(etat.brouillon.objets.indexOf(o), 1); dessinerObjetsForm();
    }));
    tr.append(td(o.libelle, 'texte'), td(PORTEES[o.portee]), a);
    tb.appendChild(tr);
  }
  if (!etat.brouillon.objets.length) {
    const tr = el('tr'); const cell = td('Aucun objet.', 'sous'); cell.colSpan = 3; tr.appendChild(cell); tb.appendChild(tr);
  }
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

function supprimerCollecte(op = etat.edition) {
  const cols = collectesDe(op);
  const valides = totalValides(op);
  confirmer({
    titre: `Supprimer ${op.code} ?`,
    texte: `${op.intitule}. ${cols.length} collecte${cols.length > 1 ? 's' : ''} supprimée${cols.length > 1 ? 's' : ''}`
      + (valides ? `, avec ${mille(valides)} signatures validées et tous les lots.` : '.'),
    action: () => {
      OPERATIONS.splice(OPERATIONS.indexOf(op), 1);
      for (const c of cols) COLLECTES.splice(COLLECTES.indexOf(c), 1);
      LOTS.splice(0, LOTS.length, ...LOTS.filter(l => !cols.some(c => c.id === l.col)));
      etat.edition = null;
      montrer('collectes');
      annoncer(`${op.code} supprimée.`);
    },
  });
}

function modifierCollecte(c) {
  etat.edition = c;
  montrer('creation');
}

const typeForm = () => valeurRadio('type') || 'IN';
const porteeForm = () => valeurRadio('portee') || 'CAN';
const communeForm = () => $('#f-commune').value || 'Genève';

function majFormulaire() {
  const type = typeForm(), portee = porteeForm(), commune = communeForm();
  Object.assign(etat.brouillon, { type, portee });
  for (const b of $$('#formulaire [data-pour]')) b.hidden = b.dataset.pour !== type;
  for (const b of $$('#formulaire [data-pour-non]')) b.hidden = b.dataset.pourNon === type;
  $('#aide-type').textContent = unique(type) ? 'Un seul comité, ajouté après la création' : 'Un ou plusieurs comités, ajoutés après la création';
  $('#texte-suite').textContent = unique(type)
    ? 'Le comité d\'initiative s\'ajoute ensuite depuis la fiche de l\'opération.'
    : 'Les comités, un par collecte, s\'ajoutent ensuite depuis la fiche de l\'opération.';
  // Sous-titre vivant : il résume ce qu'on est en train de créer (même place que l'intitulé sur les fiches).
  const resume = `${nature({ type, portee })} · ${circonscription({ portee, commune })}`;
  $('#sous-titre-creation').textContent = etat.edition ? `${etat.edition.code} · ${resume}` : resume;

  // Une seule circonscription possible hors communal : on l'affiche sans la demander.
  $('#f-commune').classList.toggle('masquee', portee !== 'COM');
  const fixe = $('#circonscription-fixe');
  fixe.parentElement.classList.toggle('masquee', portee === 'COM');
  fixe.textContent = portee === 'FED' ? 'Confédération' : 'Canton de Genève';

  majCalculs(type, portee, commune);

  if (type === 'REF' && !etat.brouillon.intituleManuel) $('#f-intitule').value = intituleRef();
  if (type === 'PP') dessinerObjetsForm();
  dessinerPersonnesForm();
}

const REGLE_FIN = (type, portee) => type === 'REF' ? { n: 40, u: 'jours' }
  : type === 'IN' ? { n: portee === 'FED' ? 18 : 4, u: 'mois' } : { n: 21, u: 'jours' };

// Fin de récolte et signatures requises : valeur calculée par défaut, modifiable, avec le calcul affiché.
function majCalculs(type, portee, commune) {
  const b = etat.brouillon; if (!b) return;
  const pub = depuisCourte($('#f-publication').value);
  const fin = finDeRecolte(type, portee, pub), req = seuil(type, portee, commune);
  b.auto = { fin, seuil: req };
  const r = REGLE_FIN(type, portee);
  if (!b.finManuelle) $('#f-fin').value = courte(fin);
  const calculFin = pub ? `publication du ${courte(pub)} + ${r.n} ${r.u} = ${courte(fin)}` : `date de publication + ${r.n} ${r.u}`;
  $('#f-fin-calcul').textContent = (b.finManuelle ? 'Modifiée. Calcul : ' : 'Calcul : ') + calculFin;
  $('#f-fin-retablir').classList.toggle('masquee', !b.finManuelle || !fin);

  const parComite = !(unique(type) || type === 'REF');
  // v6 (atelier) : obligatoire en cantonal et communal, facultatif en fédéral (décompte de la Chancellerie fédérale).
  const fed = portee === 'FED';
  $('#f-seuil').setAttribute('label', (parComite ? 'Signatures requises par comité' : 'Signatures requises') + (fed ? ' (facultatif)' : ''));
  $('#f-seuil').toggleAttribute('required', !fed);
  if (!b.seuilManuel) $('#f-seuil').value = mille(req);
  if (fed) $('#f-seuil').error = '';
  const source = portee === 'FED' ? 'décompte de la Chancellerie fédérale' : 'valeur fictive, en attendant ICARE';
  const calculSeuil = `${nature({ type, portee }).toLowerCase()}${portee === 'COM' && commune ? ' à ' + commune : ''} = ${mille(req)}${parComite ? ' par comité' : ''} (${source})`;
  $('#f-seuil-calcul').textContent = (b.seuilManuel ? 'Modifié. Calcul : ' : 'Calcul : ') + calculSeuil;
  $('#f-seuil-retablir').classList.toggle('masquee', !b.seuilManuel);
  $('#f-fin-regle').textContent = `publication + ${r.n} ${r.u}`;
  $('#f-seuil-source').textContent = source;
}

function finModifiee() {
  const b = etat.brouillon, v = depuisCourte($('#f-fin').value);
  if (!v) return; // saisie en cours : on attend une date complète
  $('#f-fin').error = '';
  b.finManuelle = v !== b.auto?.fin;
  majFormulaire();
}
function seuilModifie() {
  const b = etat.brouillon;
  const n = parseInt(($('#f-seuil').value || '').replace(/\D/g, ''), 10);
  // v6 : un champ vidé reste vide (facultatif en fédéral ; signalé à l'enregistrement sinon).
  b.seuilManuel = Number.isNaN(n) || n !== b.auto?.seuil;
  majFormulaire();
}

function brancherDate(e) {
  e.addEventListener('input', majFormulaire);
  e.addEventListener('change', majFormulaire);
  // sidp-date-picker n'émet aucun événement quand on confirme une date dans le calendrier :
  // on relit le formulaire après chaque clic dans le composant (bouton Confirmer compris).
  e.addEventListener('click', () => setTimeout(majFormulaire));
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
  if (type === 'PP' || type === 'LC') return { cible: 'jusqu\'à 9', min: 1, max: 9,
    aide: 'Un mandataire, un suppléant et des membres.' };
  if (type === 'REF') return { cible: 'jusqu\'à 9', min: 1, max: 9,
    aide: 'Jusqu\'à 9 personnes, recherchées dans ICARE. La liste est propre à ce comité.' };
  if (portee === 'FED') return { cible: '7 à 27 requises', min: 7, max: 27,
    aide: 'Comité d\'initiative fédéral : 7 à 27 personnes, droits non contrôlés. Les personnes hors canton se saisissent à la main.' };
  if (portee === 'CAN') return { cible: '9 requises', min: 9, max: 9,
    aide: 'Comité d\'initiative : 9 électeurs, recherchés dans ICARE. Un mandataire et un suppléant parmi eux.' };
  return { cible: '5 requises', min: 5, max: 5,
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
  const regle = reglePersonnes(b.type, b.portee);
  const n = b.personnes.length;
  const cpt = $('#compteur-personnes');
  const complet = n >= regle.min && n <= regle.max;
  cpt.textContent = '';
  cpt.append(el('sidp-icon', '', complet ? 'check_circle' : 'pending'), `${n} personne${n > 1 ? 's' : ''} · ${regle.cible}`);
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
  if ($('#vue-edition-collecte').classList.contains('active')) majAideNom();
}

// Rôle choisi à l'ajout ; sinon, les deux premières personnes deviennent mandataire puis suppléant.
function roleAuto(liste) {
  return !liste.some(x => x.role === 'mandataire') ? 'mandataire'
       : !liste.some(x => x.role === 'suppleant') ? 'suppleant' : 'membre';
}
function ajouterPersonne(pid, r = '') {
  const liste = etat.brouillon.personnes;
  const entree = { pid, role: 'membre' };
  liste.push(entree);
  const voulu = r || roleAuto(liste.slice(0, -1));
  if (voulu !== 'membre') changerRole(liste, entree, voulu);
  dessinerPersonnesForm();
}

function enregistrerCollecte() {
  const type = typeForm(), portee = porteeForm(), commune = portee === 'COM' ? communeForm() : '';
  const b = etat.brouillon;
  let ok = true;
  const exiger = (id, msg) => { if (!($(id).value || '').trim()) { $(id).error = msg; ok = false; } else $(id).error = ''; };
  // L'erreur s'affiche sur le champ à compléter, pas sur l'intitulé composé.
  if (type === 'IN') exiger('#f-titre', 'Saisissez le titre');
  if (type === 'REF' && !etat.edition) {
    exiger('#f-numero', 'Saisissez le numéro'); exiger('#f-adoption', 'Indiquez la date d\'adoption'); exiger('#f-objet', 'Saisissez l\'objet');
  }
  if (type === 'REF') exiger('#f-intitule', 'Saisissez l\'intitulé');
  if (type === 'PP') { exiger('#f-votation', 'Indiquez la date de votation'); if (!b.objets.length) { annoncer('Ajoutez au moins un objet.'); ok = false; } }
  if (type === 'LC') exiger('#f-election', 'Indiquez l\'élection');
  exiger('#f-publication', 'Indiquez la date de publication');
  if (($('#f-publication').value || '').trim() && !depuisCourte($('#f-publication').value)) { $('#f-publication').error = 'Date invalide (jj.mm.aaaa)'; ok = false; }
  if (($('#f-fin').value || '').trim() && !depuisCourte($('#f-fin').value)) { $('#f-fin').error = 'Date invalide (jj.mm.aaaa)'; ok = false; }
  if (!ok) return;

  const pub = depuisCourte($('#f-publication').value);
  const titre = ($('#f-titre').value || '').trim();
  const intitule = type === 'IN' ? (/^«/.test(titre) ? titre : `« ${titre} »`)
    : type === 'REF' ? $('#f-intitule').value.trim()
    : type === 'PP' ? `Prises de position pour la votation du ${longue($('#f-votation').value)}`
    : `Listes de candidats - ${$('#f-election').value.trim()}`;
  const seuilSaisi = parseInt(($('#f-seuil').value || '').replace(/\D/g, ''), 10);
  // v6 : vide autorisé seulement en fédéral.
  if (Number.isNaN(seuilSaisi) && portee !== 'FED') {
    $('#f-seuil').error = 'Obligatoire en portée cantonale et communale';
    $('#f-seuil').focus();
    return;
  }
  $('#f-seuil').error = '';
  const champs = { commune, intitule, publication: pub, fin: depuisCourte($('#f-fin').value) || finDeRecolte(type, portee, pub),
    seuil: Number.isNaN(seuilSaisi) ? null : seuilSaisi,
    lienWeb: $('#f-lien-web').value || '', pj: b.pdf, pjTaille: b.pdfTaille, texte: $('#f-texte').value || '' };
  if (type === 'PP') Object.assign(champs, { votation: $('#f-votation').value, objets: b.objets });

  if (etat.edition) {
    const op = etat.edition;
    Object.assign(op, champs);
    etat.edition = null;
    revenir();
    annoncer(`${op.code} enregistrée.`);
    return;
  }

  const prefixe = { IN: 'IN', REF: 'REF', PP: 'PP', LC: 'LC' }[type] + (portee === 'FED' && type !== 'PP' ? ' FED' : portee === 'COM' && type !== 'PP' ? ' COM' : '');
  const num = type === 'PP' ? champs.votation.slice(0, 7) : String((type === 'IN' ? 204 : 42) + OPERATIONS.length);
  const op = { id: 'O' + prefixe.replace(/ /g, '') + num, code: `${prefixe} ${num}`, type, portee, statut: 'Active',
               ...champs };
  OPERATIONS.unshift(op);
  // Même suite pour tous les types : la fiche de l'opération propose d'ajouter le premier comité.
  ouvrirOperation(op);
  annoncer(`${op.code} créée. Ajoutez maintenant ${unique(type) ? 'le comité d\'initiative' : 'le premier comité'}.`);
  (document.body.classList.contains('actions-sections') ? $('#btn-ajouter-collecte') : $('#btn-premier-comite')).focus();
}

// ---------------------------------------------------------------- page collecte

// Aide du champ Nom : montre le nom automatique tant que le champ est vide.
function majAideNom() {
  const b = etat.brouillon;
  const m = b?.personnes?.find(x => x.role === 'mandataire');
  const auto = m ? `Comité ${personne(m)?.nom || ''}`.trim() : 'Comité + nom du mandataire';
  $('#ec-nom-aide').textContent = ($('#ec-nom').value || '').trim()
    ? 'Nom saisi : il remplace le nom automatique.'
    : `Sans nom, il s'appellera « ${auto} », d'après le mandataire.`;
}

function ajouterCollecte(op) { etat.ec = { op, c: null }; montrer('edition-collecte'); }
function modifierComite(c) { etat.ec = { op: c.op, c }; montrer('edition-collecte'); }

function preparerEditionCollecte() {
  const { op, c } = etat.ec;
  etat.brouillon = { personnes: c ? c.personnes.map(x => ({ ...x })) : [], type: op.type, portee: op.portee,
                     objetsCoches: new Set(c ? c.objets : op.objets?.map(o => o.id) || []) };
  for (const e of $$('#vue-edition-collecte .fil-operation')) texteFil(e, op.code);
  // Titre construit comme sur la fiche collecte ; l'intitulé de l'opération en sous-titre.
  const titre = c ? `Modifier · ${nomComite(c)}` : 'Nouveau comité';
  $('#ec-nom').value = c?.nom || '';
  majAideNom();
  $('#ec-sous-titre').textContent = `${op.code} · ${op.intitule}`;
  $('#ec-sous-titre').title = op.intitule;
  texteFil($('#fil-edition-collecte'), c ? 'Modifier le comité' : 'Nouveau comité');
  $('#titre-edition-collecte').textContent = titre;
  $('#icone-edition-collecte').textContent = c ? 'edit' : 'group_add';
  $('#ec-enregistrer').textContent = c ? 'Enregistrer' : 'Créer le comité';
  $('#ec-supprimer').classList.toggle('masquee', !c || unique(op.type));
  // Reprendre un comité existant : seulement à la création.
  $('#ec-bloc-origine').classList.add('masquee');   // v6 : toujours un nouveau comité
  poserRadio('origine-comite', 'nouveau');
  $('#ec-source').classList.add('masquee'); $('#ec-source-aide').classList.add('masquee');
  const sources = COLLECTES.filter(x => x.personnes.length && x.op !== op || (x.op === op && x !== c && x.personnes.length));
  remplirSelect($('#ec-source'), sources.map((x, i) => ({ value: x.id,
    label: `${x.op.code} · ${nomComite(x)} · ${x.personnes.length} pers.`, selected: i === 0 })));
  // Objets : prise de position seulement (hypothèse H1).
  $('#ec-bloc-objets').classList.toggle('masquee', op.type !== 'PP');
  const box = $('#ec-objets'); box.textContent = '';
  for (const o of op.objets || []) {
    const cb = el('sidp-checkbox');
    cb.setAttribute('label', `${o.libelle} (${PORTEES[o.portee].toLowerCase()})`);
    if (etat.brouillon.objetsCoches.has(o.id)) cb.setAttribute('checked', '');
    cb.addEventListener('change', () => { if (cb.checked) etat.brouillon.objetsCoches.add(o.id); else etat.brouillon.objetsCoches.delete(o.id); });
    box.appendChild(cb);
  }
  placerMembres($('#emplacement-membres-collecte'));
  dessinerPersonnesForm();
}

function reprendreComite() {
  const src = COLLECTES.find(x => x.id === $('#ec-source').value);
  if (!src) return;
  etat.brouillon.personnes = src.personnes.map(x => ({ ...x }));
  dessinerPersonnesForm();
  annoncer(`${src.personnes.length} personnes reprises de ${src.code}. Vérifiez les rôles.`);
}

function enregistrerCollecteComite() {
  const { op, c } = etat.ec;
  const b = etat.brouillon;
  if (op.type === 'PP' && !b.objetsCoches.size) { annoncer('Cochez au moins un objet.'); return; }
  if (!b.personnes.some(x => x.role === 'mandataire')) { annoncer('Désignez un mandataire.'); return; }
  for (const x of b.personnes) BASE.add(x.pid);
  const objets = [...b.objetsCoches];
  if (c) {
    Object.assign(c, { personnes: b.personnes, objets, nom: ($('#ec-nom').value || '').trim() });
    revenir();
    annoncer(`${nomComite(c)} enregistré.`);
    return;
  }
  const num = Math.max(0, ...collectesDe(op).map(x => x.num)) + 1;
  const n = nouvelleCollecteDe(op, { id: unique(op.type) ? op.id.slice(1) : `${op.id.slice(1)}-${num}`, num, personnes: b.personnes, objets,
                                     nom: ($('#ec-nom').value || '').trim() });
  COLLECTES.push(n);
  ouvrirOperation(op);
  annoncer(`${nomComite(n)} ajouté, contrôle en attente.`);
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
// L'avis porte sur l'opération : on passe par sa première collecte pour le comité.
const ouvrirAvisOperation = op => ouvrirAvis(collectesDe(op)[0] || collecte({ op, personnes: [], objets: [] }));


// ---------------------------------------------------------------- fiche opération

// Signatures : un référendum à plusieurs comités additionne les signatures valables (RDPE, art. 3C).
// Une prise de position ou une liste de candidats compte par comité.
// Grille d'informations de la carte de synthèse : libellé au-dessus, valeur (texte ou élément) en dessous.
function remplirInfos(dl, infos) {
  dl.textContent = '';
  for (const [t, v] of infos) {
    const d = el('div', 'info');
    const dd = el('dd');
    if (typeof v === 'string') { dd.textContent = v; dd.title = v; } else dd.appendChild(v);
    d.append(el('dt', '', t), dd);
    dl.appendChild(d);
  }
}

function dessinerOperation() {
  const op = etat.operation;
  const cols = collectesDe(op);
  for (const e of $$('.fil-operation')) texteFil(e, op.code);
  $('#o-titre').textContent = op.type === 'IN' ? `${op.code} ${op.intitule}` : op.code;
  // En-tête : l'identité (titre, statut). Les faits (type, circonscription, dates) sont dans la carte de synthèse.
  const st = $('#o-statut'); st.textContent = ''; st.appendChild(statutPill(op.statut));
  const sous = $('#o-sous-titre');
  sous.textContent = op.type === 'IN' ? '' : op.intitule;
  sous.title = sous.textContent;
  sous.classList.toggle('masquee', op.type === 'IN');

  // Action principale : ajouter un comité. Une initiative n'en a qu'un : une fois créé, on va voir sa collecte.
  const bp = $('#btn-ajouter-collecte');
  const complet = unique(op.type) && collectesDe(op).length > 0;
  bp.textContent = complet ? 'Voir la collecte' : 'Ajouter un comité';
  bp.setAttribute('icon', complet ? 'visibility' : 'add');
  bp.toggleAttribute('disabled', op.statut !== 'Active' && !complet);
  $('#btn-premier-comite').textContent = unique(op.type) ? 'Ajouter le comité d\'initiative' : 'Ajouter le premier comité';
  $('#o-collectes-vide > span').textContent = unique(op.type)
    ? 'Une initiative a un seul comité, avec sa collecte.'
    : 'Chaque comité qui se déclare a sa propre collecte. Ajoutez-les au fur et à mesure.';
  $('#btn-fao-operation').classList.toggle('masquee', op.type === 'PP' || op.type === 'LC');

  // Total
  const tot = $('#o-total');
  tot.textContent = '';
  const parComite = op.type === 'PP' || op.type === 'LC';
  if (parComite) {
    const ok = cols.filter(c => c.valides >= op.seuil).length;
    tot.append(el('span', 'kpi-label', 'Comités ayant atteint le seuil'),
               el('span', 'kpi-valeur', `${ok} / ${cols.length}`),
               el('span', 'kpi-detail', `${mille(op.seuil)} signatures valides requises par comité`));
  } else {
    const t = totalValides(op);
    const pr = el('sidp-linear-progress'); pr.setAttribute('value', op.seuil ? Math.min(1, t / op.seuil).toFixed(2) : '0');
    tot.append(el('span', 'kpi-label', cols.length > 1 ? `Signatures valides · somme des ${cols.length} comités` : 'Signatures valides'),
               el('span', 'kpi-valeur', mille(t)),
               el('span', 'kpi-detail', op.seuil ? `sur ${mille(op.seuil)} requises (${Math.round(t / op.seuil * 100)} %)` : 'Seuil non saisi (décompte de la Chancellerie fédérale)'));
    if (op.seuil) tot.appendChild(pr);
  }

  // Aboutissement d'un référendum à plusieurs comités : désigner le mandataire commun.
  const ab = op.type === 'REF' && cols.length > 1 && !!op.seuil && totalValides(op) >= op.seuil;
  $('#o-abouti').classList.toggle('masquee', !ab);
  if (ab) {
    $('#o-abouti-texte').textContent = op.mandataireCommun
      ? `Référendum abouti. Mandataire commun : ${nomComplet(trouver(op.mandataireCommun))}.`
      : 'Référendum abouti avec la somme des comités : ils doivent désigner un mandataire commun (RDPE, art. 3D).';
    $('#btn-mandataire-commun').textContent = op.mandataireCommun ? 'Changer' : 'Désigner le mandataire commun';
  }

  const infos = [
    ['Type', typeBadge(op)], ['Circonscription', circonscription(op)],
    ...(op.votation ? [['Votation', longue(op.votation)]] : []),
    ['Publication', longue(op.publication)], ['Fin de récolte', longue(op.fin)],
    ['Seuil', op.seuil ? mille(op.seuil) + (parComite ? ' par comité' : '') : '— (facultatif en fédéral)'],
    ['Lien web', op.lienWeb || '—'], ['Pièce jointe', op.pj || '—'],
  ];
  // Chaque information : libellé au-dessus, valeur en dessous, sur une ligne (coupée au besoin).
  remplirInfos($('#o-infos'), infos);

  // Objets (prise de position) : la portée vit sur l'objet.
  $('#o-objets-carte').classList.toggle('masquee', op.type !== 'PP');
  $('#o-col-objets').classList.toggle('masquee', op.type !== 'PP');
  if (op.type === 'PP') {
    const ul = $('#o-objets'); ul.textContent = '';
    for (const o of op.objets) {
      const n = cols.filter(c => c.objets.includes(o.id)).length;
      const li = el('li');
      li.append(el('span', 'portee-objet', PORTEES[o.portee]), el('span', 'texte-objet', o.libelle),
                el('span', 'sous', `${n} comité${n > 1 ? 's' : ''}`));
      ul.appendChild(li);
    }
    $('#o-objets-resume').textContent = `${op.objets.length} objet${op.objets.length > 1 ? 's' : ''}`;
  }

  $('#o-collectes-resume').textContent = String(cols.length);
  const tb = $('#tableau-op-collectes tbody');
  tb.textContent = '';
  for (const c of cols) {
    const tr = el('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => ouvrirCollecte(c));
    const m = mandataire(c);
    // Une seule colonne d'identité : le nom du comité, puis le mandataire et le numéro en petit.
    const qui = el('div', 'identite-comite');
    const nom = el('span', 'nom-signaux'); nom.append(el('strong', '', nomComite(c)));
    if (m && collectesTouchees(m).includes(c)) {
      const w = el('sidp-icon', 'signal-icone warning', 'warning'); w.title = `Changement ICARE : ${m.icare}`; nom.appendChild(w);
    }
    qui.append(nom, el('span', 'sous', `${m ? nomComplet(m) : 'Sans mandataire'} · n° ${c.num}`));
    const sig = parComite || unique(op.type) ? `${mille(c.valides)} / ${mille(op.seuil)}` : mille(c.valides);
    tr.append(td(qui, 'texte'));
    const obj = td(op.type === 'PP' ? c.objets.map(id => op.objets.find(o => o.id === id)?.libelle).join(', ') : '', 'texte');
    obj.classList.toggle('masquee', op.type !== 'PP');
    tr.append(obj, td(controlePill(c.controle)), td(sig));
    const a = td('', 'cellule-actions');
    const rep = boutonReprendre(c); if (rep) a.appendChild(rep);
    a.append(boutonIcone('visibility', `Voir ${c.code}`, () => ouvrirCollecte(c)),
             boutonIcone('edit', `Modifier le comité de ${c.code}`, () => modifierComite(c)));
    if (!unique(op.type)) a.appendChild(boutonIcone('delete', `Supprimer ${c.code}`, () => supprimerCollecteSeule(c)));
    tr.appendChild(a);
    tb.appendChild(tr);
  }
  // Sans collecte : le tableau cède la place à l'état vide, qui propose d'ajouter le premier comité.
  $('#tableau-op-collectes').closest('.table-container').classList.toggle('masquee', !cols.length);
  $('#o-collectes-vide').classList.toggle('masquee', cols.length > 0);
  dessinerLotsObjet(op);
  dessinerMembresObjet(op);
  $('#ong-o-comites').textContent = `Comités (${cols.length})`;
}

// v6 : onglet Lots de l'objet. Tous ses lots, avec ou sans comité ; ouverts d'abord, puis les plus récents.
function dessinerLotsObjet(op) {
  const tous = lotsDeObjet(op)
    .sort((x, y) => (x.statut === 'Ouvert' ? 0 : 1) - (y.statut === 'Ouvert' ? 0 : 1) || isoLot(y).localeCompare(isoLot(x)));
  $('#o-lots-resume').textContent = String(tous.length);
  $('#ong-o-lots').textContent = `Lots (${tous.length})`;
  const page = pageDe(tous, 'objet');
  $('#tableau-o-lots')._total = totalLots(tous, { 4: 'lignes', 5: 'valides' });
  const tb = $('#tableau-o-lots tbody');
  tb.textContent = '';
  for (const l of page) {
    const c = l.col ? COLLECTES.find(x => x.id === l.col) : null;
    const tr = el('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => ouvrirLot(l));
    const titre = td(l.titre || '', 'texte titre-lot'); titre.title = l.titre || '';
    const com = c ? td(nomComite(c), 'texte comite-lot') : td(el('span', 'sous', 'Sans comité'));
    if (c) com.title = nomComite(c);
    // Source : seulement pour les lots alimentés par le système (la saisie manuelle est le cas courant).
    const idCell = td(l.id);
    if (lotSysteme(l)) idCell.appendChild(el('span', 'mention-derniere', sourceLot(l)));
    tr.append(idCell, titre, com, td(l.op), td(mille(l.lignes), 'number'), td(mille(l.valides), 'number'),
              td(l.statut === 'Ouvert' ? pill('info', 'lock_open', 'Ouvert') : pill('neutre', 'lock', 'Fermé')), td(l.date));
    tr.appendChild(actionsLot(l));
    tb.appendChild(tr);
  }
  if (!tb.rows.length) {
    const tr = el('tr'); const cell = td('Aucun lot pour cet objet.'); cell.colSpan = 9;
    tr.appendChild(cell); tb.appendChild(tr);
  }
  paginer($('#pag-o-lots'), tous.length, 'objet', () => dessinerLotsObjet(op));
}

// v6 : onglet Membres de l'objet : les personnes de tous ses comités, avec leur comité.
function dessinerMembresObjet(op) {
  const lignes = collectesDe(op).flatMap(c => c.personnes.map(x => ({ c, x, p: personne(x) })));
  $('#o-membres-resume').textContent = String(lignes.length);
  $('#ong-o-membres').textContent = `Membres (${lignes.length})`;
  const tb = $('#tableau-o-membres tbody');
  tb.textContent = '';
  for (const { c, x, p } of lignes) {
    const tr = el('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => ouvrirFiche(p.id));
    const com = td(nomComite(c), 'texte comite-lot'); com.title = nomComite(c);
    tr.append(td(p.nom), td(p.prenom), td(p.commune), td(ROLES[x.role]), com);
    const a = td('', 'cellule-actions');
    a.appendChild(boutonIcone('visibility', `Voir ${nomComplet(p)}`, () => ouvrirFiche(p)));
    tr.appendChild(a);
    tb.appendChild(tr);
  }
  if (!lignes.length) {
    const tr = el('tr'); const cell = td('Aucun membre : ajoutez d\'abord un comité.'); cell.colSpan = 6;
    tr.appendChild(cell); tb.appendChild(tr);
  }
}

function supprimerCollecteSeule(c, depuis = 'operation') {
  confirmer({
    titre: `Supprimer ${c.code} ?`,
    texte: `Le comité, son contrôle et ses lots seront supprimés` + (c.valides ? `, avec ${mille(c.valides)} signatures validées.` : '.'),
    action: () => {
      COLLECTES.splice(COLLECTES.indexOf(c), 1);
      LOTS.splice(0, LOTS.length, ...LOTS.filter(l => l.col !== c.id));
      if (depuis === 'liste') dessinerCollectes(); else ouvrirOperation(c.op);
      annoncer(`${c.code} supprimée.`);
    },
  });
}

function ouvrirMandataireCommun() {
  const op = etat.operation;
  const cols = collectesDe(op).filter(mandataire);
  // À défaut d'entente : le mandataire du comité qui a le plus de signatures valables (RDPE, art. 3D al. 3).
  const parDefaut = [...cols].sort((a, b) => b.valides - a.valides)[0];
  remplirSelect($('#mc-choix'), cols.map(c => ({ value: mandataire(c).id,
    label: `${nomComplet(mandataire(c))} · collecte ${c.num} · ${mille(c.valides)} valides`,
    selected: op.mandataireCommun ? mandataire(c).id === op.mandataireCommun : c === parDefaut })));
  $('#mc-texte').textContent = `Proposé par défaut : le mandataire du comité qui a déposé le plus de signatures valables (${nomComplet(mandataire(parDefaut))}).`;
  $('#modale-mandataire-commun').show();
}

// ---------------------------------------------------------------- détail

function kpi(icone, libelle, valeur, detail, principal) {
  const d = el('div', 'carte kpi' + (principal ? ' principal' : ''));
  const l = el('span', 'kpi-label'); l.append(el('sidp-icon', '', icone), el('span', '', libelle));
  d.append(l, el('span', 'kpi-valeur', valeur), el('span', 'kpi-detail', detail || ''));
  return d;
}

function dessinerCollecte() {
  const c = etat.collecte;
  for (const e of $$('.fil-collecte')) texteFil(e, nomComite(c));
  for (const e of $$('.fil-operation')) texteFil(e, c.op.code);
  const m0 = mandataire(c);
  // La collecte se lit « dans » son opération : le lien vers l'opération ouvre la grille de synthèse.
  $('#d-titre').textContent = nomComite(c);
  const lien = el('a', 'lien-operation', c.op.code);
  lien.href = '#'; lien.title = `Ouvrir l'opération ${c.op.code}`;
  lien.addEventListener('click', e => { e.preventDefault(); ouvrirOperation(c.op); });
  const st = $('#d-statut'); st.textContent = ''; st.appendChild(controlePill(c.controle));
  const sous = $('#d-sous-titre');
  sous.textContent = c.intitule;
  sous.title = sous.textContent;
  $('#btn-creer-lot').toggleAttribute('disabled', c.statut !== 'Active');

  // Synthèse, alignée sur la fiche opération.
  const tot = $('#d-total'); tot.textContent = '';
  const somme = collectesDe(c.op).length > 1 && c.type === 'REF';
  const pr = el('sidp-linear-progress');
  pr.setAttribute('value', c.seuil ? Math.min(1, (somme ? totalValides(c.op) : c.valides) / c.seuil).toFixed(2) : '0');
  tot.append(el('span', 'kpi-label', 'Signatures valides'), el('span', 'kpi-valeur', mille(c.valides)),
    el('span', 'kpi-detail', somme
      ? `opération : ${mille(totalValides(c.op))} sur ${mille(c.seuil)} requises`
      : c.seuil ? `sur ${mille(c.seuil)} requises (${Math.round(c.valides / c.seuil * 100)} %)` : 'Seuil non saisi'), pr);
  // L'opération parente ouvre la grille : on sait toujours dans quelle opération on est.
  const infos = [
    ['Opération', lien], ['Type', typeBadge(c.op)],
    ['Rejetées', mille(c.rejets)], ['Refusées', mille(c.refus)], ['Doublons', mille(c.doublons)],
    ...(c.type === 'PP' ? [['Objets', c.objets.map(id => c.op.objets.find(o => o.id === id)?.libelle).join(', ')]] : []),
    ['Origine', 'Papier'],
  ];
  remplirInfos($('#d-infos'), infos);

  dessinerLots(c);
  dessinerRoles(c);
}

function dessinerLots(c, garderPage) {
  if (!garderPage) etat.pageLots.comite = 0;
  // Ouverts d'abord, puis les plus récents : avec des dizaines de lots, le travail en cours reste en tête.
  const tous = LOTS.filter(l => l.col === c.id)
    .sort((x, y) => (x.statut === 'Ouvert' ? 0 : 1) - (y.statut === 'Ouvert' ? 0 : 1) || isoLot(y).localeCompare(isoLot(x)));
  $('#d-lots-resume').textContent = String(tous.length);
  const page = pageDe(tous, 'comite');
  const tb = $('#tableau-lots tbody');
  $('#tableau-lots')._total = totalLots(tous, { 3: 'lignes', 4: 'valides' });
  tb.textContent = '';
  for (const l of page) {
    const tr = el('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => ouvrirLot(l));
    // v6 : plus de feuilles à l'écran ; la source n'apparaît que pour les lots alimentés par le système.
    const idCell = td(l.id);
    if (lotSysteme(l)) idCell.appendChild(el('span', 'mention-derniere', sourceLot(l)));
    const titre = td(l.titre || '', 'texte titre-lot'); titre.title = l.titre || '';
    tr.append(idCell, titre, td(l.op), td(mille(l.lignes), 'number'), td(mille(l.valides), 'number'),
              td(l.statut === 'Ouvert' ? pill('info', 'lock_open', 'Ouvert') : pill('neutre', 'lock', 'Fermé')), td(l.date));
    tr.appendChild(actionsLot(l));
    tb.appendChild(tr);
  }
  if (!tb.rows.length) {
    const tr = el('tr'); const cell = td('Aucun lot pour ce comité.'); cell.colSpan = 8;
    tr.appendChild(cell); tb.appendChild(tr);
  }
  paginer($('#pag-lots'), tous.length, 'comite', () => dessinerLots(c, true));
}

// ---------------------------------------------------------------- pagination (v4.3)
// Pas de composant de pagination dans SIDP : « 1–20 sur 48 » et deux flèches, comme les tableaux Material.
const PAR_PAGE = 20;
function pageDe(liste, cle) {
  const max = Math.max(0, Math.ceil(liste.length / PAR_PAGE) - 1);
  etat.pageLots[cle] = Math.min(etat.pageLots[cle], max);
  const p = etat.pageLots[cle];
  return liste.slice(p * PAR_PAGE, (p + 1) * PAR_PAGE);
}
function paginer(zone, total, cle, redessiner) {
  zone.textContent = '';
  zone.hidden = total <= PAR_PAGE;
  if (zone.hidden) return;
  const p = etat.pageLots[cle], dernier = Math.ceil(total / PAR_PAGE) - 1;
  const debut = p * PAR_PAGE + 1, fin = Math.min(total, (p + 1) * PAR_PAGE);
  const aller = q => { etat.pageLots[cle] = q; redessiner(); zone.closest('.carte')?.scrollIntoView({ block: 'start' }); };
  const prec = boutonIcone('chevron_left', 'Page précédente', () => aller(p - 1));
  const suiv = boutonIcone('chevron_right', 'Page suivante', () => aller(p + 1));
  if (p === 0) prec.setAttribute('disabled', '');
  if (p >= dernier) suiv.setAttribute('disabled', '');
  zone.append(el('span', 'pagination-texte', `${debut}–${fin} sur ${total}`), prec, suiv);
}
// Total d'une liste paginée : compte et sommes sur toute la liste, transmis à la ligne des totaux (totaux-v4.js).
function totalLots(liste, colonnes) {
  const sommes = {};
  for (const [col, champ] of Object.entries(colonnes)) sommes[col] = liste.reduce((t, l) => t + (l[champ] || 0), 0);
  return { k: liste.length, sommes };
}

function dessinerRoles(c) {
  $('#d-membres-resume').textContent = String(c.personnes.length);
  const tb = $('#tableau-roles tbody');
  tb.textContent = '';
  for (const x of c.personnes) {
    const p = personne(x);
    const tr = el('tr');
    const nom = el('span', 'nom-signaux', p.nom);
    nom.appendChild(signaux(x, c.id));
    tr.append(td(nom), td(p.prenom), td(p.commune));
    tr.appendChild(td(selectRole(x, r => { changerRole(c.personnes, x, r); dessinerRoles(c); })));
    // Autres comités en une ligne, comme dans l'annuaire.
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
// v6 : saisie hors ICARE seulement en portée fédérale. Portée du comité en cours (formulaire de comité ou de création).
function porteeModale() {
  if (etat.modale?.contexte !== 'collecte') return null;
  return etat.brouillon?.portee || valeurRadio('portee') || etat.collecte?.op?.portee || null;
}
function ouvrirModalePersonne({ mode, contexte, pid }) {
  etat.modale = { mode, contexte, pid: pid || null };
  for (const id of ['#np-r-nom', '#np-r-prenom', '#np-r-naissance', '#np-prenom', '#np-nom', '#np-naissance', '#np-adresse', '#np-rue', '#np-npa', '#np-localite', '#np-email', '#np-tel']) {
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
  // Lien « Pas dans ICARE ? » : en fédéral seulement (depuis un comité) ; depuis la base, il reste avec la mention.
  const pm = porteeModale();
  $('#np-manuel-lien').classList.toggle('masquee', !!pm && pm !== 'FED');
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
      $('#np-prenom').value = p.prenom; $('#np-nom').value = p.nom; $('#np-adresse').value = p.adresse || '';
    } else $('#np-choix-texte').textContent = `${nomComplet(p)} · ${p.naissance} · ${p.adresse}, ${p.commune}`;
    $('#np-email').value = p.email || ''; $('#np-tel').value = p.tel || '';
  } else {
    remplirSelect($('#np-collecte'), optionsCollectes(true));
    remplirSelect($('#np-role'), optionsRoles());
    majRoleAjout();
  }
  $('#modale-personne').show();
  setTimeout(() => $(edition ? (p.manuel ? '#np-prenom' : '#np-email') : '#np-r-nom').focus(), 300);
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
}

// Rôle à l'ajout : proposé selon le comité, modifiable avant d'ajouter.
function majRoleAjout() {
  const auto = roleAuto(etat.brouillon?.personnes || []);
  remplirSelect($('#np-role-ajout'), Object.entries(ROLES).map(([value, label]) => ({ value, label, selected: value === auto })));
}

// Recherche par nom, prénom et date de naissance, dans des champs séparés.
// Depuis un comité : la base d'abord, puis ICARE ; les doublons sont signalés sur la ligne.
function chercherNouvelle() {
  const nom = sansAccent(($('#np-r-nom').value || '').trim());
  const prenom = sansAccent(($('#np-r-prenom').value || '').trim());
  // v6 : le 3e champ est l'adresse (rue, NPA ou localité), plus la date de naissance.
  const adr = sansAccent(($('#np-r-naissance').value || '').trim());
  const nais = adr;
  const ul = $('#np-resultats');
  ul.textContent = '';
  if (nom.length < 2 && prenom.length < 2 && nais.length < 2) return;
  const enSerie = etat.modale.contexte === 'collecte';
  const correspond = p => (!nom || sansAccent(p.nom).startsWith(nom)) && (!prenom || sansAccent(p.prenom).startsWith(prenom))
                       && (!adr || sansAccent(`${p.adresse || ''} ${p.commune || ''}`).includes(adr));
  const deja = new Set(enSerie ? etat.brouillon.personnes.map(x => x.pid) : []);
  const base = enSerie ? [...BASE].map(trouver).filter(correspond) : [];
  const icare = REGISTRE.filter(p => correspond(p) && !(enSerie && BASE.has(p.id)) && !(enSerie && p.statut === 'ER'));
  const trouves = [...base.map(p => [p, 'base']), ...icare.map(p => [p, 'icare'])].slice(0, 6);
  for (const [p, origine] of trouves) {
    const li = el('li');
    const qui = el('span', 'qui');
    const titre = el('strong', '', `${p.nom} ${p.prenom}`);
    if (enSerie) titre.appendChild(el('span', 'origine ' + origine, origine === 'base' ? 'Dans la base' : 'ICARE'));
    qui.append(titre, el('span', '', p.manuel ? p.adresse : `${p.adresse}, ${p.commune}`));
    for (const d of enSerie ? doublons(p.id) : []) {
      const w = el('span', 'doublon');
      w.append(el('sidp-icon', '', 'warning'), d.texte);
      qui.appendChild(w);
    }
    li.append(qui, deja.has(p.id) ? bouton('Déjà dans le comité', () => {}, { disabled: '' })
      : enSerie ? bouton('Ajouter', () => ajouterEnSerie(p.id), { icon: 'person_add' })
      : BASE.has(p.id) && etat.modale.contexte === 'base' ? bouton('Voir sa fiche', () => { $('#modale-personne').close('fiche'); ouvrirFiche(p.id); })
      : bouton('Choisir', () => choisirNouvelle(p.id), { icon: 'check' }));
    ul.appendChild(li);
  }
  if (!trouves.length) ul.appendChild(el('li', 'sous', 'Introuvable. Vérifiez l\'orthographe, ou saisissez à la main.'));
}

// Doublons, d'après les règles connues au 16.12 :
// - déjà dans un autre comité de la même opération ;
// - prise de position : une personne n'est mandataire que d'une seule liste par votation.
function doublons(pid) {
  const op = etat.ec?.op || null;
  if (!op) return [];
  const res = [];
  for (const c of COLLECTES) {
    if (c === etat.ec.c) continue;
    const x = c.personnes.find(y => y.pid === pid);
    if (!x) continue;
    if (c.op === op && op.type === 'PP' && x.role === 'mandataire')
      res.push({ type: 'mandataire-pp', texte: `Déjà mandataire de la collecte ${c.num} : une seule fois par votation` });
    else if (c.op === op) res.push({ type: 'meme-operation', texte: `Déjà ${ROLES[x.role].toLowerCase()} de la collecte ${c.num}` });
    else if (op.type === 'PP' && c.type === 'PP' && c.op.votation === op.votation && x.role === 'mandataire')
      res.push({ type: 'mandataire-pp', texte: `Déjà mandataire de ${c.code} pour cette votation` });
  }
  return res;
}

function ajouterEnSerie(pid) {
  let r = $('#np-role-ajout').value || '';
  // Une seule fois mandataire d'une prise de position par votation : la personne entre comme membre.
  const bloque = r === 'mandataire' && doublons(pid).some(d => d.type === 'mandataire-pp');
  if (bloque) r = 'membre';
  ajouterPersonne(pid, r);
  annoncer(bloque ? `${nomComplet(trouver(pid))} ajouté·e comme membre : déjà mandataire d'une prise de position pour cette votation.`
                  : `${nomComplet(trouver(pid))} ajouté·e : ${ROLES[r || 'membre'].toLowerCase()}.`);
  for (const id of ['#np-r-nom', '#np-r-prenom', '#np-r-naissance']) $(id).value = '';
  $('#np-resultats').textContent = '';
  majAideRecherche();
  majRoleAjout();
  $('#np-r-nom').focus();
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
  const q = ($('#np-r-nom').value || '').trim();
  if (q) $('#np-nom').value = q.charAt(0).toUpperCase() + q.slice(1);
  const pr = ($('#np-r-prenom').value || '').trim();
  if (pr) $('#np-prenom').value = pr.charAt(0).toUpperCase() + pr.slice(1);
  $('#np-adresse').value = $('#np-r-naissance').value || '';
  setTimeout(() => $('#np-nom').focus(), 50);
}

function enregistrerModale() {
  const v = id => ($(id).value || '').trim();
  const m = etat.modale;
  let pid = m.pid;
  // Ajout en série au comité : « Terminer » ferme simplement la modale.
  if (!pid && m.contexte === 'collecte' && m.mode !== 'edition') { $('#modale-personne').close('ok'); return; }
  if (!pid) { $('#np-r-nom').error = 'Choisissez une personne, ou saisissez-la à la main'; return; }
  const manuel = pid === 'manuel' || trouver(pid)?.manuel;
  if (manuel) {
    if (!v('#np-nom')) { $('#np-nom').error = 'Saisissez le nom'; return; }
    // v6 : une adresse d'un seul bloc, collée telle quelle (pas de date de naissance).
    const adresse = v('#np-adresse').replace(/\s*\n\s*/g, ', ');
    const p = pid === 'manuel' ? creerManuel(v('#np-prenom'), v('#np-nom'), adresse, '') : trouver(pid);
    Object.assign(p, { prenom: v('#np-prenom'), nom: v('#np-nom'), naissance: '', adresse, rue: undefined, npa: undefined, localite: undefined });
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
  if (m.contexte === 'collecte') { ajouterPersonne(pid, $('#np-role-ajout').value || ''); annoncer(`${nomComplet(trouver(pid))} ajouté·e au comité.`); return; }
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

  montrer('edition-personne');
}

function preparerPagePersonne() {
  const { pid } = etat.pp;
  const p = pid ? trouver(pid) : null;
  for (const id of ['#pp-recherche', '#pp-prenom', '#pp-nom', '#pp-naissance', '#pp-adresse', '#pp-rue', '#pp-npa', '#pp-localite', '#pp-email', '#pp-tel']) {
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
    $('#pp-adresse').value = p.adresse || '';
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
    const adresse = v('#pp-adresse').replace(/\s*\n\s*/g, ', ');
    const p = choix === 'manuel' ? creerManuel(v('#pp-prenom'), v('#pp-nom'), adresse, '') : trouver(choix);
    Object.assign(p, { prenom: v('#pp-prenom'), nom: v('#pp-nom'), naissance: '', adresse, rue: undefined, npa: undefined, localite: undefined });
    id = p.id;
  }
  Object.assign(trouver(id), { email: v('#pp-email'), tel: v('#pp-tel') });
  BASE.add(id);
  const messages = appliquerRoles(id, roles);
  if (pid) revenir(); else ouvrirFiche(id);
  annoncer(`${nomComplet(trouver(id))} ${pid ? 'enregistré·e' : 'créé·e'}. ${messages.join(' ')}`.trim());
}

// ---------------------------------------------------------------- fiche personne

function ouvrirFiche(pid) {
  const avant = document.querySelector('.vue.active')?.id.replace('vue-', '');
  if (avant !== 'personne' && !PAGES_EDITION.includes(avant))
    etat.retourFiche = { vue: avant, operation: etat.operation, collecte: etat.collecte };
  etat.personne = pid; montrer('personne');
}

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
  $('#f-resume-roles').textContent = roles.length ? String(roles.length) : '';
  const tb = $('#tableau-fiche tbody');
  tb.textContent = '';
  for (const { c } of roles) {
    const x = c.personnes.find(y => y.pid === p.id);
    // v4.5 : comme les autres tableaux, la ligne et l'œil ouvrent le comité ; plus de lien souligné.
    const tr = el('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', e => { if (!e.target.closest('.menu-role, sidp-menu')) ouvrirFicheComite(c); });
    const op = td(''); op.append(el('strong', '', c.op.code), ' ', typeBadge(c.op));
    const comite = td(nomComite(c), 'texte intitule-ligne'); comite.title = `${c.code} · ${c.intitule}`;
    tr.append(comite, op, td(courte(c.fin), 'nowrap'), td(statutPill(c.statut)),
              td(selectRole(x, r => { changerRole(c.personnes, x, r); dessinerFiche(); })));
    const a = td('', 'cellule-actions');
    a.appendChild(boutonIcone('visibility', `Voir ${nomComite(c)}`, () => ouvrirFicheComite(c)));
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

// Depuis la fiche personne, on ouvre le comité (son retour mène à l'opération, comme ailleurs).
const ouvrirFicheComite = c => ouvrirCollecte(c);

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
  return nomLotPour(c);
}

function ouvrirLot(l) {
  if (lotSysteme(l)) { annoncer(`${l.id} est alimenté automatiquement (${sourceLot(l)}) : pas de saisie manuelle.`); return; }
  if (l.statut !== 'Ouvert') { annoncer(`Lot ${l.id} fermé : à rouvrir par un administrateur pour saisir.`); return; }
  // v4.4 : seule la personne assignée saisit. L'administrateur peut se réassigner le lot.
  if (l.op !== MOI) { annoncer(`Lot ${l.id} assigné à ${l.op} : seule la personne assignée peut y saisir.`); return; }
  const vueAvant = document.querySelector('.vue.active')?.id.replace('vue-', '');
  if (vueAvant !== 'saisie') etat.saisieDepuis = vueAvant;
  // v6 : un lot sans comité se saisit dans la « collecte fantôme » de son objet (compteurs à l'échelle de l'objet).
  etat.collecte = COLLECTES.find(c => c.id === l.col) || collecteFantome(objetDuLot(l));
  etat.lot = l;
  etat.dernierLot = l;
  // v5.3 : horodatage de la dernière saisie (affiché sur le tableau de bord).
  const t = new Date(); l.derniereSaisie = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}T${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
  // v6 : toutes les signatures du lot, en une seule liste (chargée au fil du défilement).
  if (!l.historique) l.historique = historiqueLot(l);
  etat.lignes = l.historique;
  etat.charges = PAR_CHARGEMENT;
  montrer('saisie');
}

const FANTOMES = new Map();
function collecteFantome(op) {
  if (!FANTOMES.has(op)) FANTOMES.set(op, { id: `${prefixeObjet(op)}-0`, code: op.code, op, portee: op.portee, commune: op.commune,
    intitule: op.intitule, seuil: op.seuil, nom: '', num: 0, valides: 0, rejets: 0, refus: 0, doublons: 0, ajouts: 0, personnes: [], fantome: true });
  return FANTOMES.get(op);
}

// v6 : signatures déjà saisies d'un lot existant, fictives et déterministes, cohérentes avec ses compteurs.
const PAR_CHARGEMENT = 50;
function historiqueLot(l) {
  const valides = REGISTRE.filter(p => droits(p).ok);
  const autres = [['Rejetée', 'Adresse différente du registre'], ['Refusée', 'Droits politiques insuffisants'],
                  ['Doublon', 'Déjà signé dans cette collecte'], ['Rejetée', 'Données illisibles ou incomplètes']];
  const nv = Math.min(l.valides, l.lignes);
  return Array.from({ length: l.lignes }, (_, i) => {
    // Les non-valides sont réparties régulièrement dans le lot.
    const estValide = Math.floor((i + 1) * nv / l.lignes) > Math.floor(i * nv / l.lignes);
    if (estValide) return { personne: valides[(i * 7) % valides.length], statut: 'Validée' };
    const [statut, motif] = autres[i % autres.length];
    return { personne: REGISTRE[(i * 5) % REGISTRE.length], statut, motif };
  });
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
  // v5.2 : fil d'Ariane selon le chemin d'arrivée.
  const parBord = etat.depuisMesLots;
  const fl = $('#fil-s-liste'), fo = $('#fil-s-op'), fc = $('#fil-s-comite');
  texteFil(fl, parBord ? 'Tableau de bord' : liste().ariane);
  fl.onclick = ev => { ev.preventDefault(); montrer(parBord ? 'lots' : 'collectes'); };
  fo.hidden = fc.hidden = parBord;
  if (c.fantome) fc.hidden = true;     // lot sans comité : le fil s'arrête à l'objet
  texteFil(fo, c.op.code);
  fo.onclick = ev => { ev.preventDefault(); ouvrirOperation(c.op); };
  texteFil(fc, nomComite(c));
  fc.onclick = ev => { ev.preventDefault(); ouvrirCollecte(c); };
  texteFil($('#fil-lot'), l.id);
  $('#s-contexte').textContent = `${c.code} · ${circonscription(c)}${c.fantome ? ' · sans comité' : ''} · Lot ${l.id} · ${l.titre ? l.titre + ' · ' : ''}${l.op}`;
  effacer();
  dessinerLignes();
  // Après la fermeture d'une modale, le focus revient à son déclencheur : on attend.
  setTimeout(() => $('#r-naissance').focus(), 300);
}

// Motifs de rejet, à reprendre de l'ordonnance fédérale.
const MOTIFS_REJET = ['Adresse différente du registre', 'Date de naissance différente', 'Données illisibles ou incomplètes',
                      'Plusieurs lignes de la même main', 'Signature manquante'];

// Le système connaît le verdict : doublon, droits insuffisants, ou valide.
function verdict(p) {
  const rang = etat.lignes.findIndex(l => l.personne.id === p.id && l.statut === 'Validée');
  const deja = (etat.collecte?.id === 'IN203' && DEJA_SIGNE[p.id]) || (rang >= 0 && `n° ${rang + 1} de ce lot`);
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
    // « Nom et prénom » dans un seul champ : chaque mot doit commencer le nom ou le prénom, dans n'importe quel ordre.
    (!nom || nom.split(/\s+/).every(m => sansAccent(p.nom).startsWith(m) || sansAccent(p.prenom).startsWith(m))) &&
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
  if (!assez) { vide.textContent = 'Tapez la date de naissance, puis 2 ou 3 lettres du nom ou du prénom.'; return; }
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
  sn.text = `N° ${etat.lignes.length} : ${personne.prenom} ${personne.nom}, ${v.statut.toLowerCase()}`.replace('  ', ' ');
  requestAnimationFrame(() => { sn.open = true; });
  $('#r-naissance').focus();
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
  $('#r-naissance').focus();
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
  // La dernière signature saisie en haut : toujours visible sans défiler. Les plus anciennes se chargent par paquets
  // de 50 en descendant (chargement progressif), sans pagination.
  const total = etat.lignes.length;
  const visibles = Math.min(total, etat.charges || PAR_CHARGEMENT);
  for (let k = 0; k < visibles; k++) {
    const i = total - 1 - k, l = etat.lignes[i];
    const tr = el('tr');
    const [ton, icone] = TONS_LIGNE[l.statut];
    tr.append(td(String(i + 1), 'number'), td(l.personne.nom), td(l.personne.prenom || '—'),
              td(l.personne.naissance || '—'), td(statutMotif(ton, icone, l), 'texte motif-ligne'));
    const a = td('', 'cellule-actions');
    a.appendChild(boutonIcone('delete', `Supprimer la signature n° ${i + 1}`, () => confirmer({
      titre: `Supprimer la signature n° ${i + 1} ?`, texte: 'La signature saisie sera supprimée du lot.',
      action: () => {
        etat.lignes.splice(i, 1);
        etat.collecte[COMPTE[l.statut]]--; if (l.statut === 'Validée') etat.lot.valides--; etat.lot.lignes--;
        dessinerLignes();
      },
    })));
    tr.appendChild(a);
    tb.appendChild(tr);
  }
  if (visibles < total) {
    const tr = el('tr', 'ligne-chargement');
    const c = td(`Chargement des signatures précédentes… (${mille(total - visibles)} restantes)`); c.colSpan = 6;
    tr.appendChild(c); tb.appendChild(tr);
    observerChargement(tr);
  }
  // Ligne des totaux : tout le lot, pas seulement les signatures déjà chargées.
  $('#lignes')._total = { k: total, sommes: {} };
  $('#lignes-vide').classList.toggle('masquee', total > 0);
  $('#s-repere').textContent = `Signature n° ${mille(total + 1)}`;
  $('#t-feuille').textContent = 'Signatures du lot';
  $('#t-feuille-resume').textContent = `${mille(total)} signature${total > 1 ? 's' : ''}`;
  const n = s => etat.lignes.filter(l => l.statut === s).length;
  const cpt = $('#compteurs-feuille');
  cpt.textContent = '';
  for (const s of ['Validée', 'Rejetée', 'Refusée', 'Doublon']) {
    const [ton, icone] = TONS_LIGNE[s];
    const sp = el('span', 'resume-item ' + (ton === 'neutre' ? 'neutre' : ton));
    sp.title = `${n(s)} ${s.toLowerCase()}${n(s) > 1 ? 's' : ''} dans ce lot`;
    sp.append(el('sidp-icon', '', icone), mille(n(s)));
    cpt.appendChild(sp);
  }
  dessinerCompteurs();
}

// Chargement progressif : quand la ligne « Chargement… » devient visible, on affiche 50 signatures de plus.
let observateurChargement = null;
function observerChargement(tr) {
  observateurChargement?.disconnect();
  observateurChargement = new IntersectionObserver(entrees => {
    if (!entrees.some(e => e.isIntersecting)) return;
    observateurChargement.disconnect();
    setTimeout(() => { etat.charges = (etat.charges || PAR_CHARGEMENT) + PAR_CHARGEMENT; dessinerLignes(); }, 250);
  });
  observateurChargement.observe(tr);
}

function dessinerCompteurs() {
  const c = etat.collecte, l = etat.lot;
  const sections = [
    [`Lot ${l.id}`, [['Signatures', mille(l.lignes)], ['Validées', mille(l.valides)]]],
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

// v4.4 : tableau de bord commun. Même page pour tous, contenu selon la personne connectée (MOI) et son rôle :
// – tout le monde : « En cours » (1 clic vers la saisie), mes lots, mes lots fermés, « Nouveau lot » ;
// – administrateur en plus : indicateurs, tous les lots ouverts (filtres, réassignation), tous les lots fermés.
// « op » d'un lot = la personne assignée ; seule elle peut y saisir.
const PERSONNES_ROLE = { operateur: 'Nadia R.', admin: 'Mehdi K.' };
const PERSONNES_LOTS = ['Nadia R.', 'Mehdi K.', 'Marc D.', 'Sophie L.', 'Julien P.', 'Amélie B.', 'Karim S.', 'Léa T.', 'Olivier M.', 'Chloé V.'];
let MOI = PERSONNES_ROLE.operateur;
const estAdmin = () => etat.role === 'admin';
const collecteDuLot = l => COLLECTES.find(x => x.id === l.col);
const finDuLot = l => collecteDuLot(l)?.op.fin || '';

function ligneLot(l, miens) {
  const c = collecteDuLot(l);
  const tr = el('tr'); tr.setAttribute('selectable', '');
  const saisir = miens && l.statut === 'Ouvert';
  const ouvrir = () => { etat.depuisMesLots = true; saisir ? ouvrirLot(l) : ouvrirCollecte(c); };
  tr.addEventListener('click', ouvrir);
  const opCell = td(''); opCell.append(el('strong', '', c.op.code), ' ', typeBadge(c.op));
  const lotCell = td(l.id);
  // v5.3 : la ligne reprise par la carte « Reprendre la saisie » le dit, pour qu'on ne lise pas un doublon.
  if (miens && l === lotEnCours()) { lotCell.append(el('span', 'mention-derniere', 'Dernière saisie')); tr.classList.add('ligne-derniere'); }
  tr.append(lotCell);
  if (!miens) tr.append(td(sourceLot(l)));
  const comCell = td(nomComite(c), 'texte comite-lot'); comCell.title = nomComite(c);
  tr.append(opCell, comCell);
  tr.append(miens ? celluleFin(c.op) : td(l.op));
  tr.append(td(mille(l.lignes), 'number'), td(mille(l.valides), 'number'), td(l.date));
  const a = td('', 'cellule-actions');
  if (saisir) a.appendChild(boutonIcone('edit_note', `Reprendre la saisie de ${l.id}`, ouvrir));
  else {
    // Réassigner : administrateur, lot ouvert saisi à la main.
    if (estAdmin() && l.statut === 'Ouvert' && !lotSysteme(l)) a.appendChild(boutonIcone('person_edit', `Réassigner ${l.id}`, () => ouvrirReassigner(l)));
    else if (estAdmin() && l.statut === 'Ouvert') a.appendChild(el('span', 'espace-icone'));
    a.appendChild(boutonIcone('visibility', `Voir le comité de ${l.id}`, ouvrir));
  }
  tr.appendChild(a);
  return tr;
}
function remplirLots(id, lots, miens, vide) {
  const tb = $(`#${id} tbody`); tb.textContent = '';
  for (const l of lots) tb.appendChild(ligneLot(l, miens));
  if (!lots.length) { const tr = el('tr'); const c = td(vide, 'sous'); c.colSpan = 9; tr.appendChild(c); tb.appendChild(tr); }
}
const lotsMiens = () => LOTS.filter(l => l.statut === 'Ouvert' && l.op === MOI)
  .sort((x, y) => finDuLot(x).localeCompare(finDuLot(y)));
const lotsAutres = () => LOTS.filter(l => l.statut === 'Ouvert' && l.op !== MOI)
  .sort((x, y) => finDuLot(x).localeCompare(finDuLot(y)) || isoLot(y).localeCompare(isoLot(x)));
// Fermés : les miens pour l'opérateur, tous pour l'administrateur.
const lotsFermes = () => LOTS.filter(l => l.statut !== 'Ouvert' && (estAdmin() || l.op === MOI))
  .sort((x, y) => isoLot(y).localeCompare(isoLot(x)));
const filtrerOp = (lots, opId) => opId ? lots.filter(l => collecteDuLot(l)?.op.id === opId) : lots;
const filtrerAssigne = (lots, qui) => qui ? lots.filter(l => l.op === qui) : lots;

// Le filtre ne propose que les opérations présentes dans la liste.
function remplirFiltreOp(sel, lots, valeur) {
  const ops = [...new Set(lots.map(l => collecteDuLot(l)?.op).filter(Boolean))];
  if (valeur && !ops.some(o => o.id === valeur)) valeur = '';
  remplirSelect(sel, [{ value: '', label: 'Toutes les opérations', selected: !valeur },
    ...ops.map(o => ({ value: o.id, label: o.code, selected: o.id === valeur }))]);
  return valeur;
}
function remplirFiltreAssigne(sel, lots, valeur) {
  const qui = [...new Set(lots.map(l => l.op))].sort((x, y) => x === 'Système' ? 1 : y === 'Système' ? -1 : x.localeCompare(y));
  if (valeur && !qui.includes(valeur)) valeur = '';
  remplirSelect(sel, [{ value: '', label: 'Tout le monde', selected: !valeur },
    ...qui.map(q => ({ value: q, label: q, selected: q === valeur }))]);
  return valeur;
}

// Lot en cours : le dernier travaillé, sinon mon lot ouvert le plus récent.
function lotEnCours() {
  const d = etat.dernierLot;
  if (d && d.statut === 'Ouvert' && d.op === MOI) return d;
  // v5.3 : sinon, mon lot à la saisie la plus récente (à défaut, le plus récemment ouvert).
  const cle = l => l.derniereSaisie || isoLot(l);
  return [...lotsMiens()].sort((x, y) => cle(y).localeCompare(cle(x)))[0] || null;
}
// « dernière saisie le 18.12 à 15:40 » (aujourd'hui : « aujourd'hui à 15:40 »).
function texteDerniereSaisie(l) {
  if (!l.derniereSaisie) return `ouvert le ${l.date}`;
  const [d, h] = l.derniereSaisie.split('T');
  const [a, m, j] = d.split('-');
  const t = new Date(), auj = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  return d === auj ? `dernière saisie aujourd'hui à ${h}` : `dernière saisie le ${j}.${m}.${a} à ${h}`;
}

function dessinerMesLots() {
  const admin = estAdmin();
  dessinerKpis();
  const miens = lotsMiens();
  const enCours = lotEnCours();
  $('#rp-carte').hidden = !enCours;
  $('#rp-vide').hidden = !!enCours;
  if (enCours) {
    const c = collecteDuLot(enCours);
    $('#rp-lot').textContent = enCours.id;
    const op = $('#rp-op'); op.textContent = '';
    op.append(` · ${c.op.code} `, typeBadge(c.op));
    $('#rp-detail').textContent = `${nomComite(c)} · feuille ${Math.max(1, enCours.feuilles)} · ${texteDerniereSaisie(enCours)}`;
    const fin = $('#rp-fin'); fin.textContent = '';
    const p = delaiPill(c.op); if (p) fin.appendChild(p);
    $('#btn-reprendre').onclick = () => { etat.depuisMesLots = true; ouvrirLot(enCours); };
  }
  // Un seul bouton principal : « Continuer la saisie » s'il y a un lot en cours, sinon « Nouveau lot ».
  // (sidp-button ne relit pas filled/outlined après coup : deux boutons, l'un masqué.)
  $('#btn-nouveau-lot').hidden = !!enCours;
  $('#btn-nouveau-lot-2').hidden = !enCours;

  remplirLots('tableau-mes-lots', miens, true, 'Aucun lot ouvert à votre nom.');
  $('#ml-n-miens').textContent = String(miens.length);
  // L'opérateur ne voit pas les lots des autres : l'onglet n'existe que pour l'administrateur.
  $('#ong-autres').hidden = !admin;
  if (!admin && !$('#panneau-autres').hidden) montrerOngletLots('panneau-mes-lots');
  if (admin) {
    etat.filtreLots.autres = remplirFiltreOp($('#filtre-op-autres'), lotsAutres(), etat.filtreLots.autres);
    etat.filtreLots.assigne = remplirFiltreAssigne($('#filtre-assigne-autres'), lotsAutres(), etat.filtreLots.assigne);
  }
  etat.filtreLots.fermes = remplirFiltreOp($('#filtre-op-fermes'), lotsFermes(), etat.filtreLots.fermes);
  dessinerListesLots();
  $('#ml-sous-titre').textContent = `${MOI} · ${admin ? 'administrateur·rice' : 'opérateur·rice'} · seule la personne assignée à un lot peut y saisir`;
}

// Onglets « Tous les lots ouverts » (administrateur) et « Fermés » : filtres, pagination, compteurs.
function dessinerListesLots() {
  const admin = estAdmin();
  const tabs = [['fermes', lotsFermes(), l => filtrerOp(l, etat.filtreLots.fermes), '#tableau-lots-fermes', '#pag-fermes', '#ml-n-fermes',
                 admin ? 'Aucun lot fermé.' : 'Aucun lot fermé à votre nom.']];
  if (admin) tabs.unshift(['autres', lotsAutres(), l => filtrerAssigne(filtrerOp(l, etat.filtreLots.autres), etat.filtreLots.assigne),
                           '#tableau-lots-autres', '#pag-autres', '#ml-n-autres', 'Aucun lot ouvert par une autre personne.']);
  for (const [cle, tous, filtrer, table, pag, compteur, vide] of tabs) {
    const liste = filtrer(tous);
    $(table)._total = totalLots(liste, { 5: 'lignes', 6: 'valides' });
    remplirLots(table.slice(1), pageDe(liste, cle), false, liste.length < tous.length ? 'Aucun lot pour ce filtre.' : vide);
    paginer($(pag), liste.length, cle, dessinerListesLots);
    $(compteur).textContent = liste.length === tous.length ? String(tous.length) : `${liste.length} sur ${tous.length}`;
  }
  // Le compteur de l'onglet dit combien il y en a sans avoir à l'ouvrir.
  $('#ong-miens').textContent = `Mes lots (${lotsMiens().length})`;
  $('#ong-autres').textContent = `Tous les lots ouverts (${lotsAutres().length})`;
  $('#ong-fermes').textContent = `${admin ? 'Fermés' : 'Mes lots fermés'} (${lotsFermes().length})`;
}
function montrerOngletLots(panneau) {
  $(`#onglets-lots sidp-primary-tab[aria-controls="${panneau}"]`)?.click();
}

// ---------------------------------------------------------------- nouveau lot, réassignation (v4.4)
// Comités où l'on peut saisir : collectes actives. Le dernier comité utilisé est proposé en premier.
const libelleComite = c => `${c.op.code} · ${nomComite(c)}`;
// v6 : numéro à l'échelle de l'objet (REF41-L008), le comité n'y figure plus.
function nomLotPour(c) { return nomLotObjet(c.op); }
// v6 : nouveau lot depuis l'objet (ou depuis un comité, qui est alors présélectionné).
function ouvrirNouveauLot(op, comite) {
  op = op || etat.operation;
  etat.nlObjet = op;
  $('#nl-sous-titre').textContent = `${op.code} · numéro attribué automatiquement : ${nomLotObjet(op)}`;
  $('#nl-titre').value = '';
  $('#nl-titre').error = '';
  const cols = collectesDe(op).filter(c => c.statut === 'Active');
  remplirSelect($('#nl-comite'), [{ value: '', label: 'Aucun comité', selected: !comite },
    ...cols.map(c => ({ value: c.id, label: nomComite(c), selected: c === comite }))]);
  // L'opérateur crée pour lui-même ; l'administrateur peut assigner quelqu'un d'autre.
  remplirSelect($('#nl-assigne'), PERSONNES_LOTS.map(q => ({ value: q, label: q === MOI ? `${q} (moi)` : q, selected: q === MOI })));
  $('#nl-assigne').hidden = !estAdmin();
  majResumeNouveauLot();
  $('#modale-nouveau-lot').show();
  setTimeout(() => $('#nl-titre').focus(), 200);
}
function majResumeNouveauLot() {
  const qui = estAdmin() ? ($('#nl-assigne').value || MOI) : MOI;
  $('#nl-resume').textContent = qui === MOI ? 'Le lot vous est assigné : vous passez directement à la saisie.' : `Le lot sera assigné à ${qui}.`;
  $('#nl-creer').textContent = qui === MOI ? 'Créer et saisir' : 'Créer le lot';
}
function creerNouveauLot() {
  const op = etat.nlObjet;
  const titre = ($('#nl-titre').value || '').trim();
  $('#nl-titre').error = titre ? '' : 'Obligatoire';
  if (!op || !titre) return;
  const c = COLLECTES.find(x => x.id === $('#nl-comite').value) || null;
  const qui = estAdmin() ? ($('#nl-assigne').value || MOI) : MOI;
  const l = { id: nomLotObjet(op), col: c?.id || null, objet: op, titre, op: qui, creePar: MOI, feuilles: 1, lignes: 0, valides: 0,
              statut: 'Ouvert', date: courte(AUJOURDHUI) };
  LOTS.push(l);
  $('#modale-nouveau-lot').close('creer');
  if (qui === MOI) {
    etat.depuisMesLots = false;
    ouvrirLot(l);
    annoncer(`Lot ${l.id} créé. Prêt à la saisie.`);
  } else {
    redessinerLots();
    annoncer(`Lot ${l.id} créé et assigné à ${qui}.`);
  }
}
// Redessine la liste de lots affichée (fiche objet ou fiche comité).
function redessinerLots() {
  const vue = document.querySelector('.vue.active')?.id.replace('vue-', '');
  if (vue === 'operation') dessinerOperation();
  else if (vue === 'collecte') dessinerLots(etat.collecte, true);
  else if (vue === 'lots') dessinerMesLots();
}
// v6.6 : lot créé d'office depuis la liste (« Reprendre la saisie » sans lot ouvert à mon nom) : titre provisoire.
function creerLotDirect(op, comite) {
  const t = new Date();
  // Un seul comité (initiative, ou objet à comité unique) : le lot lui est rattaché ; sinon, sans comité.
  const cols = collectesDe(op);
  const l = { id: nomLotObjet(op), col: comite ? comite.id : cols.length === 1 ? cols[0].id : null, objet: op, titre: `Saisie du ${String(t.getDate()).padStart(2, '0')}.${String(t.getMonth() + 1).padStart(2, '0')}`,
              op: MOI, creePar: MOI, feuilles: 1, lignes: 0, valides: 0, statut: 'Ouvert', date: courte(AUJOURDHUI) };
  LOTS.push(l);
  annoncer(`Lot ${l.id} créé à votre nom.`);
  return l;
}
// v6 : droits sur les lots. Opérateur : créer et fermer ses lots. Administrateur : réassigner et supprimer.
function fermerLot(l) {
  confirmer({
    titre: `Fermer le lot ${l.id} ?`, texte: 'Plus aucune signature ne pourra y être saisie. Seul un administrateur pourra le rouvrir.',
    libelle: 'Fermer le lot', action: () => { l.statut = 'Fermé'; redessinerLots(); annoncer(`Lot ${l.id} fermé.`); },
  });
}
function supprimerLot(l) {
  confirmer({
    titre: `Supprimer le lot ${l.id} ?`,
    texte: `« ${l.titre || l.id} » et ses ${mille(l.lignes)} signature${l.lignes > 1 ? 's' : ''} saisie${l.lignes > 1 ? 's' : ''} seront supprimés. Cette action est définitive.`,
    libelle: 'Supprimer', action: () => { LOTS.splice(LOTS.indexOf(l), 1); redessinerLots(); annoncer(`Lot ${l.id} supprimé.`); },
  });
}
// Actions d'un lot selon la personne connectée (même règle partout).
function actionsLot(l) {
  const a = td('', 'cellule-actions');
  const systeme = lotSysteme(l), ouvert = l.statut === 'Ouvert', mien = l.op === MOI;
  if (!systeme && ouvert && mien) {
    a.appendChild(boutonIcone('edit_note', `Saisir dans ${l.id}`, () => ouvrirLot(l)));
    a.appendChild(boutonIcone('lock', `Fermer ${l.id}`, () => fermerLot(l)));
  }
  if (estAdmin() && !systeme) {
    if (ouvert) a.appendChild(boutonIcone('person_edit', `Réassigner ${l.id}`, () => ouvrirReassigner(l)));
    a.appendChild(boutonIcone('delete', `Supprimer ${l.id}`, () => supprimerLot(l)));
  }
  if (!a.childNodes.length) a.appendChild(el('span', 'espace-icone'));
  return a;
}
function ouvrirReassigner(l) {
  etat.aReassigner = l;
  $('#ra-titre').textContent = `Réassigner ${l.id}`;
  const cl = collecteDuLot(l);
  $('#ra-sous-titre').textContent = `${objetDuLot(l)?.code || ''}${cl ? ' · ' + nomComite(cl) : ' · sans comité'} · assigné à ${l.op}`;
  remplirSelect($('#ra-assigne'), PERSONNES_LOTS.filter(q => q !== l.op)
    .map((q, i) => ({ value: q, label: q === MOI ? `${q} (moi)` : q, selected: i === 0 })));
  $('#modale-reassigner').show();
}
function reassigner() {
  const l = etat.aReassigner, qui = $('#ra-assigne').value;
  if (!l || !qui) return;
  const avant = l.op;
  l.op = qui;
  $('#modale-reassigner').close('valider');
  redessinerLots();
  annoncer(`Lot ${l.id} réassigné de ${avant} à ${qui === MOI ? 'vous' : qui}.`);
}

// ---------------------------------------------------------------- indicateurs (administrateur, tableau de bord)
// Seulement ce qui demande une action. Un clic ouvre la liste concernée (opérations filtrées, personnes, lots).
// À zéro, l'indicateur reste visible mais n'est plus cliquable.
function dessinerKpis() {
  const zone = $('#kpis');
  if (!zone) return;
  zone.hidden = !estAdmin();
  if (zone.hidden) return;
  const actives = COLLECTES.filter(c => c.statut === 'Active');
  const proches = OPERATIONS.filter(o => o.statut === 'Active').filter(o => { const j = joursRestants(o); return j >= 0 && j <= 14; });
  const sans = actives.filter(c => !c.personnes.some(x => x.role === 'mandataire'));
  const icare = aTraiterIcare();
  const autres = lotsAutres();
  const filtrer = (libelle, liste) => () => {
    const ops = new Set(liste.map(x => x.op || x));
    etat.filtreAlerte = { libelle, ops };
    for (const o of ops) etat.deplies.add(o.id);
    montrer('collectes');
  };
  const items = [
    { icone: 'hourglass_bottom', ton: 'warning', n: proches.length, libelle: 'Fin de récolte dans 14 jours', aller: filtrer('Fin dans 14 jours', proches) },
    { icone: 'person_off', ton: 'error', n: sans.length, libelle: sans.length > 1 ? 'Comités sans mandataire' : 'Comité sans mandataire',
      aller: filtrer('Sans mandataire', sans) },
    { icone: 'person_alert', ton: 'warning', n: icare.length, libelle: icare.length > 1 ? 'Changements ICARE' : 'Changement ICARE',
      aller: () => { etat.filtreRole = 'icare'; poserSelect($('#filtre-role'), 'icare'); montrer('personnes'); } },
    { icone: 'inventory_2', ton: 'info', n: autres.length, libelle: 'Lots ouverts par les autres',
      aller: () => { montrerOngletLots('panneau-autres'); $('#onglets-lots').scrollIntoView({ block: 'start' }); } },
  ];
  zone.textContent = '';
  for (const k of items) {
    const b = el('button', 'kpi' + (k.n ? ' ' + k.ton : ' calme'));
    b.type = 'button';
    b.disabled = !k.n;
    b.title = k.n ? `${k.libelle} : afficher` : `${k.libelle} : rien à traiter`;
    const haut = el('span', 'kpi-haut');
    haut.append(el('sidp-icon', '', k.n ? k.icone : 'check_circle'), el('span', 'kpi-nombre', mille(k.n)));
    b.append(haut, el('span', 'kpi-libelle', k.libelle));
    if (k.n) b.addEventListener('click', k.aller);
    zone.appendChild(b);
  }
}

// ---------------------------------------------------------------- rôle simulé (démo)
function changerProfil(role, silencieux) {
  etat.role = role;
  MOI = PERSONNES_ROLE[role];
  try { localStorage.setItem('cos-v6-role', role); } catch (e) { /* stockage indisponible : rôle en mémoire */ }
  document.body.classList.toggle('role-admin', role === 'admin');
  const libelle = role === 'admin' ? `Administrateur·rice · ${MOI}` : `Opérateur·rice · ${MOI}`;
  $('#btn-profil').title = `Profil : ${libelle} (changer de rôle)`;
  etat.dernierLot = null;
  etat.filtreAlerte = null;
  etat.filtreLots = { autres: '', assigne: '', fermes: '' };
  etat.pageLots = { autres: 0, fermes: 0, comite: 0 };
  // Même page d'accueil pour tous : le tableau de bord, dont le contenu suit la personne.
  // v6 : pas de tableau de bord ; on arrive sur la liste du premier type.
  etat.filtreType = etat.filtreType || 'IN';
  montrer('collectes');
  if (!silencieux) annoncer(`Connecté·e comme ${MOI} (${role === 'admin' ? 'administrateur·rice' : 'opérateur·rice'})`);
}

// ---------------------------------------------------------------- branchements

Promise.all(['sidp-list-item', 'sidp-radio', 'sidp-text-field', 'sidp-chip', 'sidp-switch']
  .map(t => customElements.whenDefined(t))).then(() => {

  // Depuis le menu, on repart d'une liste sans filtre d'alerte.
  $$('sidp-list-item[data-vue]').forEach(item => item.addEventListener('click', () => {
    if (item.dataset.vue === 'collectes') { etat.filtreAlerte = null; etat.filtreType = item.dataset.type || ''; etat.filtreStatutOp = 'Active'; }
    montrer(item.dataset.vue);
  }));
  // Version : voir le bandeau (js/versions.js).
  $$('[data-aller]').forEach(e => e.addEventListener('click', ev => { ev.preventDefault(); montrer(e.dataset.aller); }));

  $('#btn-questions').addEventListener('click', () => {
    const on = document.body.classList.toggle('questions');
    annoncer(on ? 'Questions ouvertes de l\'atelier affichées.' : 'Questions ouvertes masquées.');
  });

  // Collectes
  // Pas de recherche sur la liste des opérations (une dizaine au plus).
  // v5.1 : puces de statut, un seul filtre actif à la fois.
  $$('#filtres-statut-op sidp-chip').forEach(ch => ch.addEventListener('click', () => {
    etat.filtreStatutOp = ch.dataset.statut;
    requestAnimationFrame(() => dessinerCollectes());
  }));
  // Tout déplier ou tout replier ; les chevrons restent utilisables ligne par ligne.
  $('#tout-deplier').addEventListener('change', () => {
    etat.deplies.clear();
    if ($('#tout-deplier').selected) for (const o of OPERATIONS) etat.deplies.add(o.id);
    dessinerCollectes();
  });
  $('#btn-creer').addEventListener('click', () => { etat.edition = null; montrer('creation'); });
  // Encart « À traiter » retiré de l'accueil.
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

  $('#f-publication').addEventListener('input', majFormulaire);
  $('#f-publication').addEventListener('change', majFormulaire);
  $('#f-fin').addEventListener('input', finModifiee);
  $('#f-fin').addEventListener('change', finModifiee);
  $('#f-seuil').addEventListener('input', seuilModifie);
  $('#f-seuil').addEventListener('change', seuilModifie);
  $('#f-fin-retablir').addEventListener('click', () => { etat.brouillon.finManuelle = false; majFormulaire(); });
  $('#f-seuil-retablir').addEventListener('click', () => { etat.brouillon.seuilManuel = false; majFormulaire(); });
  $('#btn-premier-comite').addEventListener('click', () => ajouterCollecte(etat.operation));
  $('#btn-texte').addEventListener('click', () => { montrerTexte(true); $('#f-texte').focus(); });
  $('#btn-supprimer-collecte').addEventListener('click', () => supprimerCollecte());
  $('#cf-annuler').addEventListener('click', () => $('#modale-confirmation').close('annuler'));
  $('#cf-confirmer').addEventListener('click', () => {
    $('#modale-confirmation').close('ok');
    const action = etat.confirmation; etat.confirmation = null;
    action?.();
  });

  $('#btn-personne-form').addEventListener('click', () => ouvrirModalePersonne({ mode: 'creation', contexte: 'collecte' }));

  $('#btn-annuler-creation').addEventListener('click', () => { etat.edition = null; revenir(); });
  $('#btn-modifier-collecte').addEventListener('click', () => modifierComite(etat.collecte));
  $('#btn-modifier-operation').addEventListener('click', () => modifierCollecte(etat.operation));
  $('#btn-fao-operation').addEventListener('click', () => ouvrirAvisOperation(etat.operation));
  $('#btn-ajouter-collecte').addEventListener('click', () => {
    const op = etat.operation;
    if (unique(op.type) && collectesDe(op).length) ouvrirCollecte(collectesDe(op)[0]); else ajouterCollecte(op);
  });
  $('#btn-mandataire-commun').addEventListener('click', ouvrirMandataireCommun);
  $('#mc-annuler').addEventListener('click', () => $('#modale-mandataire-commun').close('annuler'));
  $('#mc-confirmer').addEventListener('click', () => {
    const op = etat.operation;
    op.mandataireCommun = $('#mc-choix').value;
    $('#modale-mandataire-commun').close('ok');
    dessinerOperation();
    annoncer(`${nomComplet(trouver(op.mandataireCommun))} est le mandataire commun de ${op.code}.`);
  });
  $('#ec-annuler').addEventListener('click', revenir);
  $('#ec-enregistrer').addEventListener('click', enregistrerCollecteComite);
  $('#ec-supprimer').addEventListener('click', () => supprimerCollecteSeule(etat.ec.c));
  $('#ec-source').addEventListener('change', reprendreComite);
  $('#ec-nom').addEventListener('input', majAideNom);
  for (const r of radios('origine-comite')) r.addEventListener('change', () => {
    const existant = valeurRadio('origine-comite') === 'existant';
    $('#ec-source').classList.toggle('masquee', !existant);
    $('#ec-source-aide').classList.toggle('masquee', !existant);
    if (existant) requestAnimationFrame(reprendreComite);
    else { etat.brouillon.personnes = []; dessinerPersonnesForm(); }
  });
  $('#btn-recherche-personnes').addEventListener('click', () => montrer('personnes'));
  const fpj = $('#f-pj');
  fpj.addEventListener('change', () => {
    const f = fpj.files[0]; if (!f) return;
    Object.assign(etat.brouillon, { pdf: f.name, pdfTaille: f.size }); majPieceJointe();
  });
  $('#depot-retirer').addEventListener('click', () => { Object.assign(etat.brouillon, { pdf: '', pdfTaille: 0 }); fpj.value = ''; majPieceJointe(); });
  $('#depot-nom').addEventListener('click', e => e.preventDefault());
  $('#btn-ajouter-objet').addEventListener('click', () => {
    const libelle = ($('#f-objet-libelle').value || '').trim();
    if (!libelle) { $('#f-objet-libelle').error = 'Saisissez l\'objet'; return; }
    $('#f-objet-libelle').error = '';
    etat.brouillon.objets.push({ id: 'o' + Date.now(), portee: $('#f-objet-portee').value || 'CAN', libelle });
    $('#f-objet-libelle').value = '';
    dessinerObjetsForm();
  });
  $('#btn-enregistrer').addEventListener('click', enregistrerCollecte);

  // Avis FAO
  $('#fao-fermer').addEventListener('click', () => $('#modale-fao').close('fermer'));
  $('#fao-copier').addEventListener('click', async () => {
    const texte = [...$('#avis-fao').children].map(n => n.textContent).join('\n\n');
    try { await navigator.clipboard.writeText(texte); annoncer('Texte de l\'avis copié.'); }
    catch { annoncer('Copie refusée par le navigateur : sélectionnez le texte à la main.'); }
  });

  // Détail
  const ml = $('#modale-lot');
  // v6 : depuis le comité, le même « Nouveau lot » que l'objet, comité présélectionné.
  $('#btn-creer-lot').addEventListener('click', () => ouvrirNouveauLot(etat.collecte.op, etat.collecte));
  $('#btn-o-nouveau-lot').addEventListener('click', () => ouvrirNouveauLot(etat.operation));
  if (false) $('#btn-creer-lot').addEventListener('click', () => {
    $('#m-nom-lot').value = nomNouveauLot();
    // v4.4 : l'opérateur crée pour lui-même ; l'administrateur choisit la personne assignée.
    remplirSelect($('#m-operateur'), (estAdmin() ? PERSONNES_LOTS : [MOI]).map(q => ({ value: q, label: q === MOI ? `${q} (moi)` : q, selected: q === MOI })));
    $('#m-operateur').toggleAttribute('disabled', !estAdmin());
    ml.show();
  });
  $('#m-annuler').addEventListener('click', () => ml.close('annuler'));
  $('#m-creer').addEventListener('click', () => {
    const l = { id: nomNouveauLot(), col: etat.collecte.id, objet: etat.collecte.op, titre: '', op: $('#m-operateur').value || MOI, creePar: MOI,
                feuilles: 1, lignes: 0, valides: 0, statut: 'Ouvert', date: '15.12.2026' };
    LOTS.push(l);
    ml.close('creer');
    if (l.op !== MOI) { dessinerLots(etat.collecte); annoncer(`Lot ${l.id} créé et assigné à ${l.op}.`); return; }
    ouvrirLot(l);
    annoncer(`Lot ${l.id} créé. Feuille 1 prête à la saisie.`);
  });
  $('#btn-desactiver').addEventListener('click', () => {
    const c = etat.collecte;
    c.op.statut = c.op.statut === 'Désactivée' ? 'Active' : 'Désactivée';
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
  $('#pp-annuler').addEventListener('click', revenir);
  $('#pp-enregistrer').addEventListener('click', ppEnregistrer);
  $('#btn-rattacher-fiche').addEventListener('click', () => ouvrirRattacher(etat.personne));
  $('#btn-rafraichir-icare').addEventListener('click', () => annoncer('Données ICARE relues (prototype : aucun changement).'));
  for (const id of ['#np-r-nom', '#np-r-prenom', '#np-r-naissance']) $(id).addEventListener('input', chercherNouvelle);
  $('#np-recherche-champs').addEventListener('keydown', e => {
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
    else if (e.key === 'Escape') { effacer(); $('#r-naissance').focus(); }
  });
  $('#btn-annuler-ligne').addEventListener('click', annulerDerniereLigne);
  // v6.7 : renommer le lot (titre provisoire d'un lot créé d'office, ou correction).
  $('#btn-renommer-lot').addEventListener('click', () => {
    $('#rn-titre').value = etat.lot.titre || ''; $('#rn-titre').error = '';
    $('#rn-sous-titre').textContent = `Lot ${etat.lot.id}`;
    $('#modale-renommer').show();
    setTimeout(() => $('#rn-titre').focus(), 200);
  });
  $('#rn-annuler').addEventListener('click', () => $('#modale-renommer').close('annuler'));
  $('#rn-valider').addEventListener('click', () => {
    const t = ($('#rn-titre').value || '').trim();
    if (!t) { $('#rn-titre').error = 'Obligatoire'; return; }
    etat.lot.titre = t;
    $('#modale-renommer').close('ok');
    entrerSaisie();
    annoncer(`Lot ${etat.lot.id} renommé.`);
  });
  $('#btn-fermer-lot').addEventListener('click', () => confirmer({
    titre: `Fermer le lot ${etat.lot.id} ?`, texte: 'Plus aucune ligne ne pourra être saisie. Seul un administrateur pourra le rouvrir.',
    libelle: 'Fermer le lot',
    action: () => { etat.lot.statut = 'Fermé'; annoncer(`Lot ${etat.lot.id} fermé.`); cibleRetour('saisie').aller(); },
  }));

  const fenetreBasse = matchMedia('(max-height: 720px)');
  const densite = () => $$('#tableau-collectes, #tableau-lots, #tableau-mes-lots, #tableau-annuaire')
    .forEach(t => t.classList.toggle('dense', fenetreBasse.matches));
  fenetreBasse.addEventListener('change', densite);
  densite();

  // v4.4 : nouveau lot et réassignation depuis le tableau de bord.
  $$('[data-nouveau-lot]').forEach(b => b.addEventListener('click', () => ouvrirNouveauLot(etat.operation || OPERATIONS[0])));
  $('#nl-annuler').addEventListener('click', () => $('#modale-nouveau-lot').close('annuler'));
  $('#nl-creer').addEventListener('click', creerNouveauLot);
  $('#nl-assigne').addEventListener('change', () => majResumeNouveauLot());
  $('#ra-annuler').addEventListener('click', () => $('#modale-reassigner').close('annuler'));
  $('#ra-valider').addEventListener('click', reassigner);

  // v4.3 : listes de lots filtrables ; un nouveau filtre repart de la première page.
  for (const [cle, id] of [['autres', '#filtre-op-autres'], ['fermes', '#filtre-op-fermes'], ['assigne', '#filtre-assigne-autres']]) {
    $(id).addEventListener('change', () => {
      const v = $(id).value || '';
      if (v === etat.filtreLots[cle]) return;
      etat.filtreLots[cle] = v; etat.pageLots[cle === 'assigne' ? 'autres' : cle] = 0; dessinerListesLots();
    });
  }
  // Rôle simulé, depuis le menu du profil.
  $$('#menu-profil sidp-menu-item').forEach(it => it.addEventListener('click', () => {
    $('#menu-profil').open = false;
    changerProfil(it.dataset.role);
  }));

  // v4.4 : tableau de bord pour tous ; rôle simulé (menu du profil ou ?role=admin).
  let role = 'operateur';
  try { role = new URLSearchParams(location.search).get('role') || localStorage.getItem('cos-v6-role') || 'operateur'; } catch (e) { /* rien */ }
  changerProfil(role in PERSONNES_ROLE ? role : 'operateur', true);
});
