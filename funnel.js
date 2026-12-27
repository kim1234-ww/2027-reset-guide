/* ===== CONFIGURA AQUÍ ===== */
const FUNNEL = {
  tallyId: 'q5P2NY',          // ID del formulario de Tally (lo que va después de tally.so/r/ ). Vacío = el formulario aún no está conectado
  gaId: '',             // ID de Google Analytics 4 (G-XXXXXXX). Vacío = sin analítica
  landing: 'https://www.kimberlytg.com/reset90/',
  hotlink: 'https://go.hotmart.com/'   // enlace de afiliada de Hotmart: go.hotmart.com/<código>
};

/* Guarda de dónde viene la visita (UTM + código de afiliada) durante 60 días */
(function () {
  const q = new URLSearchParams(location.search), KEY = 'r90funnel';
  let s = {}; try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  const fresh = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(k => { if (q.get(k)) fresh[k] = q.get(k).slice(0, 60); });
  const ref = q.get('ref') || q.get('aff');
  if (ref && /^[A-Za-z0-9]{6,24}$/.test(ref)) { fresh.ref = ref; if (!fresh.utm_source) fresh.utm_source = 'afiliada'; }
  if (Object.keys(fresh).length) s = Object.assign({}, s, fresh, { t: Date.now() });
  if (s.t && Date.now() - s.t > 60 * 864e5) s = {};
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  window.SRC = s;
})();

/* Analítica opcional (GA4). Si no hay gaId, track() no hace nada */
window.track = function () {};
if (FUNNEL.gaId) {
  const g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + FUNNEL.gaId; document.head.appendChild(g);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date()); gtag('config', FUNNEL.gaId, { campaign_source: SRC.utm_source, campaign_medium: SRC.utm_medium, campaign_name: SRC.utm_campaign });
  window.track = (name, p) => gtag('event', name, Object.assign({ lead_source: SRC.utm_source || 'directo', affiliate: SRC.ref || '' }, p || {}));
}

/* Enlace hacia RESET 90: con código de afiliada pasa por su hotlink de Hotmart (Hotmart guarda la atribución); si no, a la landing con UTM */
window.resetLink = function (content) {
  if (SRC.ref) return FUNNEL.hotlink + encodeURIComponent(SRC.ref);
  const u = new URL(FUNNEL.landing);
  u.searchParams.set('utm_source', SRC.utm_source || 'guia');
  u.searchParams.set('utm_medium', SRC.utm_medium || 'funnel');
  u.searchParams.set('utm_campaign', '2027-reset-guide');
  if (content) u.searchParams.set('utm_content', content);
  return u.toString();
};
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-reset]').forEach(a => {
    a.href = resetLink(a.dataset.reset);
    a.addEventListener('click', () => track('click_reset90', { place: a.dataset.reset }));
  });
});
