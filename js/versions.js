// Bandeau au-dessus de l'en-tête : choix de la version du prototype.
// Zone prévue pour accueillir plus tard d'autres paramètres.
// La version 3 reste la page par défaut (index.html, lien diffusé le 17.12) ; la version 4 est en préparation.
const VERSIONS = [
  { fichier: 'v6.html', libelle: 'Version 6 · retours de l\'atelier du 22.12 (en préparation)' },
  { fichier: 'v5.html', libelle: 'Version 5 · opérations par type (21.12)' },
  { fichier: 'v4.html', libelle: 'Version 4 · tableau de bord (21.12)' },
  { fichier: 'index.html', libelle: 'Version 3 · opérations et collectes (16.12)' },
  { fichier: 'v2.html', libelle: 'Version 2 · collectes (15.12)' },
  { fichier: 'v1.html', libelle: 'Version 1 · première maquette (11.12)' },
];

function bandeauVersions() {
  const courant = location.pathname.split('/').pop() || 'index.html';
  const actuelle = VERSIONS.find(v => v.fichier === courant) || VERSIONS.find(v => v.fichier === 'index.html');
  const bandeau = document.createElement('div');
  bandeau.className = 'bandeau-parametres';
  bandeau.innerHTML = `
    <span class="bandeau-titre">Prototype${(() => { const sc = [...document.scripts].find(x => /\/cos(-v\d+)?\.js\?v=/.test(x.src)); return sc ? ' · build ' + sc.src.split('v=')[1] : ''; })()}</span>
    <span class="bandeau-espace"></span>
    <span class="bandeau-parametre">
      <span class="bandeau-libelle">Version</span>
      <sidp-button id="bandeau-version" type="button" icon="arrow_drop_down" trailing-icon></sidp-button>
      <sidp-menu anchor="bandeau-version" positioning="popover"></sidp-menu>
    </span>`;
  // Pré-test des dispositions terminé (18.12) : « Cartes regroupées » retenue, le sélecteur est retiré.
  // Pré-test de la place des boutons terminé (18.12) : choix retenus par défaut dans js/boutons.js.
  bandeau.querySelector('#bandeau-version').textContent = actuelle.libelle;
  const menu = bandeau.querySelector('sidp-menu');
  for (const v of VERSIONS) {
    const it = document.createElement('sidp-menu-item');
    it.setAttribute('headline', v.libelle);
    if (v === actuelle) it.setAttribute('selected', '');
    it.addEventListener('click', () => { if (v !== actuelle) location.href = v.fichier; });
    menu.appendChild(it);
  }
  document.body.prepend(bandeau);
}
bandeauVersions();
