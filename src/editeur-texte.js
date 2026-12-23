// <cos-editeur-texte> : éditeur WYSIWYG du texte d'une initiative, basé sur Tiptap (MIT).
// Composant de prototype (préfixe cos-) : candidat à devenir un composant de la librairie SIDP.
// Mise en forme volontairement limitée à ce qu'un texte légal utilise.
import { Editor, Extension, wrappingInputRule } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Superscript from '@tiptap/extension-superscript';
import Subscript from '@tiptap/extension-subscript';
import { CharacterCount, Placeholder } from '@tiptap/extensions';

// « a) » ou « a. » en début de ligne démarre une liste à lettres, comme « 1. » démarre une liste numérotée.
const ListeALettres = Extension.create({
  name: 'listeALettres',
  addInputRules() {
    return [wrappingInputRule({
      find: /^([a-z])[.)]\s$/,
      type: this.editor.schema.nodes.orderedList,
      getAttributes: m => ({ type: 'a', start: m[1].charCodeAt(0) - 96 }),
      joinPredicate: (m, node) => node.attrs.type === 'a' && node.childCount + node.attrs.start === m[1].charCodeAt(0) - 96,
    })];
  },
});

const MARQUEUR = /^\s*(?:(\d+)|([a-z])|([ivx]+)|[-–•·▪o§])[.)]?\s+/i;

// Word ne produit pas de vraies listes : ce sont des paragraphes « MsoListParagraph »
// avec le numéro écrit dans un span « mso-list:Ignore ». On les regroupe en <ol>/<ul>.
function nettoyerWord(html) {
  if (!/mso-list|MsoListParagraph/i.test(html)) return html;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const blocs = [...doc.body.querySelectorAll('p')];
  let liste = null, type = null;
  for (const p of blocs) {
    const estListe = /MsoListParagraph/i.test(p.className) || /mso-list:\s*l\d/i.test(p.getAttribute('style') || '');
    if (!estListe) { liste = null; continue; }
    const ign = p.querySelector('span[style*="mso-list:Ignore"], span[style*="mso-list: Ignore"]');
    const marque = (ign ? ign.textContent : '').trim();
    if (ign) ign.remove();
    const t = /^\d+/.test(marque) ? 'ol1' : /^[a-z][.)]/i.test(marque) ? 'ola' : 'ul';
    if (!liste || type !== t || liste.nextElementSibling !== p) {
      liste = doc.createElement(t === 'ul' ? 'ul' : 'ol');
      if (t === 'ola') liste.setAttribute('type', 'a');
      p.before(liste); type = t;
    }
    const li = doc.createElement('li');
    li.innerHTML = p.innerHTML;
    liste.appendChild(li);
    p.remove();
  }
  return doc.body.innerHTML;
}

// Texte brut (copié d'un PDF) : on recolle les lignes coupées en fin de ligne,
// et les lignes qui commencent par « 1. », « a) » ou un tiret deviennent des listes.
function texteVersHtml(texte) {
  const lignes = texte.replace(/\r\n?/g, '\n').split('\n');
  const paras = [];
  for (const brute of lignes) {
    const l = brute.trim();
    if (!l) { paras.push(null); continue; }
    const prec = paras[paras.length - 1];
    const debutBloc = MARQUEUR.test(l) || /^(Art\.|Article)\s/i.test(l);
    if (prec && !debutBloc && !/[.:;!?»]$/.test(prec)) paras[paras.length - 1] = prec + ' ' + l;
    else paras.push(l);
  }
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let html = '', ouverte = null;
  for (const p of paras) {
    if (p === null) continue;
    const m = p.match(MARQUEUR);
    const t = !m ? null : m[1] ? 'ol' : m[2] ? 'ola' : m[3] ? 'ol' : 'ul';
    if (t !== ouverte) {
      if (ouverte) html += ouverte === 'ul' ? '</ul>' : '</ol>';
      if (t) html += t === 'ul' ? '<ul>' : t === 'ola' ? '<ol type="a">' : '<ol>';
      ouverte = t;
    }
    html += t ? `<li><p>${esc(p.replace(MARQUEUR, ''))}</p></li>` : `<p>${esc(p)}</p>`;
  }
  if (ouverte) html += ouverte === 'ul' ? '</ul>' : '</ol>';
  return html;
}

