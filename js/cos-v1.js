// COS - prototype de co-conception. Toutes les données sont fictives.

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const mille = v => v.toLocaleString('fr-CH').replace(/[  ]/g, '’');
const sansAccent = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// ---------------------------------------------------------------- données

const PORTEES = { FED: 'Fédérale', CAN: 'Cantonale', COM: 'Communale', ICOM: 'Intercommunale' };
const TYPES = { IN: 'Initiative', REF: 'Référendum', POS: 'Prise de position', CAND: 'Liste de candidatures' };
const STATUTS = {
  'Actif':          { ton: 'success', icone: 'check_circle' },
  'En préparation': { ton: 'warning', icone: 'schedule' },
  'Désactivé':      { ton: 'neutre',  icone: 'block' },
  'Clôturé':        { ton: 'info',    icone: 'inventory' },
};

const CONTROLES = [
  { id: 'IN203', code: 'IN 203', type: 'IN', portee: 'CAN',
    intitule: '« Pour des préaux ouverts le soir »', debut: '02.11.2026', fin: '02.03.2027',
    min: 5500, valides: 3214, rejets: 88, refus: 41, doublons: 17, ajouts: 3,
    statut: 'Actif', comite: 9 },
  { id: 'REF41', code: 'REF 41', type: 'REF', portee: 'CAN',
    intitule: 'Contre la loi L 13542 sur la mobilité douce', debut: '16.11.2026', fin: '28.12.2026',
    min: 2750, valides: 2980, rejets: 54, refus: 22, doublons: 9, ajouts: 1,
    statut: 'Actif', comite: 2 },
  { id: 'INF12', code: 'IN FED 12', type: 'IN', portee: 'FED',
    intitule: '« Pour une alimentation de proximité »', debut: '05.05.2026', fin: '05.11.2027',
    min: null, valides: 1120, rejets: 31, refus: 12, doublons: 4, ajouts: 0,
    statut: 'Actif', comite: 14 },
  { id: 'POS07', code: 'POS 07', type: 'POS', portee: 'CAN',
    intitule: 'Votation cantonale du 7 mars 2027, objet 2', debut: '04.01.2027', fin: '25.01.2027',
    min: 50, valides: 0, rejets: 0, refus: 0, doublons: 0, ajouts: 0,
    statut: 'En préparation', comite: 2 },
  { id: 'CAND04', code: 'CAND 04', type: 'CAND', portee: 'COM', commune: 'Vernier',
    intitule: 'Conseil municipal de Vernier 2027, liste 4', debut: '01.09.2026', fin: '30.09.2026',
    min: 50, valides: 61, rejets: 2, refus: 3, doublons: 0, ajouts: 0,
    statut: 'Désactivé', comite: 2 },
];

const LOTS = [
  { id: 'IN203-L001', ctl: 'IN203', op: 'Marc D.',   feuilles: 40, lignes: 512, valides: 471, statut: 'Fermé',  date: '04.11.2026' },
  { id: 'IN203-L002', ctl: 'IN203', op: 'Sophie L.', feuilles: 38, lignes: 498, valides: 462, statut: 'Fermé',  date: '05.11.2026' },
  { id: 'IN203-L003', ctl: 'IN203', op: 'Nadia R.',  feuilles: 41, lignes: 530, valides: 489, statut: 'Fermé',  date: '12.11.2026' },
  { id: 'IN203-L004', ctl: 'IN203', op: 'Marc D.',   feuilles: 45, lignes: 601, valides: 556, statut: 'Fermé',  date: '19.11.2026' },
  { id: 'IN203-L005', ctl: 'IN203', op: 'Sophie L.', feuilles: 44, lignes: 588, valides: 541, statut: 'Fermé',  date: '26.11.2026' },
  { id: 'IN203-L006', ctl: 'IN203', op: 'Marc D.',   feuilles: 39, lignes: 515, valides: 478, statut: 'Ouvert', date: '03.12.2026' },
  { id: 'IN203-L007', ctl: 'IN203', op: 'Nadia R.',  feuilles: 2,  lignes: 23,  valides: 21,  statut: 'Ouvert', date: '10.12.2026' },
  { id: 'REF41-L001', ctl: 'REF41', op: 'Nadia R.',  feuilles: 35, lignes: 455, valides: 421, statut: 'Ouvert', date: '08.12.2026' },
];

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
  ['Ducret', 'Pierre', '22.02.1947', 'Rue du Marché 41', 'Carouge', 'SR'],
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
].map(([nom, prenom, naissance, adresse, commune, statut], i) =>
  ({ id: 'p' + i, nom, prenom, naissance, adresse, commune, statut }));

