// Paste into the DevTools console of a Google AI Studio chat (or run through a browser
// automation tool). openShot(7) finds the image that answers the prompt starting "SHOT 07"
// (or "SHOT 7"), scrolls to it and opens its preview. Then click the preview's download icon
// (top right) by hand: Chrome only downloads on a real click, not a scripted one.
//
// Chrome setup once: Settings > Downloads > turn OFF "Ask where to save each file", and
// Settings > Privacy > Site settings > Automatic downloads > Allowed: add aistudio.google.com.
window.openShot = async (n) => {
  const scroller = [...document.querySelectorAll('*')]
    .filter(e => e.scrollHeight > e.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(e).overflowY))
    .sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
  const re = new RegExp('SHOT 0?' + n + '\\b');
  const find = () => {
    const all = [...document.querySelectorAll('*')];
    const i = all.findIndex(e => e.childElementCount === 0 && re.test(e.textContent));
    if (i < 0) return null;
    for (let j = i + 1; j < all.length; j++) {
      if (all[j].tagName === 'IMG' && all[j].naturalWidth > 500) return all[j];
      if (all[j].childElementCount === 0 && /SHOT \d+/.test(all[j].textContent)) return 'no-image';
    }
    return 'no-image';
  };
  let img = find();
  for (let p = 0; !img && p <= scroller.scrollHeight; p += 400) {
    scroller.scrollTop = p; await new Promise(r => setTimeout(r, 700)); img = find();
  }
  if (!img || img === 'no-image') return 'shot ' + n + ': no saved image (regenerate it)';
  img.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 600));
  img.click(); await new Promise(r => setTimeout(r, 1200));
  const t = [...document.querySelectorAll('*')].find(e => e.childElementCount === 0 && /Generated Image .*\.jpg/.test(e.textContent));
  return t ? t.textContent.trim() : 'preview did not open';
};
