// Offline copy and the "Install app" button (shown only when the browser can install it).
const b = Object.assign(document.createElement('button'), { id: 'install', textContent: 'Install app on this PC', hidden: true }); b.style.gridColumn = '1/-1'; document.querySelector('.save').append(b);
let ask; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; b.hidden = false; }); addEventListener('appinstalled', () => { b.hidden = true; });
b.onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; b.hidden = true; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('No offline copy:', e));
// Firefox on Windows has its own button for this, so say where it is.
if (/Firefox\//.test(navigator.userAgent) && /Windows/.test(navigator.userAgent)) { const p = Object.assign(document.createElement('p'), { id: 'install-help', className: 'hint', textContent: 'To install in Firefox, use the "Add to taskbar" button in the address bar.' }); p.style.gridColumn = '1/-1'; document.querySelector('.save').append(p); }
