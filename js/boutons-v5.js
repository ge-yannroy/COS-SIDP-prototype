// Place des boutons. Retenu le 18.12 (valeurs par défaut) : boutons en bas des formulaires, sans barre fixe ;
// retour en haut à droite avec un libellé qui dit où il mène ; actions des fiches près de leur section.
// Les autres variantes du pré-test restent accessibles par l'adresse.
//   ?boutons=haut : actions des formulaires dans l'en-tête fixe (actuel, par défaut)
//   ?boutons=bas  : actions des formulaires dans une barre fixée en bas de l'écran
//   ?actions=entete | sections : sur les fiches, actions dans l'en-tête ou près de la section qu'elles touchent
//   ?retour=aucun | gauche | droite : bouton retour sur les fiches (pas sur les formulaires, où Annuler revient déjà)
// Le script déplace des éléments existants (mêmes id) ; le clic sur [data-retour] est traité par cos.js.

export const PARAMS = {
  boutons: [{ id: 'bas', libelle: 'En bas' }, { id: 'haut', libelle: 'En haut' }],
  retour: [{ id: 'droite', libelle: 'En haut à droite' }, { id: 'gauche', libelle: 'À gauche du titre' }, { id: 'aucun', libelle: 'Aucun' }],
  actions: [{ id: 'sections', libelle: 'Près de leur section' }, { id: 'entete', libelle: 'Dans l\'en-tête' }],
};
const lire = (nom) => {
  const v = new URLSearchParams(location.search).get(nom);
  return PARAMS[nom].some(x => x.id === v) ? v : PARAMS[nom][0].id;
};
const boutons = lire('boutons'), retour = lire('retour'), actions = lire('actions');
document.body.classList.add('boutons-' + boutons, 'retour-' + retour, 'actions-' + actions);

const FORMULAIRES = ['vue-creation', 'vue-edition-collecte', 'vue-edition-personne'];
const FICHES = ['vue-operation', 'vue-collecte', 'vue-personne', 'vue-saisie'];

// Boutons en bas : la barre d'actions quitte l'en-tête et suit le formulaire, collée au bas de l'écran.
// Ordre : Annuler puis l'action principale à gauche ; l'action destructive (Supprimer) isolée à droite.
if (boutons === 'bas') {
  for (const id of FORMULAIRES) {
    const vue = document.getElementById(id);
    const actions = vue?.querySelector('.entete .actions');
    if (!actions) continue;
    const barre = document.createElement('div');
    barre.className = 'barre-actions-bas';
    const gauche = document.createElement('div'); gauche.className = 'barre-gauche';
    const droite = document.createElement('div'); droite.className = 'barre-droite';
    for (const b of [...actions.children]) (b.getAttribute('icon') === 'delete' ? droite : gauche).appendChild(b);
    barre.append(gauche, droite);
    vue.appendChild(barre);
    actions.remove();
  }
}

// Bouton retour sur toutes les pages sauf la liste d'accueil : il dit où il mène (libellé posé par cos.js).
// Sur les formulaires, il revient à la page d'où l'on vient, comme Annuler.
if (retour !== 'aucun') {
  for (const id of [...FICHES, ...FORMULAIRES, 'vue-personnes']) {
    const vue = document.getElementById(id);
    const entete = vue?.querySelector('.entete');
    if (!entete) continue;
    if (retour === 'gauche') {
      const b = document.createElement('sidp-icon-button');
      b.setAttribute('data-retour', ''); b.setAttribute('type', 'button');
      b.title = 'Retour'; b.setAttribute('aria-label', 'Retour');
      b.className = 'retour-gauche';
      b.innerHTML = '<sidp-icon>arrow_back</sidp-icon>';
      const h1 = entete.querySelector('h1');
      h1.prepend(b);
    } else {
      const b = document.createElement('sidp-button');
      b.setAttribute('data-retour', ''); b.setAttribute('type', 'button'); b.setAttribute('icon', 'arrow_back');
      b.className = 'retour-droite';
      b.textContent = 'Retour';
      let actions = entete.querySelector('.actions');
      if (!actions) { actions = document.createElement('div'); actions.className = 'actions'; entete.appendChild(actions); }
      actions.prepend(b);
    }
  }
}

// Actions près de leur section (fiches opération et comité) : chaque bouton rejoint ce qu'il modifie.
// Ajouter un comité → titre de la section Comités ; Modifier et Avis FAO → carte de synthèse de l'opération ;
// Créer un lot → onglet Lots ; Modifier le comité → onglet Membres.
if (actions === 'sections') {
  const mettre = (ids, cible, avant = false) => {
    const btns = ids.map(id => document.getElementById(id)).filter(Boolean);
    avant ? cible.prepend(...btns) : cible.append(...btns);
  };
  const barre = (classe) => { const d = document.createElement('div'); d.className = classe; return d; };

  // Fiche opération
  const op = document.getElementById('vue-operation');
  const synthese = op?.querySelector('.synthese-operation');
  if (synthese) {
    const b = barre('synthese-actions');
    mettre(['btn-fao-operation', 'btn-modifier-operation'], b);
    synthese.appendChild(b);
  }
  const h2 = [...(op?.querySelectorAll('h2.titre-section') || [])].find(h => h.firstChild?.textContent.trim() === 'Comités');
  if (h2) {
    const entete = barre('entete-section');
    h2.before(entete); entete.appendChild(h2);
    const b = barre('actions-section'); mettre(['btn-ajouter-collecte'], b); entete.appendChild(b);
  }

  // Fiche comité : les boutons sont déjà sur la ligne de titre de leurs listes (Lots, Membres) dans le HTML.
}
