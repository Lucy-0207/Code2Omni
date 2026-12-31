(() => {
  const root = document.querySelector('.pc-case');
  if (!root) return;
  const one = s => root.querySelector(s);
  const all = s => Array.from(root.querySelectorAll(s));
  // Keep the actual vector originals linked even on older file viewers.
  for(const image of all('#pc-svg img')){
    const fallback=()=>{
      if(!image.getAttribute('src').endsWith('.svg'))return;
      const basename=image.getAttribute('src').split('/').pop().replace('.svg','');
      image.src='media/postcard/'+basename+'-preview.png';
    };
    image.addEventListener('error',fallback,{once:true});
    if(image.complete && !image.naturalWidth)fallback();
  }
  const tabs = all('[role=tab]');
  const movie = one('video');
  const media = all('audio,video');
  media.forEach(el => el.addEventListener('play', () => {
    for (const other of media) if (other !== el && !other.paused) other.pause();
  }));
  function setStage(next) {
    media.forEach(el => { if (!el.paused) el.pause(); });
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === next));
      tab.tabIndex = i === next ? 0 : -1;
      one('#'+tab.getAttribute('aria-controls')).hidden = i !== next;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => setStage(index));
    tab.addEventListener('keydown', event => {
      const dest = {ArrowRight:(index+1)%tabs.length, ArrowLeft:(index+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[event.key];
      if (dest === undefined) return;
      event.preventDefault();
      setStage(dest);
      tabs[dest].focus();
    });
  });
  all('[data-pc-view]').forEach(button => button.addEventListener('click', () => {
    const view = button.dataset.pcView;
    const film = view === 'movie';
    if (!film) movie.pause();
    movie.hidden = !film;
    one('.pc-meta').hidden = !film;
    one('.pc-edit').hidden = film;
    all('[data-pc-line]').forEach(line => line.hidden = line.dataset.pcLine !== view);
    all('[data-pc-still]').forEach(frame => frame.hidden = frame.dataset.pcStill !== view);
    all('[data-pc-view]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  }));
  all('[data-pc-time]').forEach(button => button.addEventListener('click', () => {
    movie.currentTime = Number(button.dataset.pcTime);
    movie.play().catch(() => { movie.focus(); });
  }));
  function updateFilm() {
    const t = movie.currentTime;
    all('[data-pc-time]').forEach(btn => {
      const start = Number(btn.dataset.pcTime);
      if (start <= t && t < start+6) btn.setAttribute('aria-current','true');
      else btn.removeAttribute('aria-current');
    });
  }
  movie.addEventListener('timeupdate', updateFilm);
  // Onsets and head centers in the 1200 x 326 engraving from converted/tide-scene.svg.
  const notes = [[0,227.86,234],[1.125,354.953,248],[1.5,428.331,227],[1.875,501.709,220],
    [2.25,575.086,213],[3,742.718,199],[3.75,846.489,206],[4.125,919.867,220],[4.5,993.245,213]];
  all('.pc-score').forEach(score => {
    const player = score.nextElementSibling;
    const mark = score.querySelector('span');
    let frame = 0;
    function draw() {
      cancelAnimationFrame(frame);
      const t = player.currentTime;
      const note = notes.find((n, i) => t >= n[0] && t < (notes[i+1]?.[0] ?? 6));
      mark.hidden = !note || player.ended || (player.paused && t === 0);
      if (!mark.hidden) {
        mark.style.left = (note[1]/12)+'%';
        mark.style.top = (note[2]/3.26)+'%';
      }
      if (!player.paused && !player.ended) frame = requestAnimationFrame(draw);
    }
    ['play','pause','seeked','ended'].forEach(type => player.addEventListener(type,draw));
  });
})();