const OUTILS = [
  { id: 'gras', icone: 'format_bold', titre: 'Gras (Ctrl+B)', cmd: c => c.toggleBold(), actif: e => e.isActive('bold') },
  { id: 'italique', icone: 'format_italic', titre: 'Italique (Ctrl+I)', cmd: c => c.toggleItalic(), actif: e => e.isActive('italic') },
  { id: 'exposant', icone: 'superscript', titre: 'Exposant (Ctrl+.)', cmd: c => c.toggleSuperscript(), actif: e => e.isActive('superscript') },
  { id: 'indice', icone: 'subscript', titre: 'Indice (Ctrl+,)', cmd: c => c.toggleSubscript(), actif: e => e.isActive('subscript') },
  'sep',
  { id: 'numeros', icone: 'format_list_numbered', titre: 'Liste numérotée (tapez « 1. »)',
    cmd: (c, e) => e.isActive('orderedList', { type: 'a' }) ? c.updateAttributes('orderedList', { type: null }) : c.toggleOrderedList(),
    actif: e => e.isActive('orderedList') && !e.isActive('orderedList', { type: 'a' }) },
  { id: 'lettres', texte: 'a)', titre: 'Liste à lettres (tapez « a) »)',
    cmd: (c, e) => e.isActive('orderedList') ? (e.isActive('orderedList', { type: 'a' }) ? c.toggleOrderedList() : c.updateAttributes('orderedList', { type: 'a' }))
                                               : c.toggleOrderedList().updateAttributes('orderedList', { type: 'a' }),
    actif: e => e.isActive('orderedList', { type: 'a' }) },
  { id: 'puces', icone: 'format_list_bulleted', titre: 'Liste à puces (tapez « - »)', cmd: c => c.toggleBulletList(), actif: e => e.isActive('bulletList') },
  'sep',
  { id: 'annuler', icone: 'undo', titre: 'Annuler (Ctrl+Z)', cmd: c => c.undo(), peut: e => e.can().undo() },
  { id: 'retablir', icone: 'redo', titre: 'Rétablir (Ctrl+Y)', cmd: c => c.redo(), peut: e => e.can().redo() },
];

class EditeurTexte extends HTMLElement {
  #editeur = null;
  #enAttente = '';

