(async () => {
  if (location.hash.startsWith('#gift=')) history.replaceState(null,'',location.pathname);
  try { localStorage.removeItem('winter-envelope:v1'); } catch {}
  const form = document.querySelector('form');
  const status = document.getElementById('status');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js').catch(() => {});
  const input=form.querySelector('input');
  function retry(message) {
    form.hidden=false;
    status.textContent=message;
    input.select();
  }
  let payload;
  form.onsubmit = async event => {
    event.preventDefault();
    form.hidden=true;
    status.textContent='Opening your gift…';
    try {
      if (!payload) {
        const response=await fetch('./gift.bin');
        if (!response.ok) throw Error();
        payload=await response.arrayBuffer();
      }
    } catch {
      return retry('Check your internet connection and try again.');
    }
    let data;
    try {
      const seed=await crypto.subtle.importKey('raw',new TextEncoder().encode(input.value),'PBKDF2',false,['deriveKey']);
      const key=await crypto.subtle.deriveKey({
        name:'PBKDF2',salt:new Uint8Array(payload,0,16),iterations:600000,hash:'SHA-256'
      },seed,{name:'AES-GCM',length:256},false,['decrypt']);
      const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(payload,16,12)},key,new Uint8Array(payload,28));
      data=JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return retry('That password didn’t unlock the gift. Please try again.');
    }
    input.value='';
    payload=null;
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
  };
})();
