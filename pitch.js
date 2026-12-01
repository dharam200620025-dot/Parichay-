/* pitch.js - Feature 1: 60-second video pitch with teleprompter (load AFTER builder.js) */
(function(){
  const MAX = 60, host = document.querySelector('.builder-tools'); if(!host) return;
  let rec, stream, chunks = [], blob = null, sec = 0, timer, scroller;
  host.insertAdjacentHTML('beforebegin',
   '<div class="pf-card"><h4>Video Introduction / Pitch</h4>' +
   '<textarea id="pfScript" rows="4" placeholder="Paste your 60-second script, or press Auto-generate"></textarea>' +
   '<div class="pf-row"><button type="button" class="add-btn" id="pfGen">Auto-generate script</button></div>' +
   '<div class="pf-tele" id="pfTele" hidden></div><video id="pfVideo" playsinline hidden></video>' +
   '<div class="pf-row"><button type="button" class="btn btn-dark" id="pfRec">Record</button>' +
   '<button type="button" class="add-btn" id="pfDel" hidden>Delete video</button><span class="pf-timer" id="pfTimer"></span></div>' +
   '<p class="small-note" style="text-align:left">Up to 60 seconds. The video stays on your device until you publish.</p></div>');
  const $ = id => document.getElementById(id), vid = $('pfVideo'), tele = $('pfTele');

  // Script generator: template built from the resume fields (swap for an AI endpoint if you add one).
  $('pfGen').onclick = () => {
    const sk = val('f-skills').split(',').map(s => s.trim()).filter(Boolean).slice(0, 3).join(', '), e = getEntries('exp')[0];
    $('pfScript').value = 'Hello, I am ' + val('f-name') + ', ' + (val('f-role') || 'a motivated candidate') + '. ' +
      (sk ? 'I work with ' + sk + '. ' : '') + (e ? 'Recently, I worked on ' + e.t + '. ' : '') +
      'I learn quickly, I enjoy solving real problems, and I would love to contribute to your team. Thank you for watching.';
  };
  async function start(){
    try{ stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}, audio:true}); }
    catch(e){ showToast('Camera or microphone permission was blocked'); return; }
    const mime = ['video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t));
    rec = new MediaRecorder(stream, mime ? {mimeType: mime} : {}); chunks = [];
    rec.ondataavailable = e => { if(e.data.size) chunks.push(e.data); };
    rec.onstop = finish;
    vid.srcObject = stream; vid.muted = true; vid.controls = false; vid.hidden = false; vid.play();
    if($('pfScript').value.trim()){ tele.textContent = $('pfScript').value; tele.hidden = false; tele.scrollTop = 0; }
    rec.start(); sec = 0; $('pfRec').textContent = 'Stop';
    timer = setInterval(() => {
      sec++; $('pfTimer').textContent = '\u25CF 0:' + String(sec).padStart(2, '0') + ' / 1:00';
      tele.scrollTop = (sec / MAX) * (tele.scrollHeight - tele.clientHeight);   // teleprompter scrolls over 60 s
      if(sec >= MAX) stop();
    }, 1000);
  }
  function stop(){ clearInterval(timer); if(rec && rec.state !== 'inactive') rec.stop(); }
  function finish(){
    stream.getTracks().forEach(t => t.stop());
    blob = new Blob(chunks, {type: rec.mimeType || 'video/webm'});
    vid.srcObject = null; vid.src = URL.createObjectURL(blob); vid.muted = false; vid.controls = true;
    tele.hidden = true; $('pfRec').textContent = 'Re-record'; $('pfDel').hidden = false; $('pfTimer').textContent = '';
  }
  $('pfRec').onclick = () => (rec && rec.state === 'recording') ? stop() : start();
  $('pfDel').onclick = () => { blob = null; vid.removeAttribute('src'); vid.hidden = true; $('pfDel').hidden = true; $('pfRec').textContent = 'Record'; };
  window.ParichayPitch = {getBlob: () => blob};   // tracker.js uploads this on publish
})();
