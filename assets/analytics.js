/* Vice Atlas - optional Google Analytics 4. Analytics only; not advertising. */
(() => {
  'use strict';
  const ID = 'G-SQGET6CKK1';
  const KEY = 'viceAtlasAnalyticsConsentV1';
  const PREFIX = 'viceatlas';
  const BASE = '/GTA_World/';
  if (window.__viceAtlasAnalyticsInitialized) return;
  window.__viceAtlasAnalyticsInitialized = true;
  let choice = null, started = false, panel;
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === 'allow' || stored === 'decline') choice = stored;
  } catch (_) {}
  // No Google tag or requests until the visitor has accepted optional analytics.
  window['ga-disable-' + ID] = choice !== 'allow';
  const consent = (analytics) => ({
    analytics_storage: analytics,
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  function cleanURL(input) {
    try {
      const u = new URL(input);
      return (u.protocol === 'http:' || u.protocol === 'https:') ? u.origin + u.pathname : '';
    } catch (_) { return ''; }
  }
  function startAnalytics() {
    if (started || choice !== 'allow') return;
    started = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    gtag('consent', 'default', consent('denied'));
    gtag('consent', 'update', consent('granted'));
    gtag('js', new Date());
    gtag('config', ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: PREFIX,
      cookie_domain: location.hostname,
      cookie_path: BASE,
      cookie_expires: 15552000,
      page_location: cleanURL(location.href),
      page_referrer: cleanURL(document.referrer)
    });
    const tag = document.createElement('script');
    tag.id = 'va-ga4-google-tag';
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(tag);
  }
  // Clear only cookies created with this site's GA prefix; leave map and favorite
  // storage untouched. Both host-only and explicit host cookies are considered.
  function clearAnalyticsCookies() {
    try {
      const names = document.cookie.split(';').map(x => x.split('=')[0].trim())
        .filter(name => /^viceatlas(?:_ga|_gid|_gat)(?:_|$)/.test(name));
      for (const name of names) {
        for (const path of [BASE, '/GTA_World', '/']) {
          document.cookie = name + '=; Max-Age=0; Path=' + path + '; SameSite=Lax; Secure';
          document.cookie = name + '=; Max-Age=0; Path=' + path + '; Domain=' + location.hostname + '; SameSite=Lax; Secure';
        }
      }
    } catch (_) {}
  }
  function updateSettingsStatus() {
    const status = document.getElementById('va-analytics-settings-status');
    if (status) status.textContent = choice === 'allow' ? 'Optional analytics: allowed.' : choice === 'decline' ? 'Optional analytics: declined.' : 'Optional analytics: no choice made.';
  }
  function setChoice(next) {
    const wasRunning = started;
    choice = next;
    let saved = false;
    try {
      localStorage.setItem(KEY, next);
      saved = true;
    } catch (_) {}
    if (panel) panel.hidden = true;
    updateSettingsStatus();
    if (choice === 'allow') {
      startAnalytics();
    } else {
      window['ga-disable-' + ID] = true;
      if (wasRunning && typeof window.gtag === 'function') {
        window.gtag('consent', 'update', consent('denied'));
      }
      clearAnalyticsCookies();
      // Restart the page without the Google tag, after saving the opt-out.
      // When storage is blocked, don't reload: the active tab is disabled.
      if (wasRunning && saved) location.reload();
    }
    // Synchronize opt-out in another tab where consent storage is available.
  }
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY && event.key !== null) return;
    const value = event.key === null ? null : event.newValue;
    if (value === 'allow' && choice !== 'allow') {
      choice = 'allow';
      if (panel) panel.hidden = true;
      updateSettingsStatus();
      startAnalytics();
    } else if (value !== 'allow' && choice === 'allow') {
      choice = value === 'decline' ? 'decline' : null;
      window['ga-disable-' + ID] = true;
      if (started && typeof window.gtag === 'function') window.gtag('consent','update',consent('denied'));
      clearAnalyticsCookies();
      location.reload();
    } else if (value === 'decline') {
      choice = 'decline';
      if (panel) panel.hidden = true;
      updateSettingsStatus();
    } else if (value === null) {
      choice = null;
      updateSettingsStatus();
      if (panel) panel.hidden = false;
    }
  });
  function buildConsentPanel() {
    if (panel || !document.body) return;
    const styles = document.createElement('style');
    styles.id = 'va-analytics-consent-style';
    styles.textContent = `
#va-analytics-consent[hidden]{display:none!important}
#va-analytics-consent{position:fixed;right:16px;bottom:16px;z-index:2147483000;width:min(440px,calc(100% - 32px));padding:16px;background:#18282f;color:#eff7f6;border:1px solid #466168;border-radius:12px;box-shadow:0 8px 30px #0009;font:14px/1.45 system-ui,sans-serif;box-sizing:border-box}
#va-analytics-consent h2{font-size:17px;line-height:1.3;margin:0 0 7px;color:#f5f8fa}
#va-analytics-consent p{font-size:13px;line-height:1.5;color:#c2d1d5;margin:0 0 12px}
#va-analytics-consent a{color:#a8e4cc;text-decoration:underline}
#va-analytics-consent .va-analytics-actions{display:flex;gap:8px;flex-wrap:wrap}
#va-analytics-consent button{flex:1 1 130px;min-height:44px;padding:9px 10px;border:1px solid #6bb6a2;border-radius:7px;background:#263e41;color:#e5f4ef;font:700 13px/1.3 system-ui,sans-serif;cursor:pointer}
#va-analytics-consent button:hover{background:#355a53}
#va-analytics-consent button:focus-visible,#va-analytics-consent a:focus-visible{outline:2px solid #a8e4cc;outline-offset:3px}
@media(max-width:480px){#va-analytics-consent{right:10px;bottom:10px;width:calc(100% - 20px);padding:12px}}
`;
    document.head.appendChild(styles);
    panel = document.createElement('section');
    panel.id = 'va-analytics-consent';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', 'va-analytics-title');
    panel.hidden = choice !== null;
    panel.innerHTML = '<h2 id="va-analytics-title">Optional analytics</h2><p>With your permission, Google Analytics helps us understand website visits and usage. The tools work either way. <a href="cookies.html">Cookie settings</a> · <a href="privacy.html">Privacy policy</a></p><div class="va-analytics-actions"><button type="button" data-va-analytics="allow">Allow analytics</button><button type="button" data-va-analytics="decline">Decline analytics</button></div>';
    document.body.appendChild(panel);
    panel.querySelectorAll('[data-va-analytics]').forEach(button => {
      button.addEventListener('click', () => setChoice(button.dataset.vaAnalytics));
    });
    const settings = document.getElementById('va-analytics-settings');
    if (settings) settings.addEventListener('click', () => {
      panel.hidden = false;
      const focus = panel.querySelector('[data-va-analytics="allow"]');
      if (focus) focus.focus();
    });
    updateSettingsStatus();
  }
  if (choice === 'allow') startAnalytics();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildConsentPanel, { once: true });
  else buildConsentPanel();
})();
