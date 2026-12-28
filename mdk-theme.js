/* Use the same user preference in dialogs, in separate tabs and on return. */
(() => {
  const view = document.currentScript.dataset.view;
  const root = document.documentElement;
  const embedded = window.parent !== window;
  const key = 'portfolio-theme';
  const theme = dark => root.classList.toggle('dark', dark);
  function sync() {
    try {
      if (embedded) {
        theme(parent.document.documentElement.classList.contains('dark'));
        return;
      }
    } catch {}
    try { theme(localStorage.getItem(key) === 'dark'); } catch {}
  }
  if (view !== 'home') {
    root.dataset.mdk = view;
    if (embedded) root.dataset.mdkFrame = '';
  }
  sync();
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) sync();
  });
  window.addEventListener('pageshow', e => { if(e.persisted) sync(); });
  if (embedded) {
    try {
      const observer = new MutationObserver(sync);
      observer.observe(parent.document.documentElement,{attributes:true,attributeFilter:['class']});
      window.addEventListener('pagehide', e => { if(!e.persisted) observer.disconnect(); });
    } catch {}
  }
  if (view === 'home') return;
  document.addEventListener('DOMContentLoaded', () => {
    if (embedded) {
      // Keep short dialogs snug around the text and let long ones scroll.
      const card = document.querySelector('.mdk-overview');
      const frame = window.frameElement;
      const dialog = frame && frame.closest('.detail-dialog');
      if (card && dialog) {
        const fit = () => {
          if (card.offsetHeight > 0) dialog.style.setProperty('--mdk-frame-height', card.offsetHeight+'px');
        };
        document.addEventListener('keydown', event => {
          if (event.key === 'Escape' && !event.defaultPrevented) {
            dialog.querySelector('[data-slot=dialog-close]')?.click();
          }
        });
        fit();
        if (window.ResizeObserver) new ResizeObserver(fit).observe(card);
      }
      return;
    }
    const dash = view === 'dashboard';
    const bar = document.createElement('mdk-theme-bar');
    const shadow = bar.attachShadow({mode:'open'});
    const svg = (contents) => '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+contents+'</svg>';
    const moon = svg('<path d="M20.99 12.96A9 9 0 0 1 11.04 3 9 9 0 1 0 21 12.96Z"/>');
    const sun = svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>');
    shadow.innerHTML = `<style>
      :host{display:block;color:var(--ink);font-family:var(--font)}
      div{display:flex;align-items:center;justify-content:space-between;margin:auto;
        width:var(--bar-width,min(88%,800px));height:68px;border-bottom:1px solid var(--edge)}
      a{font-size:26px;line-height:1;font-weight:830;letter-spacing:-.09em;text-decoration:none;color:inherit}
      b{color:var(--orange)}
      button{color:inherit;display:grid;place-items:center;background:transparent;
        border:0;width:38px;height:38px;padding:0;cursor:pointer;border-radius:50%}
      button:hover{background:var(--hover)}
      :focus-visible{outline:2px solid var(--orange);outline-offset:3px}
      @media(max-width:560px){div{height:58px}a{font-size:23px}}
    </style>` + (dash ? '<button type="button"></button>' : '<div><a href="/" aria-label="Mohammad Dawood Khan, portfolio home">MDK<b>.</b></a><button type="button"></button></div>');
    const button = shadow.querySelector('button');
    function update() {
      const dark = root.classList.contains('dark');
      button.title = dark ? 'Use light theme' : 'Use dark theme';
      button.setAttribute('aria-label', button.title);
      button.innerHTML = dark ? sun : moon;
    }
    update();
    new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['class']});
    button.addEventListener('click', () => {
      const dark = root.classList.toggle('dark');
      try { localStorage.setItem(key, dark ? 'dark' : 'light'); } catch {}
    });
    if (dash) document.querySelector('header .top .row:last-child').append(bar);
    else document.body.prepend(bar);
  });
})();