// Personnes ayant déjà signé IN 203 : leur ligne sera un doublon.
const DEJA_SIGNE = { p2: 'lot IN203-L003, feuille 2', p11: 'lot IN203-L005, feuille 17' };

const COMITE_INITIAL = [
  ['Laure', 'Perrin', 'Rue de Lyon 18, 1203 Genève'],
  ['Hugo', 'Sauthier', 'Chemin Galiffe 5, 1201 Genève'],
  ['Inès', 'Blanc', 'Route de Frontenex 61, 1207 Genève'],
];

// ---------------------------------------------------------------- état

const etat = {
  filtre: '',
  controle: CONTROLES[0],
  lot: null,
  feuille: 3,
  lignes: [],
  resultats: [],
  actif: -1,
  choix: null,
  comite: COMITE_INITIAL.map(([prenom, nom, adresse]) => ({ prenom, nom, adresse })),
};

// ---------------------------------------------------------------- outils

function statutPill(libelle) {
  const s = STATUTS[libelle] || { ton: 'neutre', icone: 'circle' };
  const span = document.createElement('span');
  span.className = 'statut ' + s.ton;
  const ic = document.createElement('sidp-icon'); ic.textContent = s.icone;
  span.append(ic, libelle);
  return span;
}

function pill(ton, icone, libelle) {
  const span = document.createElement('span');
  span.className = 'statut ' + ton;
  const ic = document.createElement('sidp-icon'); ic.textContent = icone;
  span.append(ic, libelle);
  return span;
}

function td(contenu, classe) {
  const c = document.createElement('td');
  if (classe) c.className = classe;
  if (contenu instanceof Node) c.appendChild(contenu); else c.textContent = contenu ?? '';
  return c;
}

