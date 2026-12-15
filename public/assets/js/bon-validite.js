/* FoxEngine PWA — Bon d'achat : date de validité visible par le client (AJOUT ADDITIF)
 *
 * Affiche « Valable jusqu'au JJ/MM/AAAA » :
 *   - sur chaque vignette de la liste des bons (#bons-list .bon)
 *   - sur le bon plein écran (#bon-modal)
 *
 * Source de la donnée : bon.date_expiration, déjà renvoyé par la RPC rpc_pwa_card
 * et exposé par ma-carte.js via window._currentBonsRef. Ce fichier ne modifie
 * AUCUNE logique existante : il lit les données et ajoute du DOM. 100% isolé,
 * tout est en try/catch — il ne peut jamais empêcher l'affichage d'un bon.
 */
(function () {
  'use strict';

  function fmt(d) {
    try {
      var x = new Date(d);
      if (isNaN(x.getTime())) return '';
      var j = ('0' + x.getDate()).slice(-2);
      var m = ('0' + (x.getMonth() + 1)).slice(-2);
      return j + '/' + m + '/' + x.getFullYear();
    } catch (e) { return ''; }
  }

  function bons() {
    try { return Array.isArray(window._currentBonsRef) ? window._currentBonsRef : []; }
    catch (e) { return []; }
  }

  // 1) Vignettes de la liste des bons
  function enhanceList() {
    try {
      var arr = bons();
      if (!arr.length) return;
      var cards = document.querySelectorAll('#bons-list .bon');
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        if (card.querySelector('.bon-exp')) continue;            // déjà ajouté
        var idx = parseInt(card.getAttribute('data-idx'), 10);
        var b = arr[idx];
        if (!b || !b.date_expiration) continue;
        var d = fmt(b.date_expiration);
        if (!d) continue;
        var span = document.createElement('span');
        span.className = 'bon-exp';
        span.textContent = 'Valable jusqu\'au ' + d;
        var cta = card.querySelector('.bon-cta');
        if (cta && cta.parentNode) { cta.parentNode.insertBefore(span, cta); }
        else { card.appendChild(span); }
      }
    } catch (e) {}
  }

  // 2) Bon plein écran (modale) : on complète .bon-modal-meta
  function enhanceModal() {
    try {
      var modal = document.getElementById('bon-modal');
      if (!modal || !modal.classList.contains('open')) return;

      var codeEl = document.getElementById('bon-modal-code');
      var code = codeEl ? (codeEl.textContent || '').trim() : '';
      var arr = bons();
      var b = null;
      for (var i = 0; i < arr.length; i++) {
        if (arr[i] && String(arr[i].code || '') === code) { b = arr[i]; break; }
      }

      var line = document.getElementById('bon-modal-exp-line');
      if (!b || !b.date_expiration) { if (line) line.style.display = 'none'; return; }

      var d = fmt(b.date_expiration);
      var meta = modal.querySelector('.bon-modal-meta');
      if (!line) {
        line = document.createElement('div');
        line.id = 'bon-modal-exp-line';
        line.innerHTML = '<span>Valable jusqu\'au</span><strong id="bon-modal-exp"></strong>';
        if (meta) { meta.appendChild(line); }
      }
      line.style.display = '';
      var strong = document.getElementById('bon-modal-exp');
      if (strong) strong.textContent = d;
    } catch (e) {}
  }

  function enhanceAll() { enhanceList(); enhanceModal(); }

  // Observers : re-rendu de la liste (chargement des bons) + ouverture du bon
  try {
    var list = document.getElementById('bons-list');
    if (list && window.MutationObserver) {
      new MutationObserver(enhanceList).observe(list, { childList: true, subtree: true });
    }
    var modal = document.getElementById('bon-modal');
    if (modal && window.MutationObserver) {
      new MutationObserver(enhanceModal).observe(modal, { attributes: true, attributeFilter: ['class'] });
    }
  } catch (e) {}

  if (document.readyState !== 'loading') { enhanceAll(); }
  document.addEventListener('DOMContentLoaded', enhanceAll);
  // Filets de sécurité : la liste des bons est rendue après le fetch de la carte
  setTimeout(enhanceAll, 1200);
  setTimeout(enhanceAll, 3000);
})();
