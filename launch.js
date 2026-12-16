// Generate the shortcut locally. The fragment is never part of an HTTP request.
function setLaunchLink(secret) {
  const base = new URL('./',location.href).href;
  const link = document.querySelector('link[rel=manifest]') || document.createElement('link');
  link.rel = 'manifest';
  if (secret && /^[A-Za-z0-9_-]{43}$/.test(secret)) {
    const manifest = {
      id: base, scope: base, start_url: base + '#gift=' + secret,
      name: 'With Love', short_name: 'With Love', display: 'standalone',
      background_color: '#0c352f', theme_color: '#0c352f',
      icons: [192,512].map(n=>({src: base+'assets/gift-'+n+'.png',sizes:n+'x'+n,type:'image/png'}))
    };
    link.href = URL.createObjectURL(new Blob([JSON.stringify(manifest)], {type:'application/manifest+json'}));
  } else {
    link.href = './manifest.webmanifest';
  }
  document.head.append(link);
}
let launchSecret = new URLSearchParams(location.hash.slice(1)).get('gift');
try { launchSecret ||= localStorage.getItem('winter-envelope:v1'); } catch {}
setLaunchLink(launchSecret);