  connectedCallback() {
    if (this.#editeur) return;
    const label = this.getAttribute('label') || 'Texte';
    this.innerHTML = `
      <div class="et-cadre">
        <div class="et-entete">
          <span class="et-label">${label}</span>
          <div class="et-outils" role="toolbar" aria-label="Mise en forme"></div>
        </div>
        <div class="et-zone"></div>
        <div class="et-pied"><span class="et-aide">Collez depuis Word ou un PDF : listes et paragraphes sont conservés.</span><span class="et-compteur"></span></div>
      </div>`;
    const barre = this.querySelector('.et-outils');
    this.boutons = [];
    for (const o of OUTILS) {
      if (o === 'sep') { barre.appendChild(Object.assign(document.createElement('span'), { className: 'et-sep' })); continue; }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'et-bouton'; b.title = o.titre; b.setAttribute('aria-label', o.titre);
      if (o.icone) { const i = document.createElement('sidp-icon'); i.textContent = o.icone; b.appendChild(i); }
      else { b.textContent = o.texte; b.classList.add('et-bouton-texte'); }
      b.addEventListener('mousedown', e => e.preventDefault()); // garde la sélection dans l'éditeur
      b.addEventListener('click', () => { o.cmd(this.#editeur.chain().focus(), this.#editeur).run(); });
      barre.appendChild(b); this.boutons.push([b, o]);
    }
    // Agrandir : saisie en plein écran pour un texte long.
    barre.appendChild(Object.assign(document.createElement('span'), { className: 'et-sep' }));
    const plein = document.createElement('button');
    plein.type = 'button'; plein.className = 'et-bouton et-plein';
    plein.innerHTML = '<sidp-icon>open_in_full</sidp-icon>';
    plein.title = 'Agrandir'; plein.setAttribute('aria-label', 'Agrandir');
    plein.addEventListener('click', () => this.basculerPleinEcran());
    barre.appendChild(plein); this.boutonPlein = plein;
    this.addEventListener('keydown', e => { if (e.key === 'Escape' && this.classList.contains('plein-ecran')) this.basculerPleinEcran(); });

    this.#editeur = new Editor({
      element: this.querySelector('.et-zone'),
      extensions: [
        StarterKit.configure({ heading: false, blockquote: false, code: false, codeBlock: false, horizontalRule: false,
                               strike: false, underline: false, link: false }),
        Superscript, Subscript, ListeALettres,
        CharacterCount,
        Placeholder.configure({ placeholder: 'Saisissez ou collez le texte de l’initiative…' }),
      ],
      content: this.#enAttente,
      editorProps: {
        attributes: { 'aria-label': label, 'aria-multiline': 'true', role: 'textbox' },
        transformPastedHTML: nettoyerWord,
        handlePaste: (view, event) => {
          const d = event.clipboardData;
          if (!d || d.getData('text/html').trim()) return false;
          const t = d.getData('text/plain');
          if (!t || !t.includes('\n')) return false;
          this.#editeur.commands.insertContent(texteVersHtml(t));
          return true;
        },
      },
      onUpdate: () => { this.#maj(); this.dispatchEvent(new Event('input', { bubbles: true })); },
      onSelectionUpdate: () => this.#maj(),
      onFocus: () => this.classList.add('focus'),
      onBlur: () => this.classList.remove('focus'),
    });
    this.#maj();
  }

  #maj() {
    const e = this.#editeur;
    for (const [b, o] of this.boutons) {
      if (o.actif) b.setAttribute('aria-pressed', String(!!o.actif(e)));
      if (o.peut) b.disabled = !o.peut(e);
    }
    const n = e.storage.characterCount.characters();
    this.querySelector('.et-compteur').textContent = `${n.toLocaleString('fr-CH')} caractère${n > 1 ? 's' : ''}`;
  }

  basculerPleinEcran() {
    const on = !this.classList.contains('plein-ecran');
    // Couche supérieure du navigateur (popover) : passe au-dessus de l'app bar quel que soit l'empilement.
    if (on) { this.setAttribute('popover', 'manual'); this.classList.add('plein-ecran'); this.showPopover?.(); }
    else { this.hidePopover?.(); this.removeAttribute('popover'); this.classList.remove('plein-ecran'); }
    this.boutonPlein.querySelector('sidp-icon').textContent = on ? 'close_fullscreen' : 'open_in_full';
    this.boutonPlein.title = on ? 'Réduire (Échap)' : 'Agrandir';
    this.boutonPlein.setAttribute('aria-label', this.boutonPlein.title);
    this.#editeur.commands.focus();
  }

  focus() { this.#editeur?.commands.focus('end'); }

  get value() {
    if (!this.#editeur || this.#editeur.isEmpty) return '';
    return this.#editeur.getHTML().replace(/(<p><\/p>)+$/, '');
  }
  set value(v) {
    const html = !v ? '' : /<\/?(p|ol|ul|li|strong|em|sup|sub)\b/i.test(v) ? v : texteVersHtml(v);
    if (this.#editeur) { this.#editeur.commands.setContent(html); this.#maj(); } else this.#enAttente = html;
  }
}

customElements.define('cos-editeur-texte', EditeurTexte);
export { texteVersHtml, nettoyerWord };
