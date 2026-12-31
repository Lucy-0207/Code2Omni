'use strict';
(() => {
  const pick = (s, parent = document) => parent.querySelector(s);
  const all = (s, parent = document) => [...parent.querySelectorAll(s)];
  const menu = pick('.language'), link = pick('a', menu);
  const target = link.getAttribute('href');
  const anchors = all('.cinema, #title, #abstract, .chapter, h3[id], figure.case, #postcard');
  const nav = pick('nav');
  function locate() {
    const y = Math.max(nav.offsetHeight + 24, innerHeight * .22);
    const onPaper = pick('#opening').getBoundingClientRect().bottom < 32 &&
      pick('#finale').getBoundingClientRect().top > 32;
    menu.classList.toggle('paper', onPaper);
    const current = anchors.filter(el => el.getBoundingClientRect().top <= y).pop();
    const given = document.getElementById(location.hash.slice(1));
    // Keep explicit destinations in view. A scroll to a different chapter
    // supersedes an old hash that still happens to be in the address bar.
    const keep = given && given.getClientRects().length &&
      given.getBoundingClientRect().top >= -32 && given.getBoundingClientRect().top <= y;
    const hash = keep ? location.hash : current && current.id !== 'opening' ? '#' + current.id : '';
    const next = target + location.search + hash;
    if (link.getAttribute('href') !== next) link.setAttribute('href', next);
  }
  addEventListener('scroll', locate, {passive:true});
  for (const event of ['resize','hashchange','pageshow','load']) addEventListener(event, locate);
  link.addEventListener('focus', locate);
  link.addEventListener('pointerdown', locate);
  locate();

  document.addEventListener('DOMContentLoaded', () => {
    const data = JSON.parse(pick('#caption-data')?.textContent || '{}');
    for (const row of all('.translation')) {
      const name = row.dataset.captions, button = pick('button', row);
      const root = row.closest('.case, .cinema, #pc-out');
      const box = pick('.player,.pc-screen', root);
      const v = pick('video', box), line = document.createElement('div');
      line.className = 'caption-line';
      line.id = button.getAttribute('aria-controls');
      line.hidden = true;
      if (name === 'postcard') box.after(line);
      else v.after(line);
      let frame = 0;
      function update() {
        if (line.hidden) return;
        const t = v.currentTime;
        const text = data[name].filter(([a,b]) => t >= a && t < b).map(c => c[2]).join('\n');
        if (line.textContent !== text) line.textContent = text;
      }
      function tick() {
        frame = 0;
        update();
        if (!v.paused && !line.hidden) frame = requestAnimationFrame(tick);
      }
      function sync() {
        if (name === 'flute') row.hidden = !box.dataset.file.startsWith('flute');
        if (name === 'postcard') row.hidden = v.hidden;
        line.hidden = row.hidden || button.getAttribute('aria-pressed') !== 'true';
        box.classList.toggle('has-cc', !line.hidden);
        cancelAnimationFrame(frame);
        tick();
      }
      button.onclick = () => {
        button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
        sync();
      };
      if (name === 'flute' || name === 'postcard')
        new MutationObserver(sync).observe(name === 'flute' ? box : v,
          {attributes:true, attributeFilter:['data-file','hidden']});
      for (const e of ['playing','pause','seeking','seeked','ended','loadedmetadata']) v.addEventListener(e, sync);
      sync();
    }
    locate();
  });
})();
