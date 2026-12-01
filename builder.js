  /*------------ templates ------------------*/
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

  
  const paper = document.getElementById('resumePaper'), band = paper.querySelector('.rp-band'), tplNameEl = document.getElementById('activeTplName');
  const allThemes = TPLS.map(x => x[0]);
  let curTpl = 'theme-t1';
  function selectTemplate(c){
    curTpl = c.dataset.tpl;
    allThemes.forEach(t => paper.classList.remove(t));
    paper.classList.add(curTpl);
    paper.classList.toggle('theme-x', parseInt(curTpl.slice(7), 10) > 6);
    band.style.display = (curTpl === 'theme-t2') ? 'block' : 'none';
    tplNameEl.textContent = c.dataset.name;
    try{ localStorage.setItem('parichay_tpl', curTpl); }catch(e){}
  }
  let savedTpl = 'theme-t1'; try{ savedTpl = localStorage.getItem('parichay_tpl') || 'theme-t1'; }catch(e){}
  selectTemplate(tplByClass(savedTpl));
/* ---------------- Live resume preview ---------------- */
  let resumePhotoDataUrl = null;

  function renderResume(){
    document.getElementById('rp-name').textContent = val('f-name') || 'Your Name';
    document.getElementById('rp-role').textContent = val('f-role');
    document.getElementById('rp-email').textContent = val('f-email');
    document.getElementById('rp-phone').textContent = val('f-phone');
    document.getElementById('rp-loc').textContent = val('f-loc');
    document.getElementById('rp-summary').textContent = val('f-summary');
    renderList('rp-exp', getEntries('exp')); renderList('rp-edu', getEntries('edu'));

    const skillsWrap = document.getElementById('rp-skills');
    skillsWrap.innerHTML = '';
    val('f-skills').split(',').map(s => s.trim()).filter(Boolean).forEach(s => {
      const span = document.createElement('span');
      span.textContent = s;
      skillsWrap.appendChild(span);
    });

    const showPhoto = document.getElementById('f-show-photo').checked && !!resumePhotoDataUrl;
    const photoWrap = document.getElementById('rp-photo-wrap');
    if(showPhoto){
      document.getElementById('rp-photo').src = resumePhotoDataUrl;
      photoWrap.style.display = 'block';
    } else {
      photoWrap.style.display = 'none';
    }
  }
  function val(id){ return document.getElementById(id).value; }
  renderResume();


  function handlePhotoUpload(e){
    readImageFile(e.target.files[0], (dataUrl) => {
      resumePhotoDataUrl = dataUrl;
      document.getElementById('resumeAvatarPreview').innerHTML = '<img src="' + dataUrl + '" alt="">';
      document.getElementById('removePhotoBtn').style.display = 'block';
      const chk = document.getElementById('f-show-photo');
      chk.disabled = false;
      chk.checked = true;
      renderResume();
      showToast('Photo added to your resume');
    });
  }
  function removePhoto(){
    resumePhotoDataUrl = null;
    document.getElementById('resumeAvatarPreview').innerHTML = 'No photo';
    document.getElementById('removePhotoBtn').style.display = 'none';
    document.getElementById('f-photo').value = '';
    const chk = document.getElementById('f-show-photo');
    chk.checked = false;
    chk.disabled = true;
    renderResume();
  }

  function saveDraft(){
    const draft = {
      name: val('f-name'), role: val('f-role'), email: val('f-email'), phone: val('f-phone'),
      loc: val('f-loc'), summary: val('f-summary'), exp: getEntries('exp'), edu: getEntries('edu'), skills: val('f-skills'),
      photo: resumePhotoDataUrl, showPhoto: document.getElementById('f-show-photo').checked
    };
    try{ localStorage.setItem('parichay_draft', JSON.stringify(draft)); showToast('Draft saved on this device'); }
    catch(e){ showToast('Could not save draft — try a smaller photo'); }
  }
  (function loadDraft(){
    try{
      const raw = localStorage.getItem('parichay_draft');
      if(!raw) return;
      const d = JSON.parse(raw);
      document.getElementById('f-name').value = d.name ?? val('f-name');
      document.getElementById('f-role').value = d.role ?? val('f-role');
      document.getElementById('f-email').value = d.email ?? val('f-email');
      document.getElementById('f-phone').value = d.phone ?? val('f-phone');
      document.getElementById('f-loc').value = d.loc ?? val('f-loc');
      document.getElementById('f-summary').value = d.summary ?? val('f-summary');
      if(Array.isArray(d.exp)) setEntries('exp', d.exp);
      if(Array.isArray(d.edu)) setEntries('edu', d.edu);
      document.getElementById('f-skills').value = d.skills ?? val('f-skills');
      if(d.photo){
        resumePhotoDataUrl = d.photo;
        document.getElementById('resumeAvatarPreview').innerHTML = '<img src="' + d.photo + '" alt="">';
        document.getElementById('removePhotoBtn').style.display = 'block';
        const chk = document.getElementById('f-show-photo');
        chk.disabled = false;
        chk.checked = d.showPhoto !== false;
      }
      renderResume();
    }catch(e){}
  })();

  /* multiple entries */
  function addEntry(type, v){
    v = v || {};
    const d = document.createElement('div'); d.className = 'entry';
    d.innerHTML = '<button type="button" class="rm" aria-label="Remove">\u00d7</button>' +
      '<input data-k="t" placeholder="' + (type === 'exp' ? 'Role, organisation, dates' : 'Degree, institute, years') + '" value="' + esc(v.t) + '">' +
      (type === 'exp' ? '<textarea data-k="d" rows="2" placeholder="What you did and achieved">' + esc(v.d) + '</textarea>' +
        '<input data-k="g" placeholder="GitHub URL (optional)" value="' + esc(v.g) + '">' +
        '<input data-k="u" placeholder="Live demo / sandbox URL (CodePen, CodeSandbox, deployed app)" value="' + esc(v.u) + '">' : '');
    d.querySelector('.rm').onclick = () => { d.remove(); renderResume(); };
    d.addEventListener('input', renderResume);
    document.getElementById(type + 'List').appendChild(d);
    renderResume();
  }
  function getEntries(type){
    return [...document.querySelectorAll('#' + type + 'List .entry')].map(e => ({
      t: e.querySelector('[data-k=t]').value, d: (e.querySelector('[data-k=d]') || {}).value || '',
      g: (e.querySelector('[data-k=g]') || {}).value || '', u: (e.querySelector('[data-k=u]') || {}).value || '' })).filter(x => x.t || x.d);
  }
  function setEntries(type, arr){ document.getElementById(type + 'List').innerHTML = ''; arr.forEach(v => addEntry(type, v)); }
  function renderList(id, arr){
    document.getElementById(id).innerHTML = arr.map(x => '<div class="rp-item"><b>' + esc(x.t) + '</b>' + (x.d ? '<span>' + esc(x.d) + '</span>' : '') + (window.PfSandbox ? PfSandbox.links(x) : '') + '</div>').join('');
  }
  if(!document.querySelector('#expList .entry')){
    addEntry('exp', {t:'Design Intern, Bansal Fabrication \u2014 summer 2025', d:'Redesigned a conveyor bracket, cutting material use by 18%.'});
    addEntry('exp', {t:'Final Year Project: Solar-assisted water pump', d:'Built and tested a working prototype with a 3-member team.'});
  }
  if(!document.querySelector('#eduList .entry')) addEntry('edu', {t:'B.Tech, Mechanical Engineering \u2014 ASM Polytechnic, Mathura (2022\u20132026)'});

  /* ATS check */
  function runATS(){
    const exp = getEntries('exp'), edu = getEntries('edu'), sk = val('f-skills').split(',').filter(s => s.trim()), sum = val('f-summary').trim();
    const checks = [
      [/^\S+@\S+\.\S+$/.test(val('f-email')), 'Valid email address'],
      [val('f-phone').replace(/\D/g, '').length >= 10, 'Phone number with at least 10 digits'],
      [sum.length >= 120 && sum.length <= 600, 'Summary of 120\u2013600 characters (now ' + sum.length + ')'],
      [exp.length > 0 && exp.every(x => x.d.length > 20), 'Every experience entry has a description'],
      [exp.some(x => /\d/.test(x.d)), 'At least one measurable result (a number or percentage)'],
      [edu.length > 0, 'Education section filled'],
      [sk.length >= 5, 'At least 5 skills (now ' + sk.length + ')'],
      [val('f-role').trim().length > 2, 'Target job title present'],
      [!document.getElementById('f-show-photo').checked, 'Photo hidden (many ATS portals ignore photos; hide it for company portals)']
    ];
    const ok = checks.filter(c => c[0]).length;
    document.getElementById('atsOut').innerHTML = '<div class="score">ATS score: ' + Math.round(ok / checks.length * 100) + '%</div><ul style="padding:0">' +
      checks.map(c => '<li class="' + (c[0] ? 'ok' : 'bad') + '">' + (c[0] ? '\u2714 ' : '\u2718 ') + c[1] + '</li>').join('') + '</ul>';
  }

  /* accounts, share link, admin (claude.ai runtime) */
    function resumeData(){
    return { name: val('f-name'), role: val('f-role'), email: val('f-email'), phone: val('f-phone'), loc: val('f-loc'), summary: val('f-summary'),
      skills: val('f-skills'), exp: getEntries('exp'), edu: getEntries('edu'), tpl: curTpl, updated: Date.now() };
  }
  function applyData(d){
    [['name','f-name'],['role','f-role'],['email','f-email'],['phone','f-phone'],['loc','f-loc'],['summary','f-summary'],['skills','f-skills']].forEach(p => { if(typeof d[p[0]] === 'string') document.getElementById(p[1]).value = d[p[0]]; });
    if(Array.isArray(d.exp)) setEntries('exp', d.exp.map(x => ({t: String(x.t || ''), d: String(x.d || ''), g: String(x.g || ''), u: String(x.u || '')})));
    if(Array.isArray(d.edu)) setEntries('edu', d.edu.map(x => ({t: String(x.t || ''), d: ''})));
    if(typeof d.tpl === 'string') selectTemplate(tplByClass(d.tpl));
    if(typeof d.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(d.photo)){
      resumePhotoDataUrl = d.photo; const k = document.getElementById('f-show-photo'); k.disabled = false; k.checked = true;
      document.getElementById('resumeAvatarPreview').innerHTML = '<img src="' + d.photo + '" alt="">'; document.getElementById('removePhotoBtn').style.display = 'block';
    }
    renderResume();
  }
  function smallPhoto(url){
    return new Promise(r => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 200; const s = Math.min(i.width, i.height);
      c.getContext('2d').drawImage(i, (i.width - s) / 2, (i.height - s) / 2, s, s, 0, 0, 200, 200); r(c.toDataURL('image/jpeg', 0.7)); }; i.onerror = () => r(null); i.src = url; });
  }
  async function cloudSave(){
    if(!cdb || !cuid) return false;
    const d = resumeData(); d.photo = (resumePhotoDataUrl && document.getElementById('f-show-photo').checked) ? await smallPhoto(resumePhotoDataUrl) : null;
    try{ await cdb.doc('resumes/' + cuid).set(d); return true; }catch(e){ return false; }
  }
  const _saveDraft = saveDraft;
  saveDraft = function(){ _saveDraft(); cloudSave(); };
  async function shareResume(){
    if(!cdb || !cuid){ showToast('Sharing needs a claude.ai sign-in. Open this page from your claude.ai account.'); return; }
    if(!(await cloudSave())){ showToast('Could not save your resume to share it'); return; }
    const link = SITE + '#u' + cuid;
    document.getElementById('atsOut').innerHTML = '<div class="score">Share link</div><p>People who can open this site can view your resume here:</p><input readonly value="' + esc(link) + '" onfocus="this.select()">';
    try{ await navigator.clipboard.writeText(link); showToast('Link copied'); }catch(e){}
  }
  async function loadAdmin(user){
    if(!(await user.isOwner())) return;
    document.getElementById('adminPanel').style.display = 'block';
    const snap = await cdb.collection('resumes').get();
    document.getElementById('adminSummary').textContent = snap.size + ' resume(s) saved by accounts on this site.';
    const body = document.getElementById('adminRows'); body.innerHTML = '';
    snap.docs.forEach(s => { const d = s.data() || {}; const tr = document.createElement('tr');
      [d.name, d.role, d.tpl, SITE + '#u' + s.id].forEach(v => { const td = document.createElement('td'); td.textContent = v == null ? '' : v; tr.appendChild(td); });
      const td = document.createElement('td'); const b = document.createElement('button'); b.className = 'btn btn-dark'; b.textContent = 'Delete';
      b.onclick = async () => { await cdb.doc('resumes/' + s.id).delete(); tr.remove(); }; td.appendChild(b); tr.appendChild(td); body.appendChild(tr); });
  }

  cloudReady.then(async ok => {
    if(!ok) return;
    try{
      const m = /^#u([\w~.-]+)$/.exec(location.hash);
      if(m){
        const s = await cdb.doc('resumes/' + m[1]).get();
        if(s.exists){ applyData(s.data()); document.body.classList.add('view-only'); const b = document.getElementById('viewBanner'); b.style.display = 'block';
          b.textContent = 'You are viewing a shared resume' + (m[1] === cuid ? ' (your own)' : '') + '. Use Download / Print to save it.'; }
      } else {
        const mine = await cdb.doc('resumes/' + cuid).get(); if(mine.exists) applyData(mine.data());
      }
      await loadAdmin(cuser);
    }catch(e){}
  });
