/* tracker.js - Feature 4: QR footer, publish, and view counter (load AFTER builder.js, needs qrcode.js) */
(function(){
  // Set window.PF_CONFIG = {BASE_URL:'https://parichay.app', API:''} before this file; API '' means same origin.
  const CFG = Object.assign({BASE_URL: location.origin, API: ''}, window.PF_CONFIG || {});
  const KEY = 'pf_pub', NAME = /^[a-z0-9_-]{3,30}$/;           // saved: {username, token, video, demo}
  let pub = {}; try{ pub = JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){}
  const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(pub)); }catch(e){} };
  const paper = document.getElementById('resumePaper'), host = document.querySelector('.builder-tools'); if(!paper || !host) return;
  const $ = id => document.getElementById(id);

  paper.insertAdjacentHTML('beforeend', '<div class="rp-footer" id="rpFooter"></div>');
  host.insertAdjacentHTML('beforebegin',
   '<div class="pf-card"><h4>Publish and track views<span class="pf-badge" id="pfNew" hidden></span></h4>' +
   '<input id="pfUser" placeholder="Choose a username (letters, numbers, - or _)">' +
   '<div class="pf-row"><button type="button" class="btn btn-dark" id="pfPub">Publish</button><button type="button" class="add-btn" id="pfSeen" hidden>Mark views as seen</button></div>' +
   '<p class="small-note" id="pfInfo" style="text-align:left"></p></div>');
  $('pfUser').value = pub.username || '';

  function qr(text, label){                                     // one QR block (library: qrcode.js)
    const d = document.createElement('div'), box = document.createElement('div'), s = document.createElement('span');
    d.className = 'qr'; s.textContent = label; d.append(box, s);
    if(typeof QRCode !== 'undefined') new QRCode(box, {text, width: 84, height: 84, correctLevel: QRCode.CorrectLevel.M}); else box.textContent = text;
    return d;
  }
  function drawFooter(){                                        // shown on screen and on the exported PDF
    const f = $('rpFooter'), u = $('pfUser').value.trim().toLowerCase(); f.innerHTML = '';
    if(!NAME.test(u)) return;
    f.appendChild(qr(CFG.BASE_URL + '/view/' + u, 'Scan to view online'));
    if(pub.video && pub.username === u) f.appendChild(qr(CFG.BASE_URL + '/view/' + u + '#video', 'Scan for video pitch'));
  }
  $('pfUser').addEventListener('input', drawFooter);

  let latest = 0;
  async function refresh(){                                     // read the counter, show the badge
    if(!pub.username) return;
    try{
      if(pub.demo) latest = +localStorage.getItem('pf_views_' + pub.username) || 0;   // demo mode: this browser only
      else{ const r = await fetch(CFG.API + '/api/stats/' + pub.username, {headers: {'x-owner-token': pub.token}}); if(!r.ok) return; latest = (await r.json()).views; }
    }catch(e){ return; }
    const fresh = latest - (+localStorage.getItem('pf_seen_' + pub.username) || 0);
    $('pfNew').hidden = $('pfSeen').hidden = fresh <= 0;
    $('pfNew').textContent = 'Your resume was viewed! (' + fresh + ' new)';
    $('pfInfo').textContent = 'Public link: ' + CFG.BASE_URL + '/view/' + pub.username + '  |  Total views: ' + latest + (pub.demo ? '  |  Demo mode: no server found' : '');
  }
  $('pfSeen').onclick = () => { localStorage.setItem('pf_seen_' + pub.username, latest); refresh(); };

  async function publish(){
    const u = $('pfUser').value.trim().toLowerCase();
    if(!NAME.test(u)){ showToast('Username: 3-30 letters, numbers, - or _'); return; }
    const body = resumeData();
    body.photo = (resumePhotoDataUrl && $('f-show-photo').checked) ? await smallPhoto(resumePhotoDataUrl) : null;
    const mine = pub.username === u;
    try{
      const r = await fetch(CFG.API + '/api/publish', {method: 'POST', headers: {'Content-Type': 'application/json', 'x-owner-token': mine ? (pub.token || '') : ''}, body: JSON.stringify({username: u, resume: body})});
      const j = await r.json();
      if(!r.ok){ showToast(j.error === 'taken' ? 'That username is taken, try another' : 'Could not publish'); return; }
      pub = {username: u, token: j.token || pub.token, video: mine ? pub.video : null};
      const blob = window.ParichayPitch && ParichayPitch.getBlob();
      if(blob){                                                  // upload the video pitch (raw body, max 25 MB on the server)
        const v = await fetch(CFG.API + '/api/video/' + u, {method: 'POST', headers: {'Content-Type': blob.type.split(';')[0], 'x-owner-token': pub.token}, body: blob});
        if(v.ok) pub.video = (await v.json()).url; else showToast('Published, but the video upload failed');
      }
      showToast('Published');
    }catch(e){
      pub = {username: u, token: 'local', demo: true};          // no backend reachable: local demo counter
      showToast('Server not reachable. Running in local demo mode.');
    }
    save(); drawFooter(); refresh();
  }
  $('pfPub').onclick = publish;

  const q = new URLSearchParams(location.search).get('pfview');  // demo mode: open build.html?pfview=<username> to count a view
  if(q && NAME.test(q)) localStorage.setItem('pf_views_' + q, (+localStorage.getItem('pf_views_' + q) || 0) + 1);
  drawFooter(); refresh(); setInterval(refresh, 60000);
})();
