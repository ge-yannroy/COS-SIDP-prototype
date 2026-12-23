// Pré-test de disposition des formulaires (opération, comité), choisie dans le bandeau.
// Retenue le 18.12 : « groupee » (par défaut). Les deux autres restent accessibles par l'adresse.
//   ?disposition=cartes  : une carte par section
//   ?disposition=groupee : une carte par moment de la saisie, les petites sections fusionnées
//   ?disposition=unique  : une seule carte, les sections séparées par des titres h3
// Le script déplace des éléments existants (mêmes id, mêmes data-pour) : la logique de cos.js ne change pas.

export const DISPOSITIONS = [
  { id: 'cartes', libelle: 'Une carte par section' },
  { id: 'groupee', libelle: 'Cartes regroupées' },
  { id: 'unique', libelle: 'Une seule carte' },
];
export const disposition = (() => {
  const d = new URLSearchParams(location.search).get('disposition');
  return DISPOSITIONS.some(x => x.id === d) ? d : 'groupee';
})();

const titreDe = s => s.querySelector(':scope > h2.titre-section');
const carteDe = s => s.querySelector(':scope > .carte');
const ATTRS = ['data-pour', 'data-pour-non', 'hidden', 'id'];

// Transforme une section (h2 + carte) en bloc titré h3, en gardant ses attributs de visibilité.
function enBloc(section, classeBloc) {
  const bloc = document.createElement('div');
  bloc.className = classeBloc;
  for (const a of ATTRS) if (section.hasAttribute(a)) bloc.setAttribute(a, section.getAttribute(a));
  if (section.classList.contains('masquee')) bloc.classList.add('masquee');
  const carte = carteDe(section);
  if (carte.classList.contains('carte-membres')) bloc.classList.add('carte-membres');
  const h2 = titreDe(section);
  const h3 = document.createElement('h3');
  h3.className = 'titre-bloc';
  h3.append(...h2.childNodes);
  bloc.append(h3, ...carte.childNodes);
  return bloc;
}

// Sections dont le titre (texte avant tout complément) vaut l'un des libellés donnés.
const sectionsNommees = (form, ...noms) => [...form.querySelectorAll(':scope > .section-carte')]
  .filter(s => noms.includes(titreDe(s)?.firstChild?.textContent.trim()));

function unique(form) {
  const sections = [...form.querySelectorAll(':scope > .section-carte')];
  if (!sections.length) return;
  const carte = document.createElement('div');
  carte.className = 'carte carte-unique';
  sections[0].before(carte);
  for (const s of sections) { carte.appendChild(enBloc(s, 'bloc-unique')); s.remove(); }
}

function groupee(form) {
  // Fusionne les sections « sources » dans la carte de la section « cible », sous un titre h3.
  const fusionner = (cible, sources) => {
    if (!cible) return;
    const carte = carteDe(cible);
    for (const s of sources) { carte.appendChild(enBloc(s, 'bloc-fusionne')); s.remove(); }
  };
  const [operation] = sectionsNommees(form, 'Opération');
  // v4.7 : une seule carte « Opération » ; Publication et Pièce jointe y deviennent des titres h3, comme Initiative.
  fusionner(operation, sectionsNommees(form, 'Initiative', 'Acte attaqué', 'Votation', 'Élection', 'Publication', 'Pièce jointe'));
  if (!operation) fusionner(sectionsNommees(form, 'Publication')[0], sectionsNommees(form, 'Pièce jointe'));
  // Page d'un comité : le nom remonte dans la carte des membres, qui devient « Comité ».
  const [membres] = sectionsNommees(form, 'Membres');
  const [ident] = sectionsNommees(form, 'Identification');
  if (membres && ident) {
    const h2 = titreDe(membres);
    h2.firstChild.textContent = 'Comité ';
    const bloc = enBloc(ident, 'bloc-fusionne bloc-en-tete');
    bloc.querySelector('.titre-bloc').remove();
    carteDe(membres).prepend(bloc);
    ident.remove();
  }
}

if (disposition !== 'cartes') {
  document.body.classList.add('disposition-' + disposition);
  for (const form of document.querySelectorAll('#formulaire, #formulaire-collecte')) {
    (disposition === 'unique' ? unique : groupee)(form);
  }
}
