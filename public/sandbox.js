/* sandbox.js - Feature 2: live demo badges that open in an in-page modal (load BEFORE builder.js) */
(function(){
  // Accept https links only; convert common "share" URLs into their embeddable form.
  function embedUrl(u){
    try{
      const x = new URL(u); if(x.protocol !== 'https:') return null;
      const h = x.hostname.replace(/^www\./, '');
      if(h === 'codepen.io') x.pathname = x.pathname.replace('/pen/', '/embed/');
      if(h === 'codesandbox.io' && !x.pathname.startsWith('/embed/')) x.pathname = x.pathname.replace(/^\/(s|p\/sandbox)\//, '/embed/');
      if(h === 'stackblitz.com') x.searchParams.set('embed', '1');
      return x.href;
    }catch(e){ return null; }
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // HTML shown under a project on the resume: GitHub link + interactive demo badge.
  function links(x){
    let h = '';
    if(x.g && embedUrl(x.g)) h += '<a class="rp-link" href="' + esc(embedUrl(x.g)) + '" target="_blank" rel="noopener noreferrer">GitHub</a>';
    if(x.u && embedUrl(x.u)) h += '<button type="button" class="demo-badge" data-url="' + esc(x.u) + '">\u25B6 Live demo</button>';
    return h ? '<div>' + h + '</div>' : '';
  }
  document.body.insertAdjacentHTML('beforeend', '<div class="pf-modal" id="pfModal"><div class="box"><div class="bar"><span id="pfModalLink"></span><button type="button" class="btn btn-dark" id="pfModalClose" style="padding:6px 12px">Close</button></div><iframe id="pfFrame" title="Project preview"></iframe></div></div>');
  const modal = document.getElementById('pfModal'), frame = document.getElementById('pfFrame');
  function open(u){
    const src = embedUrl(u); if(!src) return;
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups'); // no top-navigation, no downloads
    frame.referrerPolicy = 'no-referrer'; frame.src = src;
    document.getElementById('pfModalLink').innerHTML = 'Some sites refuse to be embedded. <a href="' + esc(src) + '" target="_blank" rel="noopener noreferrer">Open in a new tab</a>';
    modal.classList.add('open');
  }
  function close(){ modal.classList.remove('open'); frame.src = 'about:blank'; }
  document.addEventListener('click', e => { const b = e.target.closest('.demo-badge'); if(b) open(b.dataset.url); if(e.target === modal) close(); });
  document.getElementById('pfModalClose').onclick = close;
  document.addEventListener('keydown', e => { if(e.key === 'Escape') close(); });
  window.PfSandbox = {embedUrl, links};
})();
