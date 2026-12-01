/* ---------------- Mobile nav ---------------- */
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mainNav = document.getElementById('mainNav');
  hamburgerBtn.addEventListener('click', () => mainNav.classList.toggle('open'));
  mainNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mainNav.classList.remove('open')));

  /* ---------------- Toast ---------------- */
  function showToast(msg){
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* testimonial slider */
  (function(){
    const t = document.getElementById('trustTrack'); if(!t) return;
    const n = t.children.length, dots = document.getElementById('trustDots'); let i = 0, timer;
    function go(k){ i = (k + n) % n; t.style.transform = 'translateX(-' + (i * 100) + '%)'; [...dots.children].forEach((d, j) => d.classList.toggle('on', j === i)); }
    function restart(){ clearInterval(timer); if(!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => go(i + 1), 5000); }
    for(let k = 0; k < n; k++){ const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show testimonial ' + (k + 1)); b.onclick = () => { go(k); restart(); }; dots.appendChild(b); }
    t.parentElement.addEventListener('mouseenter', () => clearInterval(timer)); t.parentElement.addEventListener('mouseleave', restart);
    go(0); restart();
  })();

  /* ---------------- Auth modal ---------------- */
  const authOverlay = document.getElementById('authOverlay');
  function openAuth(tab){
    authOverlay.classList.add('open');
    switchAuthTab(tab || 'login');
  }
  function closeAuth(){ authOverlay.classList.remove('open'); }
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeAuth(); });

  function switchAuthTab(tab){
    const isLogin = tab === 'login';
    document.getElementById('tabLoginBtn').classList.toggle('active', isLogin);
    document.getElementById('tabSignupBtn').classList.toggle('active', !isLogin);
    document.getElementById('loginForm').classList.toggle('active', isLogin);
    document.getElementById('signupForm').classList.toggle('active', !isLogin);
  }

  function getUsers(){
    try{ return JSON.parse(localStorage.getItem('parichay_users') || '{}'); }catch(e){ return {}; }
  }
  function setUsers(u){ localStorage.setItem('parichay_users', JSON.stringify(u)); }

  function handleSignup(e){
    e.preventDefault();
    const name = document.getElementById('su-name').value.trim();
    const email = document.getElementById('su-email').value.trim().toLowerCase();
    const pass = document.getElementById('su-pass').value;
    const err = document.getElementById('signupError');
    if(!name || !email || pass.length < 6){ err.style.display = 'block'; return; }
    err.style.display = 'none';
    const users = getUsers();
    users[email] = { name, pass, avatar: signupPhotoDataUrl };
    setUsers(users);
    signInAs(name, email, signupPhotoDataUrl);
    showToast('Account created — welcome, ' + name.split(' ')[0]);
    closeAuth();
  }

  function handleLogin(e){
    e.preventDefault();
    const email = document.getElementById('li-email').value.trim().toLowerCase();
    const pass = document.getElementById('li-pass').value;
    const err = document.getElementById('loginError');
    const users = getUsers();
    if(users[email] && users[email].pass === pass){
      err.style.display = 'none';
      signInAs(users[email].name, email, users[email].avatar);
      showToast('Welcome back, ' + users[email].name.split(' ')[0]);
      closeAuth();
    } else {
      err.style.display = 'block';
    }
  }

  function signInAs(name, email, avatar){
    localStorage.setItem('parichay_session', JSON.stringify({name, email, avatar: avatar || null}));
    reflectSession();
  }
  function logout(){
    localStorage.removeItem('parichay_session');
    reflectSession();
    showToast('Logged out');
  }
  function reflectSession(){
    const raw = localStorage.getItem('parichay_session');
    const authButtons = document.getElementById('authButtons');
    const userChip = document.getElementById('userChip');
    if(raw){
      const s = JSON.parse(raw);
      authButtons.style.display = 'none';
      userChip.style.display = 'flex';
      document.getElementById('userName').textContent = s.name.split(' ')[0];
      const avatarEl = document.getElementById('userAvatar');
      avatarEl.innerHTML = s.avatar ? ('<img src="' + s.avatar + '" alt="">') : s.name.charAt(0).toUpperCase();
    } else {
      authButtons.style.display = 'flex';
      userChip.style.display = 'none';
    }
  }
  reflectSession();

    function readImageFile(file, onDone){
    if(!file) return;
    if(!file.type.startsWith('image/')){ showToast('Please choose an image file'); return; }
    if(file.size > 3 * 1024 * 1024){ showToast('Please choose an image under 3MB'); return; }
    const reader = new FileReader();
    reader.onload = () => onDone(reader.result);
    reader.readAsDataURL(file);
  }
  let signupPhotoDataUrl = null;
  function handleSignupPhotoUpload(e){
    readImageFile(e.target.files[0], (dataUrl) => {
      signupPhotoDataUrl = dataUrl;
      document.getElementById('signupAvatarPreview').innerHTML = '<img src="' + dataUrl + '" alt="">';
      document.getElementById('removeSignupPhotoBtn').style.display = 'block';
    });
  }
  function removeSignupPhoto(){
    signupPhotoDataUrl = null;
    document.getElementById('signupAvatarPreview').innerHTML = 'No photo';
    document.getElementById('removeSignupPhotoBtn').style.display = 'none';
    document.getElementById('su-photo').value = '';
  }

