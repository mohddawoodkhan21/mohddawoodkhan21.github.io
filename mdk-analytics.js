/* Portfolio analytics. Use only a verified public site code, never an API key.
   GoatCounter's browser endpoint: https://www.goatcounter.com/help/pixel */
(() => {
  'use strict';
  const site = 'mohddawoodkhan21';
  if (!/^[a-z0-9][a-z0-9-]{0,49}$/.test(site) ||
      location.origin !== 'https://mohddawoodkhan21.github.io' ||
      window.top !== window || window.__mdkCounts) return;
  window.__mdkCounts = true;

  const path = location.pathname === '/index.html' ? '/' : location.pathname;
  const pages = new Map([
    ['/', 'Portfolio'],
    ['/policy.html', 'Policy assistant demo'],
    ['/mdk-studies/0.html', 'Reporting overview'],
    ['/mdk-studies/1.html', 'Data architecture overview'],
    ['/mdk-studies/2.html', 'Enterprise AI'],
    ['/mdk-studies/AI.html', 'Policy answer evaluation'],
    ['/mdk-studies/Architecture.html', 'Data architecture and quality'],
    ['/mdk-studies/Journey.html', 'Power BI case study'],
    ['/mdk-studies/Dashboard.html', 'Interactive BI dashboard'],
    ['/mdk-studies/Water.html', 'Water resilience'],
    ['/mdk-studies/Green.html', 'Green infrastructure'],
    ['/mdk-studies/EPD.html', 'Product carbon footprints']
  ]);
  if (!pages.has(path)) return;
  const optKey = 'mdk-no-analytics';
  const browserOptOut = () => navigator.globalPrivacyControl === true ||
    navigator.doNotTrack === '1' || window.doNotTrack === '1';
  let excluded = false;
  function readPreference() {
    try { excluded = localStorage.getItem(optKey) === '1'; } catch {}
  }
  readPreference();
  const off = () => excluded || browserOptOut();
  function source() {
    try {
      const url = new URL(document.referrer);
      if (url.origin === location.origin) return '';
      const host = url.hostname;
      if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(host)) return 'LinkedIn';
      if (/(^|\.)github\.com$/.test(host)) return 'GitHub';
      if (/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com)$/.test(host)) return 'Search';
      return 'Other external';
    } catch { return ''; }
  }
  function count(key, title, event = true) {
    if (off() || document.prerendering) return;
    // No browser ID, cookies, full referrers, URL parameters or free text.
    const params = new URLSearchParams({p:key, t:title, rnd:String(Math.random())});
    if (event) params.set('e','1');
    else params.set('r',source());
    fetch('https://' + site + '.goatcounter.com/count?' + params, {
      method:'GET', mode:'no-cors', credentials:'omit', keepalive:true,
      referrerPolicy:'origin', cache:'no-store'
    }).catch(() => {}); // Never interrupt navigation or retry blocked hits.
  }
  let previous;
  function view() {
    if (document.prerendering) return;
    let suffix = '', name = pages.get(path);
    if (path === '/mdk-studies/EPD.html') {
      const jersey = /^#jersey(?:-|$)/.test(location.hash);
      suffix = jersey ? '#jersey' : '#apple';
      name = jersey ? 'Cycling jersey' : 'Fresh apples';
    } else if (['/mdk-studies/2.html','/mdk-studies/Water.html','/mdk-studies/Green.html'].includes(path)) {
      const full = location.hash === '#study';
      suffix = full ? '#study' : '';
      name += full ? ' case study' : ' overview';
    }
    if (previous === path + suffix) return;
    previous = path + suffix;
    count(previous,name,false);
  }
  if (document.prerendering) document.addEventListener('prerenderingchange',view,{once:true});
  if (document.visibilityState === 'visible') view();
  else document.addEventListener('visibilitychange', function firstView(){
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', firstView);
    view();
  });
  window.addEventListener('hashchange',view);
  // EPD changes products via history.replaceState, which emits no hashchange.
  if (path === '/mdk-studies/EPD.html') {
    document.addEventListener('click',e=>{
      if (e.target.closest('[data-item], #other')) setTimeout(view,0);
    },true);
  }

  const tabs = {work:'Selected work',experience:'Experience',education:'Education',skills:'Skills'};
  const topics = new Map([
    ['Business intelligence','business-intelligence'],
    ['Data quality and modelling','data-quality'],
    ['AI product delivery','ai-product-delivery'],
    ['AI evaluation and rollout','ai-evaluation'],
    ['Automation and governance','automation-governance']
  ]);
  const projects = new Map([
    ['Enterprise AI tools','enterprise-ai'],
    ['Data Architecture & Quality','data-architecture'],
    ['Risk & compliance reporting','risk-reporting'],
    ['Water Resilience & Decision Analytics','water-resilience'],
    ['Green Infrastructure Policy','green-infrastructure'],
    ['Product carbon footprints','carbon-footprints']
  ]);
  if (path === '/') {
    const activeTab = () => document.querySelector('[role=tab][aria-selected=true]')?.id.split('-trigger-').pop();
    let selected = activeTab() || 'work';
    // Radix changes aria-selected for pointer, touch and keyboard alike.
    new MutationObserver(()=>{
      const now = activeTab();
      if (!Object.hasOwn(tabs,now) || selected === now) return;
      selected = now;
      count('tab-'+now, 'Tab / '+tabs[now]);
    }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['aria-selected']});

    // Native details elements can mount already open. An actual closed-to-open
    // change, never the default open state, counts as a deliberate expansion.
    new MutationObserver(changes=>{
      for (const change of changes) {
        const node=change.target;
        if (change.oldValue !== null || !node.open || !node.isConnected ||
            !node.matches('.mdk-exp details')) continue;
        if (node.matches('.all-topics')) {
          count('experience-role-details','Experience / Reopen role details');
          continue;
        }
        const label=node.querySelector('summary')?.textContent.replace(/^\s*\d+\s*/,'').trim();
        const key=topics.get(label);
        if (key) count('experience-'+key, 'Experience / '+label);
      }
    }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open'],attributeOldValue:true});
  }

  const downloads = new Map([
    ['/Mohammad-Dawood-Khan-CV.pdf',['cv','CV']],
    ['/mdk-studies/01-Fresh-Apples-EPD-Analysis.pdf',['apples','Apple PDF']],
    ['/mdk-studies/02-Cycling-Jersey-EPD-Analysis.pdf',['jersey','Jersey PDF']],
    ['/mdk-studies/EPD-Calculation-Audit.xlsx',['workbook','LCA workbook']]
  ]);
  function activation(e) {
    const el = e.target.closest('button,a');
    if (!el || (e.type==='auxclick' && (e.button!==1 || !el.matches('a')))) return;
    if (el.matches('.project-card')) {
      const name=el.querySelector('.project-label')?.textContent.trim();
      if (projects.has(name)) count('project-'+projects.get(name),'Project / '+name);
    } else if (el.matches('.intro-actions [data-slot="dialog-trigger"]')) {
      count('contact-open','Contact / Open');
    } else if (el.matches('[aria-label="Copy email address"]')) {
      count('contact-copy','Contact / Copy email click');
    } else if (el.matches('a[href]')) {
      const url=new URL(el.href,location.href);
      if (url.protocol==='mailto:') count('contact-email','Contact / Email link');
      else if (url.hostname==='www.linkedin.com') count('contact-linkedin','Contact / LinkedIn');
      else if (url.hostname==='github.com') count('contact-github','Contact / GitHub');
      else if (url.origin===location.origin && downloads.has(url.pathname)) {
        const [key,name]=downloads.get(url.pathname);
        count('download-'+key,'Download click / '+name);
      } else if (el.closest('.mdk-exp') && pages.has(url.pathname)) {
        const id=url.pathname.split('/').pop().split('.')[0];
        count('experience-link-'+id,'Experience link / '+pages.get(url.pathname));
      }
    }
  }
  document.addEventListener('click',activation,true);
  document.addEventListener('auxclick',activation,true);

  // Keep the privacy controls independent of the site's React and study layouts.
  const settings = document.createElement('mdk-privacy');
  const panel = settings.attachShadow({mode:'open'});
  panel.innerHTML = `<style>
    :host{display:block;width:min(88%,980px);font:13px/1.6 var(--font,system-ui,sans-serif);color:var(--muted,#555);margin:0 auto}
    details{padding:10px 0 18px}
    summary{text-align:center;cursor:pointer;list-style:none;padding:6px}
    summary::-webkit-details-marker{display:none}
    summary::after{content:" +";color:var(--orange,#cf470b)}
    details[open] summary::after{content:" −"}
    section{margin:8px auto 0;max-width:65ch;border-top:1px solid var(--edge,#aaa)}
    button,a{font:inherit;color:var(--ink,#222);text-underline-offset:3px}
    button{border:1px solid var(--edge,#aaa);border-radius:24px;padding:8px 16px;cursor:pointer;background:transparent}
    button:disabled{display:none}
    @media print{:host{display:none}}
    </style>
    <details>
      <summary>Privacy and analytics</summary>
      <section>
        <p>Mohammad Dawood Khan uses <a href="https://www.goatcounter.com/help/privacy" rel="noopener noreferrer" target="_blank">GoatCounter</a> to understand which projects interest visitors. It counts pages, section opens, download clicks and contact actions. Reports also include broad traffic sources, browser, device and approximate location.</p>
        <p>GoatCounter processes your IP address and browser information to estimate unique visits. This site sends no tracking cookies, form contents or URL query strings to GoatCounter. For questions, <a href="mailto:mohddawoodkhan21@gmail.com">email Mohammad</a>.</p>
        <p id="state" aria-live="polite"></p>
        <button type="button"></button>
      </section>
    </details>`;
  const button = panel.querySelector('button');
  function refresh() {
    button.disabled=browserOptOut();
    button.textContent=excluded?'Allow analytics':'Turn off analytics';
    panel.getElementById('state').textContent=browserOptOut()
      ? 'Analytics are off because your browser requested privacy.'
      : excluded ? 'Analytics are off for this browser.' :
        'Analytics are on. If you turn them off, this browser saves that preference on this site.';
  }
  button.addEventListener('click',()=>{
    excluded=!excluded;
    let saved=true;
    try {
      if (excluded) localStorage.setItem(optKey,'1');
      else localStorage.removeItem(optKey);
    } catch { saved=false; }
    refresh();
    if (!saved) panel.getElementById('state').textContent='Analytics are '+(excluded?'off':'on')+' for this page only. Your browser blocked saving this preference.';
  });
  function sync() { readPreference();refresh(); }
  window.addEventListener('storage',e=>{ if (e.key===optKey || e.key===null) sync(); });
  window.addEventListener('pageshow',e=>{if(e.persisted) sync()});
  refresh();
  document.body.append(settings);
})();
