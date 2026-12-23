/**
 * Tri et filtres de colonnes pour un tableau SIDP.
 *
 * SIDP ne fournit pas de composant de tableau : c'est un <table> HTML habillé
 * par sidp-base.css. Ce module y ajoute le tri et le filtrage sans rien changer
 * au balisage, en se déclarant par attributs :
 *
 *   <table data-tableau>
 *     <thead><tr>
 *       <th data-tri="n">N°</th>
 *       <th data-tri="local" data-filtre>Local</th>
 *       <th class="number" data-tri="base">À importer</th>
 *       <th data-filtre>Statut</th>
 *     </tr></thead>
 *
 * `data-tri` rend la colonne triable · `data-filtre` ajoute l'entonnoir.
 * Une colonne portant `class="number"` est triée numériquement.
 *
 * Le tri déplace les <tr> au lieu de les recréer : les composants SIDP dans les
 * cellules gardent leur état. Un MutationObserver réapplique tri et filtres
 * quand la page redessine son tbody, sans que la page ait à le savoir.
 */

const ICONES = { aucun: 'unfold_more', asc: 'arrow_upward', desc: 'arrow_downward' };

function valeur(tr, index, numerique) {
  const td = tr.cells[index];
  if (!td) return numerique ? 0 : '';
  const txt = (td.innerText || td.textContent || '').trim();
  if (!numerique) return txt.toLocaleLowerCase('fr');
  const n = parseFloat(txt.replace(/[^\d,.-]/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function valeursDistinctes(table, index) {
  const vues = new Map();
  for (const tr of table.tBodies[0].rows) {
    const td = tr.cells[index];
    const txt = td ? (td.innerText || td.textContent || '').trim() : '';
    if (txt && !vues.has(txt)) vues.set(txt, true);
  }
  return [...vues.keys()].sort((a, b) => a.localeCompare(b, 'fr'));
}

class Tableau {
  constructor(table) {
    this.table = table;
    this.tri = { index: -1, sens: 'aucun' };
    this.filtres = new Map();          // index de colonne → Set de valeurs retenues
    this.panneau = null;
    this.#equiperEntetes();
    this.#observer();
    table.__tableau = this;
  }

  #equiperEntetes() {
    const entetes = [...this.table.tHead.rows[0].cells];
    entetes.forEach((th, i) => {
      if (!th.hasAttribute('data-tri') && !th.hasAttribute('data-filtre')) return;
      th.classList.add('th-interactif');
      const enveloppe = document.createElement('span');
      enveloppe.className = 'th-contenu';
      while (th.firstChild) enveloppe.appendChild(th.firstChild);
      th.appendChild(enveloppe);

      if (th.hasAttribute('data-tri')) {
        const ic = document.createElement('sidp-icon');
        ic.className = 'th-tri';
        ic.textContent = ICONES.aucun;
        enveloppe.appendChild(ic);
        th.addEventListener('click', e => {
          if (e.target.closest('.th-filtre, .panneau-filtre')) return;
          this.#basculerTri(i);
        });
      }

      if (th.hasAttribute('data-filtre')) {
        const f = document.createElement('sidp-icon');
        f.className = 'th-filtre';
        f.textContent = 'filter_alt';
        f.addEventListener('click', e => {
          e.stopPropagation();
          this.#ouvrirFiltre(th, i);
        });
        enveloppe.appendChild(f);
      }
    });
  }

  #basculerTri(index) {
    const suite = { aucun: 'asc', asc: 'desc', desc: 'aucun' };
    this.tri = {
      index,
      sens: this.tri.index === index ? suite[this.tri.sens] : 'asc'
    };
    this.appliquer();
  }

  #ouvrirFiltre(th, index) {
    if (this.panneau) { this.panneau.remove(); this.panneau = null; }
    const retenues = this.filtres.get(index);
    const aPoser = [];
    const panneau = document.createElement('div');
    panneau.className = 'panneau-filtre';
    panneau.addEventListener('click', e => e.stopPropagation());

    for (const v of valeursDistinctes(this.table, index)) {
      const ligne = document.createElement('div');
      ligne.className = 'panneau-filtre__ligne';

      // sidp-checkbox enveloppe md-checkbox dans un <label> : un clic sur
      // l'étiquette bascule deux fois et l'état net ne change pas. La case est
      // donc purement d'affichage, et c'est la ligne qui porte l'interaction.
      const cb = document.createElement('sidp-checkbox');
      cb.setAttribute('unfocusable', '');
      // l'état se pose une fois le composant dans le DOM et son premier rendu
      // terminé : avant, le md-checkbox interne n'existe pas encore
      aPoser.push([cb, !retenues || retenues.has(v)]);

      const texte = document.createElement('span');
      texte.textContent = v;

      ligne.append(cb, texte);
      ligne.addEventListener('click', () => {
        const set = this.filtres.get(index) ||
          new Set(valeursDistinctes(this.table, index));
        set.has(v) ? set.delete(v) : set.add(v);
        this.filtres.set(index, set);
        cb.checked = set.has(v);
        this.appliquer();
      });
      panneau.appendChild(ligne);
    }

    const pied = document.createElement('div');
    pied.className = 'panneau-filtre__pied';
    const tout = document.createElement('button');
    tout.type = 'button'; tout.textContent = 'Tout afficher';
    tout.addEventListener('click', () => {
      this.filtres.delete(index); this.appliquer();
      panneau.remove(); this.panneau = null;
    });
    pied.appendChild(tout);
    panneau.appendChild(pied);

    // thead est en position sticky avec z-index : un enfant ne peut pas sortir
    // de son contexte d'empilement. Le panneau est donc posé sur le body et
    // positionné d'après la position écran de l'en-tête.
    const r = th.getBoundingClientRect();
    panneau.style.left = Math.round(r.left + 8) + 'px';
    panneau.style.top = Math.round(r.bottom - 6) + 'px';
    document.body.appendChild(panneau);
    this.panneau = panneau;
    customElements.whenDefined('sidp-checkbox').then(() => {
      for (const [cb, etat] of aPoser) {
        (cb.updateComplete || Promise.resolve()).then(() => { cb.checked = etat; });
      }
    });
    setTimeout(() => document.addEventListener('click', this.#fermer, { once: true }), 0);
  }

  #fermer = () => { if (this.panneau) { this.panneau.remove(); this.panneau = null; } };

  appliquer() {
    const tbody = this.table.tBodies[0];
    if (!tbody) return;
    this.observateur?.disconnect();

    // l'ordre d'origine est marqué une fois, pour pouvoir y revenir
    [...tbody.rows].forEach((tr, i) => {
      if (tr.dataset.rang === undefined) tr.dataset.rang = i;
    });

    // filtres
    for (const tr of tbody.rows) {
      let visible = true;
      for (const [i, set] of this.filtres) {
        const td = tr.cells[i];
        const txt = td ? (td.innerText || td.textContent || '').trim() : '';
        if (!set.has(txt)) { visible = false; break; }
      }
      tr.hidden = !visible;
    }

    // tri
    const { index, sens } = this.tri;
    if (sens === 'aucun') {
      const origine = [...tbody.rows].sort(
        (a, b) => (+a.dataset.rang) - (+b.dataset.rang));
      for (const tr of origine) tbody.appendChild(tr);
    } else if (index >= 0) {
      const th = this.table.tHead.rows[0].cells[index];
      const num = th.classList.contains('number');
      const signe = sens === 'asc' ? 1 : -1;
      const lignes = [...tbody.rows].sort((a, b) => {
        const x = valeur(a, index, num), y = valeur(b, index, num);
        return (num ? x - y : String(x).localeCompare(String(y), 'fr')) * signe;
      });
      for (const tr of lignes) tbody.appendChild(tr);
    }

    // icônes d'en-tête
    [...this.table.tHead.rows[0].cells].forEach((th, i) => {
      const ic = th.querySelector('.th-tri');
      if (ic) ic.textContent = ICONES[i === index ? sens : 'aucun'];
      const f = th.querySelector('.th-filtre');
      if (f) f.classList.toggle('th-filtre--actif', this.filtres.has(i));
    });

    this.#observer();
  }

  #observer() {
    const tbody = this.table.tBodies[0];
    if (!tbody) return;
    this.observateur?.disconnect();
    this.observateur = new MutationObserver(() => this.appliquer());
    this.observateur.observe(tbody, { childList: true });
  }
}

export function equiper(racine = document) {
  return [...racine.querySelectorAll('table[data-tableau]')]
    .map(t => t.__tableau || new Tableau(t));
}

customElements.whenDefined('sidp-icon').then(() => equiper());
