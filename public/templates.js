(function(){
  const grid = document.getElementById('tplGrid');
  MORE.forEach(x => {
    const c = document.createElement('div'); c.className = 'tpl-card'; c.dataset.tpl = x[0]; c.dataset.name = x[1];
    c.innerHTML = '<div class="tpl-thumb"><div class="mini-bar" style="background:' + x[2] + ';width:55%"></div><div class="mini-line" style="width:60%"></div><div class="mini-line"></div><div class="mini-line" style="width:85%"></div></div><div class="tpl-meta"><div><h4>' + x[1] + '</h4><span>' + x[4] + '</span></div><span class="tpl-pick">Use \u2192</span></div>';
    grid.appendChild(c);
  });
  document.querySelectorAll('.tpl-card').forEach(c => c.addEventListener('click', () => {
    try{ localStorage.setItem('parichay_tpl', c.dataset.tpl); }catch(e){}
    location.href = 'build.html';
  }));
})();