function boutonIcone(icone, titre, action) {
  const b = document.createElement('sidp-icon-button');
  b.title = titre;
  const ic = document.createElement('sidp-icon'); ic.textContent = icone;
  b.appendChild(ic);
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
function texteFil(el, texte) {
  const n = [...el.childNodes].find(x => x.nodeType === Node.TEXT_NODE && x.textContent.trim());
  if (n) n.textContent = texte; else el.prepend(texte);
}

// sidp-radio vide value (et l'attribut reflété) quand il n'est pas coché :
// la valeur d'origine vit dans initialValue. On sélectionne donc par le nom seul.
const radios = nom => $$('sidp-radio').filter(r => r.name === nom);
const valeurRadio = nom => radios(nom).find(r => r.checked)?.initialValue;
function poserRadio(nom, valeur) {
  for (const r of radios(nom)) r.checked = r.initialValue === valeur;
}

// ---------------------------------------------------------------- navigation

// La saisie garde l'entrée du tiroir d'où l'on vient (Contrôles ou Mes lots).
const RANG_TIROIR = { controles: 0, creation: 0, controle: 0, lots: 1 };

function montrer(vue) {
  for (const s of $$('.vue')) s.classList.toggle('active', s.id === 'vue-' + vue);
  if (vue in RANG_TIROIR) $$('sidp-list-item').forEach((item, i) => item.toggleAttribute('selected', i === RANG_TIROIR[vue]));
  document.querySelector('main')?.scrollTo?.(0, 0);
  window.scrollTo(0, 0);
  if (vue === 'controles') dessinerControles();
  if (vue === 'controle') dessinerControle();
  if (vue === 'lots') dessinerMesLots();
  if (vue === 'creation') preparerCreation();
  if (vue === 'saisie') entrerSaisie();
}

// ---------------------------------------------------------------- contrôles

function dessinerControles() {
  const tb = $('#tableau-controles tbody');
  tb.textContent = '';
  const visibles = CONTROLES.filter(c => !etat.filtre || c.statut === etat.filtre);
  for (const c of visibles) {
    const tr = document.createElement('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => { etat.controle = c; montrer('controle'); });

    const type = document.createElement('span'); type.className = 'type'; type.textContent = c.type;
    type.title = TYPES[c.type];
    tr.append(td(type), td(PORTEES[c.portee] + (c.commune ? ' (' + c.commune + ')' : '')));

    const intitule = document.createElement('span');
    intitule.innerHTML = '<strong class="code"></strong> ';
    intitule.firstChild.textContent = c.code;
    intitule.append(c.intitule);
    tr.append(td(intitule, 'texte'), td(c.debut + ' au ' + c.fin));

    const av = document.createElement('div'); av.className = 'avancement';
    const txt = document.createElement('span');
    txt.textContent = c.min ? `${mille(c.valides)} / ${mille(c.min)}` : `${mille(c.valides)} (fédéral)`;
    av.appendChild(txt);
    if (c.min) {
      const p = document.createElement('sidp-linear-progress');
      p.setAttribute('value', Math.min(1, c.valides / c.min).toFixed(2));
      av.appendChild(p);
    }
    tr.append(td(av), td(statutPill(c.statut)));

    const actions = td('', 'cellule-actions');
    actions.appendChild(boutonIcone('manage_search', 'Ouvrir ce contrôle', () => { etat.controle = c; montrer('controle'); }));
    tr.appendChild(actions);
    tb.appendChild(tr);
  }
  $('#resume-controles').textContent = visibles.length + (visibles.length > 1 ? ' contrôles' : ' contrôle');
}

// ---------------------------------------------------------------- création

function regleComite(type, portee) {
  if (type === 'IN') {
    if (portee === 'FED') return { libelle: 'membres', cible: '7 à 27', min: 7, max: 27,
      aide: 'Comité d\'initiative fédéral : entre 7 et 27 personnes, sans contrôle des droits politiques.' };
    if (portee === 'CAN') return { libelle: 'membres', cible: '9', min: 9, max: 9,
      aide: 'Les 9 électeurs autorisés à retirer l\'initiative : prénom, nom et adresse complète. Leurs droits politiques sont contrôlés.' };
    return { libelle: 'membres', cible: '5', min: 5, max: 5,
      aide: 'Comité d\'initiative communal : 5 personnes, droits politiques contrôlés.' };
  }
  if (type === 'REF') return { libelle: 'comités', cible: '1 ou plus', min: 1, max: 99,
    aide: 'Un ou plusieurs comités référendaires : nom et adresse. Au niveau fédéral, chacun est listé.' };
  return { libelle: 'personnes', cible: '2', min: 2, max: 2,
    aide: 'Un mandataire et son remplaçant, avec leur adresse. Lien avec l\'application ROP.' };
}

function preparerCreation() {
  const type = valeurRadio('type') || 'IN';
  const portee = valeurRadio('portee') || 'CAN';
  for (const el of $$('[data-pour]')) el.hidden = el.dataset.pour !== type;
  $('#champ-commune').hidden = !(portee === 'COM' || portee === 'ICOM');

  const min = $('#f-minimum');
  if (portee === 'FED') {
    min.readonly = true; min.value = '';
    min.supportingText = 'Sans objet : le décompte fédéral est tenu par la Chancellerie fédérale';
  } else {
    min.readonly = false;
    min.supportingText = (type === 'POS' || type === 'CAND')
      ? 'Selon la taille de la commune (Genève : 50)'
      : 'Pourcentage du corps électoral, défini une fois par an';
  }

  const regle = regleComite(type, portee);
  $('#aide-comite').textContent = regle.aide;
  $('#btn-membre').textContent = type === 'REF' ? 'Ajouter un comité' : (type === 'IN' ? 'Ajouter un membre' : 'Ajouter une personne');
  const n = etat.comite.length;
  const compteur = $('#compteur-comite');
  compteur.textContent = `${n} / ${regle.cible}`;
  compteur.classList.toggle('complet', n >= regle.min && n <= regle.max);

  const tb = $('#tableau-comite tbody');
  tb.textContent = '';
  etat.comite.forEach((m, i) => {
    const tr = document.createElement('tr');
    tr.append(td(m.prenom), td(m.nom), td(m.adresse));
    const a = td('', 'cellule-actions');
    a.appendChild(boutonIcone('delete', 'Retirer', () => { etat.comite.splice(i, 1); preparerCreation(); }));
    tr.appendChild(a);
    tb.appendChild(tr);
  });
}

function enregistrerControle() {
  const champ = $('#f-intitule');
  const intitule = (champ.value || '').trim();
  if (!intitule) { champ.error = 'Saisissez l\'intitulé'; champ.focus(); return; }
  champ.error = '';
  const type = valeurRadio('type'), portee = valeurRadio('portee');
  const num = 200 + CONTROLES.length * 3;
  const c = {
    id: type + num, code: `${type} ${num}`, type, portee, intitule,
    debut: '15.12.2026', fin: '15.04.2027', min: portee === 'FED' ? null : Number($('#f-minimum').value) || 5500,
    valides: 0, rejets: 0, refus: 0, doublons: 0, ajouts: 0,
    statut: valeurRadio('activation') === 'auto' ? 'Actif' : 'En préparation', comite: etat.comite.length,
  };
  CONTROLES.unshift(c);
  etat.controle = c;
  champ.value = '';
  montrer('controle');
  annoncer(`Contrôle ${c.code} créé${c.statut === 'Actif' ? ' et ouvert à la saisie' : ''}.`);
}

// ---------------------------------------------------------------- détail

function kpi(icone, libelle, valeur, detail, principal) {
  const d = document.createElement('div');
  d.className = 'carte kpi' + (principal ? ' principal' : '');
  d.innerHTML = '<span class="kpi-label"><sidp-icon></sidp-icon><span></span></span>' +
                '<span class="kpi-valeur"></span><span class="kpi-detail"></span>';
  d.querySelector('sidp-icon').textContent = icone;
  d.querySelector('.kpi-label span').textContent = libelle;
  d.querySelector('.kpi-valeur').textContent = valeur;
  d.querySelector('.kpi-detail').textContent = detail || '';
  return d;
}

function dessinerControle() {
  const c = etat.controle;
  for (const el of $$('.fil-controle')) texteFil(el, c.code);
  $('#d-titre').textContent = `${c.code} ${c.intitule}`;
  const sous = $('#d-sous-titre');
  sous.textContent = `${TYPES[c.type]} · ${PORTEES[c.portee]}${c.commune ? ' (' + c.commune + ')' : ''} · récolte du ${c.debut} au ${c.fin} · `;
  sous.appendChild(statutPill(c.statut));
  $('#btn-desactiver').textContent = c.statut === 'Désactivé' ? 'Réactiver' : 'Désactiver';
  $('#btn-creer-lot').toggleAttribute('disabled', c.statut !== 'Actif');

  const k = $('#kpis');
  k.textContent = '';
  const principal = kpi('check_circle', 'Signatures valides', mille(c.valides),
    c.min ? `sur ${mille(c.min)} requises (${Math.round(c.valides / c.min * 100)} %)` : 'Décompte transmis à la Chancellerie fédérale', true);
  if (c.min) {
    const p = document.createElement('sidp-linear-progress');
    p.setAttribute('value', Math.min(1, c.valides / c.min).toFixed(2));
    principal.appendChild(p);
  }
  k.append(principal,
    kpi('do_not_disturb_on', 'Rejetées', mille(c.rejets), 'Correspondance partielle'),
    kpi('cancel', 'Refusées', mille(c.refus), 'Droits insuffisants ou inconnus'),
    kpi('content_copy', 'Doublons', mille(c.doublons), 'Non comptés'),
    kpi('description', 'Origine', 'Papier', 'Électronique dès la Release 2'));

  const tb = $('#tableau-lots tbody');
  tb.textContent = '';
  for (const l of LOTS.filter(l => l.ctl === c.id)) {
    const tr = document.createElement('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => ouvrirLot(l));
    tr.append(td(l.id), td(l.op), td(String(l.feuilles), 'number'), td(mille(l.lignes), 'number'),
              td(mille(l.valides), 'number'),
              td(l.statut === 'Ouvert' ? pill('info', 'lock_open', 'Ouvert') : pill('neutre', 'lock', 'Fermé')),
              td(l.date));
    const a = td('', 'cellule-actions');
    if (l.statut === 'Ouvert') a.appendChild(boutonIcone('edit_note', 'Reprendre la saisie', () => ouvrirLot(l)));
    else a.appendChild(boutonIcone('lock_open', 'Rouvrir le lot (administrateur)', () => {
      l.statut = 'Ouvert'; dessinerControle(); annoncer(`Lot ${l.id} rouvert.`);
    }));
    tr.appendChild(a);
    tb.appendChild(tr);
  }
  if (!tb.rows.length) {
    const tr = document.createElement('tr');
    const cell = td('Aucun lot pour ce contrôle.'); cell.colSpan = 8;
    tr.appendChild(cell); tb.appendChild(tr);
  }

  const infos = [
    ['Type', TYPES[c.type]], ['Portée', PORTEES[c.portee] + (c.commune ? ' (' + c.commune + ')' : '')],
    ['Intitulé', c.intitule], ['Lancement', c.debut], ['Délai de récolte', c.fin],
    ['Minimum de signatures', c.min ? mille(c.min) : 'Sans objet (fédéral)'],
    [c.type === 'REF' ? 'Comités' : (c.type === 'IN' ? 'Comité d\'initiative' : 'Mandataire et remplaçant'),
     c.comite + (c.type === 'REF' ? ' comités' : ' personnes')],
    ['Publication en ligne', 'Release 2 (eCollecting)'],
  ];
  const dl = $('#d-infos');
  dl.textContent = '';
  for (const [t, v] of infos) {
    const dt = document.createElement('dt'); dt.textContent = t;
    const dd = document.createElement('dd'); dd.textContent = v;
    dl.append(dt, dd);
  }
}

function nomNouveauLot() {
  const c = etat.controle;
  const n = LOTS.filter(l => l.ctl === c.id).length + 1;
  return `${c.id}-L${String(n).padStart(3, '0')}`;
}

function ouvrirLot(l) {
  etat.controle = CONTROLES.find(c => c.id === l.ctl) || etat.controle;
  etat.lot = l;
  etat.feuille = Math.max(1, l.feuilles);
  etat.lignes = l.id === 'IN203-L007' ? lignesExemple() : [];
  montrer('saisie');
}

function lignesExemple() {
  const p = id => REGISTRE.find(x => x.id === id);
  return [
    { personne: p('p0'),  statut: 'Validée' },
    { personne: p('p8'),  statut: 'Validée' },
    { personne: p('p4'),  statut: 'Refusée', motif: 'Droits politiques insuffisants (étranger résident)' },
    { personne: p('p15'), statut: 'Validée' },
  ];
}

// ---------------------------------------------------------------- saisie

const TONS_LIGNE = {
  'Validée': ['success', 'check_circle'], 'Rejetée': ['warning', 'do_not_disturb_on'],
  'Refusée': ['error', 'cancel'], 'Doublon': ['neutre', 'content_copy'], 'Ajoutée': ['info', 'add_circle'],
};

function droits(p) {
  const c = etat.controle;
  if (p.statut === 'ER') {
    return c.portee === 'COM'
      ? { ok: true, texte: 'Oui (droits communaux)' }
      : { ok: false, texte: 'Non : étranger résident, droits communaux seulement' };
  }
  if (p.statut === 'SE' && c.portee === 'COM') return { ok: false, texte: 'Non : Suisse de l\'étranger' };
  return { ok: true, texte: 'Oui' };
}

function entrerSaisie() {
  const c = etat.controle, l = etat.lot;
  for (const el of $$('.fil-controle')) texteFil(el, c.code);
  texteFil($('#fil-lot'), l.id);
  $('#s-contexte').textContent = `${c.code} ${c.intitule} · ${PORTEES[c.portee]} · Lot ${l.id} · ${l.op}`;
  effacer();
  dessinerLignes();
  // Après la fermeture d'une modale, le focus revient à son déclencheur : on attend.
  setTimeout(() => $('#r-nom').focus(), 300);
}

function chercher() {
  const nom = sansAccent(($('#r-nom').value || '').trim());
  const nais = ($('#r-naissance').value || '').trim().replace(/[-/]/g, '.');
  const com = sansAccent(($('#r-commune').value || '').trim());
  const assez = nom.length >= 2 || nais.length >= 2 || com.length >= 2;
  etat.resultats = !assez ? [] : REGISTRE.filter(p =>
    (!nom || sansAccent(p.nom).startsWith(nom) || sansAccent(p.prenom).startsWith(nom)) &&
    (!nais || p.naissance.startsWith(nais)) &&
    (!com || sansAccent(p.commune).startsWith(com))).slice(0, 8);
  etat.actif = etat.resultats.length ? 0 : -1;
  dessinerResultats(assez);
}

function dessinerResultats(assez) {
  const tb = $('#resultats tbody');
  tb.textContent = '';
  etat.resultats.forEach((p, i) => {
    const tr = document.createElement('tr');
    tr.setAttribute('selectable', '');
    tr.classList.toggle('actif', i === etat.actif);
    const d = droits(p);
    const dr = document.createElement('span');
    dr.className = 'droits ' + (d.ok ? 'oui' : 'non');
    const ic = document.createElement('sidp-icon'); ic.textContent = d.ok ? 'check_circle' : 'cancel';
    dr.append(ic, d.texte);
    tr.append(td(p.nom), td(p.prenom), td(p.naissance), td(p.adresse, 'texte'), td(p.commune), td(dr));
    tr.addEventListener('click', () => { etat.actif = i; choisir(); });
    tb.appendChild(tr);
  });
  const vide = $('#resultats-vide');
  vide.textContent = '';
  vide.classList.toggle('masquee', etat.resultats.length > 0);
  if (!assez) { vide.textContent = 'Saisissez au moins deux lettres ou une date de naissance.'; return; }
  if (!etat.resultats.length) {
    const t = document.createElement('span'); t.textContent = 'Aucune personne trouvée dans le registre électoral.';
    const g = document.createElement('span'); g.className = 'groupe';
    const calvin = document.createElement('sidp-button');
    calvin.setAttribute('outlined', ''); calvin.setAttribute('type', 'button'); calvin.setAttribute('icon', 'travel_explore');
    calvin.textContent = 'Interroger Calvin';
    calvin.addEventListener('click', () => choisirInconnu(true));
    const main = document.createElement('sidp-button');
    main.setAttribute('type', 'button'); main.textContent = 'Saisir à la main';
    main.addEventListener('click', () => choisirInconnu(false));
    g.append(calvin, main);
    vide.append(t, g);
  }
}

function deplacer(pas) {
  if (!etat.resultats.length) return;
  etat.actif = (etat.actif + pas + etat.resultats.length) % etat.resultats.length;
  $$('#resultats tbody tr').forEach((tr, i) => tr.classList.toggle('actif', i === etat.actif));
}

function choisir() {
  const p = etat.resultats[etat.actif];
  if (!p) return;
  const d = droits(p);
  const rang = etat.lignes.findIndex(l => l.personne.id === p.id && l.statut === 'Validée');
  const deja = (etat.controle.id === 'IN203' && DEJA_SIGNE[p.id])
    || (rang >= 0 && `cette feuille, ligne ${rang + 1}`);
  etat.choix = { personne: p, doublon: !!deja };
  montrerQualification(`${p.prenom} ${p.nom}`, `${p.naissance} · ${p.adresse}, ${p.commune}`);
  const alerte = $('#q-alerte');
  if (deja) {
    $('#q-alerte-texte').textContent = `Déjà signé dans ce contrôle (${deja}). La ligne sera comptée comme doublon.`;
    alerte.setAttribute('type', 'warning');
    alerte.classList.remove('masquee');
  } else if (!d.ok) {
    $('#q-alerte-texte').textContent = `Droits politiques insuffisants pour ce contrôle : ${d.texte.replace('Non : ', '')}.`;
    alerte.setAttribute('type', 'error');
    alerte.classList.remove('masquee');
  } else alerte.classList.add('masquee');
  poserRadio('qualif', d.ok ? 'validee' : 'refusee');
  majMotif();
  $('#btn-enregistrer-ligne').focus();
}

function choisirInconnu(calvin) {
  const nom = ($('#r-nom').value || '').trim() || 'Inconnu';
  etat.choix = { personne: { nom: nom.charAt(0).toUpperCase() + nom.slice(1), prenom: '', naissance: $('#r-naissance').value || '',
                             commune: $('#r-commune').value || '' }, inconnu: true };
  montrerQualification(etat.choix.personne.nom,
    calvin ? 'Calvin : connue du contrôle des habitants, non inscrite au registre électoral'
           : 'Saisie manuelle : nom, prénom, date de naissance et commune ou pays de résidence');
  const alerte = $('#q-alerte');
  $('#q-alerte-texte').textContent = 'Le motif de refus doit être précis : la Confédération l\'exige.';
  alerte.setAttribute('type', 'info');
  alerte.classList.remove('masquee');
  poserRadio('qualif', 'refusee');
  majMotif();
}

function montrerQualification(titre, detail) {
  const q = $('#q-personne');
  q.textContent = titre;
  const s = document.createElement('span'); s.textContent = detail;
  q.appendChild(s);
  $('#carte-qualification').classList.remove('masquee');
}

function majMotif() {
  $('#q-motif').classList.toggle('masquee', valeurRadio('qualif') !== 'rejetee');
}

function enregistrerLigne() {
  if (!etat.choix) return;
  const q = valeurRadio('qualif');
  let statut = { validee: 'Validée', rejetee: 'Rejetée', refusee: 'Refusée' }[q];
  let motif = '';
  if (q === 'validee' && etat.choix.doublon) { statut = 'Doublon'; motif = 'Déjà signé dans ce contrôle'; }
  if (q === 'rejetee') {
    const sel = $('#q-motif');
    motif = sel.querySelector(`sidp-select-option[value="${sel.value}"]`)?.textContent.trim() || 'Données invalides';
  }
  if (q === 'refusee') motif = etat.choix.inconnu ? 'Non inscrite au registre électoral' : 'Droits politiques insuffisants';
  etat.lignes.push({ personne: etat.choix.personne, statut, motif });

  const c = etat.controle;
  if (statut === 'Validée') { c.valides++; etat.lot.valides++; }
  if (statut === 'Rejetée') c.rejets++;
  if (statut === 'Refusée') c.refus++;
  if (statut === 'Doublon') c.doublons++;
  etat.lot.lignes++;

  effacer();
  dessinerLignes();
  $('#r-nom').focus();
}

function effacer() {
  for (const id of ['#r-nom', '#r-naissance', '#r-commune']) $(id).value = '';
  etat.resultats = []; etat.actif = -1; etat.choix = null;
  $('#carte-qualification').classList.add('masquee');
  dessinerResultats(false);
}

function dessinerLignes() {
  const tb = $('#lignes tbody');
  tb.textContent = '';
  etat.lignes.forEach((l, i) => {
    const tr = document.createElement('tr');
    const [ton, icone] = TONS_LIGNE[l.statut];
    tr.append(td(String(i + 1), 'number'), td(l.personne.nom), td(l.personne.prenom),
              td(l.personne.naissance), td(l.personne.commune), td(pill(ton, icone, l.statut)), td(l.motif || '', 'texte'));
    const a = td('', 'cellule-actions');
    a.appendChild(boutonIcone('delete', 'Supprimer la ligne', () => { etat.lignes.splice(i, 1); dessinerLignes(); }));
    tr.appendChild(a);
    tb.appendChild(tr);
  });
  $('#s-ligne').textContent = 'Ligne ' + (etat.lignes.length + 1);
  $('#t-feuille').textContent = `Feuille ${etat.feuille} du lot ${etat.lot.id}`;
  const n = s => etat.lignes.filter(l => l.statut === s).length;
  $('#t-feuille-resume').textContent = etat.lignes.length
    ? `${etat.lignes.length} lignes · ${n('Validée')} validées` : 'Aucune ligne saisie';
  dessinerCompteurs();
}

function dessinerCompteurs() {
  const n = s => etat.lignes.filter(l => l.statut === s).length;
  const c = etat.controle, l = etat.lot;
  const sections = [
    [`Feuille ${etat.feuille}`, [['Lignes', etat.lignes.length], ['Validées', n('Validée')], ['Rejetées', n('Rejetée')],
                                 ['Refusées', n('Refusée')], ['Doublons', n('Doublon')]]],
    [`Lot ${l.id}`, [['Feuilles', etat.feuille], ['Lignes', mille(l.lignes)], ['Validées', mille(l.valides)]]],
    [`Contrôle ${c.code}`, [['Validées', c.min ? `${mille(c.valides)} / ${mille(c.min)}` : mille(c.valides)],
                            ['Rejetées', mille(c.rejets)], ['Refusées', mille(c.refus)], ['Doublons', mille(c.doublons)],
                            ['Ajoutées', mille(c.ajouts)]]],
  ];
  const aside = $('#compteurs');
  aside.textContent = '';
  for (const [titre, lignes] of sections) {
    const s = document.createElement('section');
    const h = document.createElement('h3'); h.textContent = titre;
    const dl = document.createElement('dl');
    for (const [t, v] of lignes) {
      const dt = document.createElement('dt'); dt.textContent = t;
      const dd = document.createElement('dd'); dd.textContent = v;
      dl.append(dt, dd);
    }
    s.append(h, dl);
    aside.appendChild(s);
  }
}

// ---------------------------------------------------------------- mes lots

function dessinerMesLots() {
  const tb = $('#tableau-mes-lots tbody');
  tb.textContent = '';
  for (const l of LOTS.filter(l => l.op === 'Nadia R.')) {
    const c = CONTROLES.find(x => x.id === l.ctl);
    const tr = document.createElement('tr');
    tr.setAttribute('selectable', '');
    tr.addEventListener('click', () => ouvrirLot(l));
    tr.append(td(l.id), td(`${c.code} ${c.intitule}`), td(String(l.feuilles), 'number'), td(mille(l.lignes), 'number'),
              td(l.statut === 'Ouvert' ? pill('info', 'lock_open', 'Ouvert') : pill('neutre', 'lock', 'Fermé')));
    const a = td('', 'cellule-actions');
    if (l.statut === 'Ouvert') a.appendChild(boutonIcone('edit_note', 'Reprendre la saisie', () => ouvrirLot(l)));
    tr.appendChild(a);
    tb.appendChild(tr);
  }
}

// ---------------------------------------------------------------- branchements

Promise.all(['sidp-list-item', 'sidp-radio', 'sidp-text-field', 'sidp-chip']
  .map(t => customElements.whenDefined(t))).then(() => {

  $$('sidp-list-item[data-vue]').forEach(item =>
    item.addEventListener('click', () => montrer(item.dataset.vue)));
  $$('[data-aller]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); montrer(el.dataset.aller); }));

  $('#btn-questions').addEventListener('click', () => {
    const on = document.body.classList.toggle('questions');
    annoncer(on ? 'Questions ouvertes de l\'atelier affichées.' : 'Questions ouvertes masquées.');
  });

  // Filtres par statut : un seul chip actif à la fois.
  const chips = $$('#filtres-statut sidp-chip');
  chips.forEach(ch => ch.addEventListener('click', () => {
    etat.filtre = ch.dataset.statut;
    requestAnimationFrame(() => chips.forEach(x => { x.selected = x === ch; }));
    dessinerControles();
  }));

  // Création
  $('#btn-creer').addEventListener('click', () => montrer('creation'));
  for (const id of ['#radios-type', '#radios-portee']) {
    $(id).addEventListener('change', preparerCreation);
    $(id).addEventListener('click', () => setTimeout(preparerCreation));
  }
  $('#btn-enregistrer').addEventListener('click', enregistrerControle);
  const mm = $('#modale-membre');
  $('#btn-membre').addEventListener('click', () => mm.show());
  $('#mm-annuler').addEventListener('click', () => mm.close('annuler'));
  $('#mm-ajouter').addEventListener('click', () => {
    const v = id => ($(id).value || '').trim();
    if (!v('#mm-nom')) { $('#mm-nom').error = 'Saisissez le nom'; return; }
    etat.comite.push({ prenom: v('#mm-prenom'), nom: v('#mm-nom'), adresse: v('#mm-adresse') });
    for (const id of ['#mm-prenom', '#mm-nom', '#mm-adresse']) { $(id).value = ''; $(id).error = ''; }
    mm.close('ajouter');
    preparerCreation();
  });

  // Détail
  const ml = $('#modale-lot');
  $('#btn-creer-lot').addEventListener('click', () => { $('#m-nom-lot').value = nomNouveauLot(); ml.show(); });
  $('#m-annuler').addEventListener('click', () => ml.close('annuler'));
  $('#m-creer').addEventListener('click', () => {
    const l = { id: nomNouveauLot(), ctl: etat.controle.id, op: $('#m-operateur').value || 'Nadia R.',
                feuilles: 1, lignes: 0, valides: 0, statut: 'Ouvert', date: '11.12.2026' };
    LOTS.push(l);
    ml.close('creer');
    ouvrirLot(l);
    annoncer(`Lot ${l.id} créé. Feuille 1 prête à la saisie.`);
  });
  $('#btn-desactiver').addEventListener('click', () => {
    const c = etat.controle;
    c.statut = c.statut === 'Désactivé' ? 'Actif' : 'Désactivé';
    dessinerControle();
    annoncer(c.statut === 'Actif' ? `${c.code} réactivé.` : `${c.code} désactivé : plus aucune saisie possible.`);
  });
  $$('.btn-rapport').forEach(b => b.addEventListener('click', () => annoncer('Rapport généré (prototype : aucun fichier).')));

  // Saisie
  for (const id of ['#r-nom', '#r-naissance', '#r-commune']) $(id).addEventListener('input', chercher);
  $('#radios-qualif').addEventListener('change', majMotif);
  $('#radios-qualif').addEventListener('click', () => setTimeout(majMotif));
  $('#btn-enregistrer-ligne').addEventListener('click', enregistrerLigne);
  $('#btn-effacer').addEventListener('click', () => { effacer(); $('#r-nom').focus(); });
  $('#vue-saisie').addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); deplacer(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); deplacer(-1); }
    else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); enregistrerLigne(); }
    else if (e.key === 'Enter' && etat.resultats.length && !etat.choix) { e.preventDefault(); choisir(); }
    else if (e.key === 'Escape') { effacer(); $('#r-nom').focus(); }
  });
  $('#btn-fermer-feuille').addEventListener('click', () => {
    const n = etat.lignes.length;
    etat.feuille++; etat.lot.feuilles = etat.feuille; etat.lignes = [];
    dessinerLignes();
    annoncer(`Feuille ${etat.feuille - 1} fermée (${n} lignes). Feuille ${etat.feuille} ouverte.`);
    $('#r-nom').focus();
  });
  $('#btn-fermer-lot').addEventListener('click', () => {
    etat.lot.statut = 'Fermé';
    annoncer(`Lot ${etat.lot.id} fermé : plus de saisie possible.`);
    montrer('controle');
  });

  const fenetreBasse = matchMedia('(max-height: 720px)');
  const densite = () => $$('#tableau-controles, #tableau-lots, #tableau-mes-lots')
    .forEach(t => t.classList.toggle('dense', fenetreBasse.matches));
  fenetreBasse.addEventListener('change', densite);
  densite();

  montrer('controles');
});
