/*
 * Flora Admin › Occasions: a live preview in every card.
 *
 * Each card's stage plays its occasion through the real engine
 * (YFFestive.mount( stage, config, { box: true } )) and is re-mounted when
 * the card's intensity, greeting, accent or language changes, before saving.
 * The engine pauses stages that are scrolled out of view.
 *
 * Data: window.yfFestiveAdmin = { occasions: { id: { effect, name,
 * intensity, accent, base, ribbon } }, langs: { code: dir }, lang, base }.
 * No HTML strings: nodes only.
 */
(function (w, d) {
  'use strict';
  var data = w.yfFestiveAdmin, api = w.YFFestive;
  if (!data || !api || !data.occasions) return;
  var HEX = /^#[0-9a-f]{6}$/i;

  function field(card, key) {
    var list = card.querySelectorAll('[name="s[' + key + ']"]'), out = null;
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n.type === 'hidden') { if (out === null) out = n.value; continue; }
      if (n.type === 'radio') { if (n.checked) out = n.value; continue; }
      if (n.type === 'checkbox') { out = n.checked ? n.value : '0'; continue; }
      out = n.value;
    }
    return out;
  }

  // The greeting in the language tab the admin is looking at.
  function greeting(card, key) {
    var box = card.querySelector('[name="s[' + key + ']"]');
    box = box && box.closest('[data-yf-i18n]');
    if (!box) return null;
    var pane = box.querySelector('[data-yf-pane]:not([hidden])') || box.querySelector('[data-yf-pane]');
    return pane ? { text: pane.value, lang: pane.getAttribute('data-yf-pane') } : null;
  }

  function Card(card) {
    this.card = card;
    this.id = card.getAttribute('data-yf-fx-card');
    this.occ = data.occasions[this.id];
    this.stage = card.querySelector('[data-yf-fx-stage]');
    this.scene = null; this.timer = 0;
    if (!this.occ || !this.stage) return;
    var self = this, again = function () { self.later(); };
    card.addEventListener('input', again);
    card.addEventListener('change', again);
    card.addEventListener('click', function (e) {
      if (e.target.closest('[data-yf-lang]')) again();
      if (e.target.closest('[data-yf-fx-replay]')) self.mount();
    });
    this.mount();
  }

  Card.prototype.later = function () {
    var self = this;
    clearTimeout(this.timer);
    this.timer = setTimeout(function () { self.mount(); }, 260);
  };

  Card.prototype.config = function () {
    var o = this.occ, k = 'festive.' + this.id + '.';
    var cfg = {
      id: this.id, effect: o.effect, name: o.name, intensity: o.intensity,
      ribbon: o.ribbon, accent: o.accent, lang: data.lang,
      rtl: data.langs[data.lang] === 'rtl', base: data.base,
      header: '[data-yf-fx-header]', pause: false, veil: false, preview: true, stopAfter: 0
    };
    var level = field(this.card, k + 'intensity'); if (level) cfg.intensity = level;
    var accent = field(this.card, k + 'accent'); if (accent && HEX.test(accent)) cfg.accent = accent;
    var on = field(this.card, k + 'ribbon'), g = greeting(this.card, k + 'greeting');
    if (on !== null) cfg.ribbon = on === '1' && g ? g.text.trim() : '';
    if (g && cfg.ribbon) { cfg.lang = g.lang; cfg.rtl = data.langs[g.lang] === 'rtl'; }
    return cfg;
  };

  Card.prototype.mount = function () {
    if (this.scene) { this.scene.destroy(); this.scene = null; }
    var cfg = this.config(), st = this.stage.style;
    // The accent drives the effect's main colour; a changed accent also tints the drawn art.
    if (cfg.accent && HEX.test(cfg.accent)) st.setProperty('--yf-fx-accent', cfg.accent); else st.removeProperty('--yf-fx-accent');
    if (cfg.accent && this.occ.base && cfg.accent.toLowerCase() !== this.occ.base.toLowerCase()) st.setProperty('--yf-fx-tint', cfg.accent);
    else if (cfg.accent && !this.occ.base) st.setProperty('--yf-fx-tint', cfg.accent);
    else st.removeProperty('--yf-fx-tint');
    this.stage.setAttribute('dir', cfg.rtl ? 'rtl' : 'ltr');
    this.scene = api.mount(this.stage, cfg, { box: true });
  };

  var cards = d.querySelectorAll('[data-yf-fx-card]');
  for (var i = 0; i < cards.length; i++) new Card(cards[i]);
})(window, document);
