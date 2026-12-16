(async () => {
  const slot = 'winter-envelope:v1';
  const form = document.querySelector('form');
  const status = document.getElementById('status');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js').catch(() => {});
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#gift=')) location.reload();
  });
  let remembered;
  try { remembered = localStorage.getItem(slot); } catch {}
  const fragment = new URLSearchParams(location.hash.slice(1));
  if (fragment.has('gift') && (navigator.standalone || matchMedia('(display-mode: standalone)').matches)) history.replaceState(null,'',location.pathname);
  function promptForLink(message) {
    form.hidden = false;
    status.textContent = message;
  }
  async function openGift(secret) {
    if (!secret) return promptForLink('Open your original gift link, or paste it here to unlock this device.');
    form.hidden = true;
    status.textContent = 'Opening your gift…';
    let payload;
    try {
      const response = await fetch('./gift.bin');
      if (!response.ok) throw Error();
      payload = await response.arrayBuffer();
    } catch {
      return promptForLink('The gift could not download. Check your connection and reopen your link.');
    }
    let data;
    try {
      const key = await crypto.subtle.importKey('jwk',{kty:'oct',k:secret,alg:'A256GCM'},'AES-GCM',false,['decrypt']);
      const bytes = await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(payload,0,12)},key,new Uint8Array(payload,12));
      data = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return promptForLink('This link did not unlock the gift. Paste the complete original link.');
    }
    try { localStorage.setItem(slot,secret); } catch {}
    if (secret !== launchSecret) setLaunchLink(secret);
    for (const [path,encoded] of Object.entries(data.media)) {
      const type = path.endsWith('.mp3') ? 'audio/mpeg' : 'image/jpeg';
      const raw = atob(encoded);
      const bytes = new Uint8Array(raw.length);
      for (let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes],{type}));
      data.body = data.body.replaceAll(path,url);
      data.scripts = data.scripts.map(code=>code.replaceAll(path,url));
    }
    document.title = data.title;
    document.getElementById('welcome').textContent = data.css;
    document.body.innerHTML = data.body;
    for (const code of data.scripts) {
      const script=document.createElement('script');
      script.textContent=code;
      document.body.append(script);
    }
  }
  form.onsubmit = event => {
    event.preventDefault();
    const value = form.querySelector('input').value.trim();
    openGift(new URLSearchParams(value.split('#')[1]).get('gift'));
  };
  await openGift(fragment.get('gift') || remembered);
})();
