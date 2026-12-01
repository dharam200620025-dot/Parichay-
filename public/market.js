/* market.js - Feature 3: skill-gap and market matcher (load AFTER builder.js) */
(function(){
  // Mock keyword database, most valuable keywords first. Replace with an API call later.
  const DB = {
    'full-stack developer': {alias: ['full stack', 'fullstack', 'web developer', 'mern'], kw: ['javascript', 'html', 'css', 'react', 'node.js', 'express', 'mongodb', 'sql', 'rest api', 'git', 'typescript', 'docker', 'testing', 'aws']},
    'frontend developer': {alias: ['front end', 'front-end', 'ui developer'], kw: ['javascript', 'html', 'css', 'react', 'typescript', 'responsive', 'git', 'accessibility', 'tailwind', 'testing', 'performance']},
    'backend developer': {alias: ['back end', 'back-end', 'api developer'], kw: ['node.js', 'python', 'sql', 'rest api', 'express', 'mongodb', 'git', 'docker', 'authentication', 'testing', 'aws']},
    'data analyst': {alias: ['data analysis', 'business analyst'], kw: ['sql', 'excel', 'python', 'pandas', 'power bi', 'tableau', 'statistics', 'data visualization', 'dashboard', 'etl', 'a/b testing']},
    'software engineer': {alias: ['programmer', 'sde', 'developer'], kw: ['data structures', 'algorithms', 'python', 'java', 'c++', 'git', 'sql', 'oop', 'testing', 'operating system', 'dbms']},
    'mechanical engineer': {alias: ['mechanical', 'design engineer'], kw: ['autocad', 'solidworks', 'thermodynamics', 'cad', 'manufacturing', 'matlab', 'ansys', 'fluid mechanics', 'project']}
  };
  function findRole(q){
    q = q.toLowerCase().trim(); if(!q) return null;
    return Object.keys(DB).find(k => k.includes(q) || q.includes(k) || DB[k].alias.some(a => q.includes(a))) || null;
  }
  // Scan skills + summary + experience text; returns {role, score, missing}.
  function analyze(roleText){
    const role = findRole(roleText); if(!role) return null;
    const text = [val('f-skills'), val('f-summary'), JSON.stringify(getEntries('exp'))].join(' ').toLowerCase();
    const has = k => text.includes(k), kws = DB[role].kw, hit = kws.filter(has);
    return {role, score: Math.round(hit.length / kws.length * 100), missing: kws.filter(k => !has(k)).slice(0, 3)};
  }
  const host = document.querySelector('.builder-tools'); if(!host) return;
  host.insertAdjacentHTML('beforebegin', '<div class="pf-card"><h4>Market Check</h4><input id="pfRole" placeholder="Target role, e.g. Full-Stack Developer"><div class="pf-row"><button type="button" class="btn btn-gold" id="pfMarketBtn">Market Check</button></div><div id="pfMarket"></div></div>');
  document.getElementById('pfRole').value = val('f-role');
  document.getElementById('pfMarketBtn').onclick = () => {
    const out = document.getElementById('pfMarket'), r = analyze(document.getElementById('pfRole').value);
    if(!r){ out.innerHTML = '<p class="bad">Role not found. Try: ' + Object.keys(DB).join(', ') + '.</p>'; return; }
    out.innerHTML = '<div class="score" style="font-family:Fraunces,serif;font-size:20px;margin-top:8px">ATS Match: ' + r.score + '%</div><div class="pf-bar"><i style="width:' + r.score + '%"></i></div>' +
      (r.missing.length ? '<p>Add these high-value keywords to your skills or projects:</p><ul>' + r.missing.map(k => '<li>' + esc(k) + '</li>').join('') + '</ul>' : '<p class="ok">Great coverage for this role.</p>');
  };
  window.PfMarket = {DB, analyze};
})();