function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

  /* languages */
  const LANGS = {
    en:['English','Home|Templates|Build|Contact|Log in|Get started|Full name|Summary|Experience / Projects|Education|Skills|Download / Print'],
    hi:['\u0939\u093f\u0928\u094d\u0926\u0940','\u0939\u094b\u092e|\u091f\u0947\u092e\u094d\u092a\u0932\u0947\u091f|\u092c\u0928\u093e\u090f\u0901|\u0938\u0902\u092a\u0930\u094d\u0915|\u0932\u0949\u0917 \u0907\u0928|\u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902|\u092a\u0942\u0930\u093e \u0928\u093e\u092e|\u0938\u093e\u0930\u093e\u0902\u0936|\u0905\u0928\u0941\u092d\u0935 / \u092a\u094d\u0930\u094b\u091c\u0947\u0915\u094d\u091f|\u0936\u093f\u0915\u094d\u0937\u093e|\u0915\u094c\u0936\u0932|\u0921\u093e\u0909\u0928\u0932\u094b\u0921 / \u092a\u094d\u0930\u093f\u0902\u091f'],
    bn:['\u09ac\u09be\u0982\u09b2\u09be','\u09b9\u09cb\u09ae|\u099f\u09c7\u09ae\u09aa\u09cd\u09b2\u09c7\u099f|\u09a4\u09c8\u09b0\u09bf \u0995\u09b0\u09c1\u09a8|\u09af\u09cb\u0997\u09be\u09af\u09cb\u0997|\u09b2\u0997 \u0987\u09a8|\u09b6\u09c1\u09b0\u09c1 \u0995\u09b0\u09c1\u09a8|\u09aa\u09c1\u09b0\u09cb \u09a8\u09be\u09ae|\u09b8\u09be\u09b0\u09be\u0982\u09b6|\u0985\u09ad\u09bf\u099c\u09cd\u099e\u09a4\u09be / \u09aa\u09cd\u09b0\u0995\u09b2\u09cd\u09aa|\u09b6\u09bf\u0995\u09cd\u09b7\u09be|\u09a6\u0995\u09cd\u09b7\u09a4\u09be|\u09a1\u09be\u0989\u09a8\u09b2\u09cb\u09a1 / \u09aa\u09cd\u09b0\u09bf\u09a8\u09cd\u099f'],
    ur:['\u0627\u0631\u062f\u0648','\u06c1\u0648\u0645|\u0679\u06cc\u0645\u067e\u0644\u06cc\u0679\u0633|\u0628\u0646\u0627\u0626\u06cc\u06ba|\u0631\u0627\u0628\u0637\u06c1|\u0644\u0627\u06af \u0627\u0646|\u0634\u0631\u0648\u0639 \u06a9\u0631\u06cc\u06ba|\u067e\u0648\u0631\u0627 \u0646\u0627\u0645|\u062e\u0644\u0627\u0635\u06c1|\u062a\u062c\u0631\u0628\u06c1 / \u067e\u0631\u0648\u062c\u06cc\u06a9\u0679\u0633|\u062a\u0639\u0644\u06cc\u0645|\u0645\u06c1\u0627\u0631\u062a\u06cc\u06ba|\u0688\u0627\u0624\u0646 \u0644\u0648\u0688 / \u067e\u0631\u0646\u0679'],
    es:['Espa\u00f1ol','Inicio|Plantillas|Crear|Contacto|Iniciar sesi\u00f3n|Empezar|Nombre completo|Resumen|Experiencia / Proyectos|Educaci\u00f3n|Habilidades|Descargar / Imprimir'],
    fr:['Fran\u00e7ais','Accueil|Mod\u00e8les|Cr\u00e9er|Contact|Connexion|Commencer|Nom complet|R\u00e9sum\u00e9|Exp\u00e9rience / Projets|Formation|Comp\u00e9tences|T\u00e9l\u00e9charger / Imprimer'],
    ar:['\u0627\u0644\u0639\u0631\u0628\u064a\u0629','\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629|\u0627\u0644\u0642\u0648\u0627\u0644\u0628|\u0625\u0646\u0634\u0627\u0621|\u0627\u062a\u0635\u0644 \u0628\u0646\u0627|\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644|\u0627\u0628\u062f\u0623|\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644|\u0627\u0644\u0645\u0644\u062e\u0635|\u0627\u0644\u062e\u0628\u0631\u0629 / \u0627\u0644\u0645\u0634\u0627\u0631\u064a\u0639|\u0627\u0644\u062a\u0639\u0644\u064a\u0645|\u0627\u0644\u0645\u0647\u0627\u0631\u0627\u062a|\u062a\u0646\u0632\u064a\u0644 / \u0637\u0628\u0627\u0639\u0629'],
    zh:['\u4e2d\u6587','\u9996\u9875|\u6a21\u677f|\u5236\u4f5c|\u8054\u7cfb|\u767b\u5f55|\u5f00\u59cb\u4f7f\u7528|\u59d3\u540d|\u7b80\u4ecb|\u7ecf\u5386 / \u9879\u76ee|\u6559\u80b2\u80cc\u666f|\u6280\u80fd|\u4e0b\u8f7d / \u6253\u5370'],
    ja:['\u65e5\u672c\u8a9e','\u30db\u30fc\u30e0|\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8|\u4f5c\u6210|\u304a\u554f\u3044\u5408\u308f\u305b|\u30ed\u30b0\u30a4\u30f3|\u59cb\u3081\u308b|\u6c0f\u540d|\u6982\u8981|\u8077\u6b74 / \u30d7\u30ed\u30b8\u30a7\u30af\u30c8|\u5b66\u6b74|\u30b9\u30ad\u30eb|\u30c0\u30a6\u30f3\u30ed\u30fc\u30c9 / \u5370\u5237'],
    ru:['\u0420\u0443\u0441\u0441\u043a\u0438\u0439','\u0413\u043b\u0430\u0432\u043d\u0430\u044f|\u0428\u0430\u0431\u043b\u043e\u043d\u044b|\u0421\u043e\u0437\u0434\u0430\u0442\u044c|\u041a\u043e\u043d\u0442\u0430\u043a\u0442\u044b|\u0412\u043e\u0439\u0442\u0438|\u041d\u0430\u0447\u0430\u0442\u044c|\u041f\u043e\u043b\u043d\u043e\u0435 \u0438\u043c\u044f|\u041e \u0441\u0435\u0431\u0435|\u041e\u043f\u044b\u0442 / \u041f\u0440\u043e\u0435\u043a\u0442\u044b|\u041e\u0431\u0440\u0430\u0437\u043e\u0432\u0430\u043d\u0438\u0435|\u041d\u0430\u0432\u044b\u043a\u0438|\u0421\u043a\u0430\u0447\u0430\u0442\u044c / \u041f\u0435\u0447\u0430\u0442\u044c']
  };
  const LSEL = ['#mainNav a:nth-child(1)','#mainNav a:nth-child(2)','#mainNav a:nth-child(3)','#mainNav a:nth-child(5)','#authButtons .btn-outline','#authButtons .btn-gold','label[for=f-name]','label[for=f-summary]','#lbExp','#lbEdu','label[for=f-skills]','.builder-tools .btn-dark'];
  function setLang(c){
    if(!LANGS[c]) c = 'en';
    const t = LANGS[c][1].split('|');
    LSEL.forEach((s, i) => { const e = document.querySelector(s); if(e) e.textContent = t[i]; });
    const h = document.querySelectorAll('#resumePaper .rp-h');
    [7, 8, 9, 10].forEach((k, i) => { if(h[i]) h[i].textContent = t[k]; });
    document.documentElement.dir = (c === 'ar' || c === 'ur') ? 'rtl' : 'ltr';
    document.documentElement.lang = c;
    document.getElementById('langSel').value = c;
    try{ localStorage.setItem('parichay_lang', c); }catch(e){}
  }
  document.getElementById('langSel').innerHTML = Object.keys(LANGS).map(k => '<option value="' + k + '">' + LANGS[k][0] + '</option>').join('');
  let savedLang = 'en'; try{ savedLang = localStorage.getItem('parichay_lang') || 'en'; }catch(e){}
  setLang(savedLang);

  /* six more templates */
  const MORE = [['theme-t7','Crimson Edge','#8B1E3F','#F8E8EE','Best for law and finance'],['theme-t8','Ocean Teal','#0F6E7A','#E2F2F4','Best for IT and data'],['theme-t9','Forest','#2F6B3F','#E5F1E7','Best for civil and agriculture'],['theme-t10','Royal Purple','#5B3A8C','#EEE8F7','Best for creative roles'],['theme-t11','Slate Pro','#34495E','#E6EBF0','Best for management'],['theme-t12','Saffron','#C4561B','#FBE9DC','Best for sales and marketing']];
  document.head.appendChild(Object.assign(document.createElement('style'), {textContent: MORE.map(x => '.' + x[0] + '{--ac:' + x[2] + ';--bg:' + x[3] + ';}').join('')}));

  const TPLS = [['theme-t1','Indigo Classic'],['theme-t2','Sage Band'],['theme-t3','Gold Minimal'],['theme-t4','Mono Ink'],['theme-t5','Dual Tone'],['theme-t6','Warm Paper']].concat(MORE.map(x => [x[0], x[1]]));
  function tplByClass(c){ const m = TPLS.find(x => x[0] === c) || TPLS[0]; return {dataset:{tpl:m[0], name:m[1]}}; }
  (function(){ const p = location.pathname.split('/').pop() || 'index.html'; document.querySelectorAll('#mainNav a').forEach(a => { if(a.getAttribute('href') === p) a.setAttribute('aria-current','page'); }); })();
  const SITE = 'https://claude.ai/artifact/MnyLWPx7CoG8dCy45CjZbN';
  let cdb = null, cuid = null, cuser = null;
  const cloudReady = (async function(){
    try{
      if(typeof claude === 'undefined') return false;
      cuser = await claude.use('user'); cdb = await claude.use('db');
      if(!cuser || !cdb) return false;
      const me = await cuser.me(); cuid = me.id; if(!cuid) return false;
      document.getElementById('authButtons').style.display = 'none';
      document.getElementById('userChip').style.display = 'flex';
      document.getElementById('userName').textContent = (me.name || 'Member').split(' ')[0];
      document.getElementById('userAvatar').textContent = (me.name || 'M').charAt(0).toUpperCase();
      return true;
    }catch(e){ return false; }
  })();
