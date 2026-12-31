/* Original time references and amplitude extrema are local, precomputed data. */
window.initCues = function (figure, video, playAt) {
  const container = figure?.querySelector('.cues')
  if (!container || !video || !playAt) return []
  const name = figure.id
  const data = window.EVIDENCE?.[name]
  const excerpt = figure.querySelector('.excerpt')
  // Subtitle onsets from source/films/train-captions.json, same for both weathers.
  const train = {
    zh: [{time:1.12,label:'信号灯变绿了。'},{time:4.032,label:'末班车开走了。'}],
    en: [{time:1.28,label:'The light turns green.'},{time:3.872,label:'The last train leaves.'}]
  }
  if (name !== 'train' && !data?.length) return []
  const pair = ['xiaoman','vocal','friends'].includes(name)
  const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-play"/></svg>'
  let entries = data, rendered = -1, frame = 0, language = ''
  const times = [], buttons = []
  const sec = (t,d=3) => t.toFixed(d)
  const db = (n,d=2) => n.toFixed(d).replace('-', '−')+' dBFS'
  function wave(pairs, label, line=false) {
    const len = pairs.length
    let path
    if (line) {
      path = pairs.map((v,i) => (i?'L':'M')+i+','+(50-v*160).toFixed(2)).join('')
    } else {
      const y = x => (25-x*24).toFixed(2)
      path = pairs.map(([a,b],i) => 'M'+i+'.5 '+y(a)+'V'+y(b)).join('')
    }
    const cls = line ? 'envelope' : 'wave'
    return '<span class="cue-trace '+cls+'"><span>'+label+'</span><span class="cue-plot"><svg viewBox="0 0 '+len+' 50" preserveAspectRatio="none" aria-hidden="true"><path d="'+path+'"/></svg></span></span>'
  }
  function comparison(e,i) {
    const precision = name==='friends'?3:2
    const heading = name==='xiaoman'?['Full mix','Drums muted'][i]:e.label
    const time = sec(e.start,precision)+'–'+sec(e.end,precision)+' s'
    let html = '<span class="cue-head">'+playIcon+'<span>'+heading+'</span><time>'+time+'</time></span>'
    if (name==='xiaoman') {
      html += wave(e.keys,'Keys & bass') + wave(e.drum,'Drums') + wave(e.full,'Mix')
    } else if (name==='friends') {
      html += wave(e.peaks,'Call')+'<span class="cue-value">Call level '+db(e.db)+' <span>Above 2 kHz '+db(e.above2k)+'</span></span>'
    } else {
      const samples=e.envelope.slice(0,Math.round((e.end-e.start)/e.step)+1)
      html += wave(samples,'Voice',true)+'<span class="cue-value">Mean vocal level '+db(e.db,1)+'</span>'
    }
    return html
  }
  function showCode(index) {
    if (!excerpt || rendered===index || !entries[index]?.code) return
    rendered = index
    const e = entries[index], title = excerpt.querySelector('.excerpt-title'), code = excerpt.querySelector('code')
    if (!title || !code) return
    title.textContent = e.label+' · '+sec(e.time)+' s'
    const location = document.createElement('span')
    location.textContent = 'Typewriter-v2.svg · L'+e.line
    title.append(location)
    code.replaceChildren()
    // Keep the source text exact so it can be copied and searched in the original file.
    const breaks = e.code.startsWith('<omni:') ? /(?= (?:begin|source)=)/ : /(?= (?:id|dur|keyTimes)=)/
    e.code.split(breaks).forEach(line => {
      const row = document.createElement('span')
      line.split(/("[^"]*"|<[\w:]+|(?:omni:)?begin=)/g).forEach((s,i) => {
        if (i%2===0) return row.append(s)
        const token = document.createElement(s.startsWith('"')?'em':'b')
        token.textContent = s
        row.append(token)
      })
      code.append(row)
    })
  }
  function update(t=video.currentTime) {
    let active = -1
    entries.forEach((e,i) => {
      if (t+0.0005>=times[i] && (!e.end || t<=e.end+0.035)) active=i
    })
    buttons.forEach((b,i) => {
      const on = i===active
      if (on && !b.hasAttribute('aria-current')) b.setAttribute('aria-current','time')
      if (!on && b.hasAttribute('aria-current')) b.removeAttribute('aria-current')
      if (pair && on) {
        const e=entries[i]
        b.style.setProperty('--cue-pos',Math.max(0,Math.min(100,100*(t-e.start)/(e.end-e.start)))+'%')
      }
    })
    showCode(Math.max(active,0))
  }
  function render() {
    container.replaceChildren()
    times.length = buttons.length = 0
    container.classList.add(pair?'cue-pair':'cue-list')
    entries.forEach((e,i) => {
      const b = document.createElement('button'), t=e.start??e.time
      b.type='button'
      b.dataset.time=t
      b.innerHTML=pair ? comparison(e,i) :
        playIcon+'<span>'+e.label+'</span><time>'+sec(t)+' s</time>'
      b.title=pair?'Play this excerpt':'Play from here'
      b.addEventListener('click', () => {
        update(t)
        playAt(t, e.end??null)
      })
      container.append(b)
      buttons.push(b)
      times.push(t)
    })
    update()
  }
  if (name==='train') {
    const refresh = () => {
      const next = /-en\.mp4(?:[?#]|$)/.test(video.getAttribute('src')||'')?'en':'zh'
      if (next===language) return
      language=next
      entries=train[next].map(({time},i)=>({time,label:train.en[i].label}))
      container.lang='en'
      render()
    }
    refresh()
    new MutationObserver(refresh).observe(video,{attributes:true,attributeFilter:['src']})
  } else render()
  function tick() {
    frame=0
    update()
    if (!video.paused && !video.ended) frame=requestAnimationFrame(tick)
  }
  video.addEventListener('playing',()=>{ if (!frame) tick() })
  for (const event of ['seeked','seeking','pause','ended','loadedmetadata']) {
    video.addEventListener(event,()=>update())
  }
  return times
}
