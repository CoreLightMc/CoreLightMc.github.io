const root = document.documentElement
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

const burger = document.querySelector('.burger'), nav = document.querySelector('.nav')
burger?.addEventListener('click', () => {
  burger.setAttribute('aria-expanded', nav.classList.toggle('open'))
})

for (const tabs of document.querySelectorAll('[role=tablist]')) {
  const all = [...tabs.children]
  const show = tab => all.forEach(t => {
    t.setAttribute('aria-selected', t === tab)
    t.tabIndex = t === tab ? 0 : -1
    document.getElementById(t.getAttribute('aria-controls')).hidden = t !== tab
  })
  all.forEach((t, i) => {
    t.addEventListener('click', () => show(t))
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      const next = all[(i + 1) % all.length]
      show(next); next.focus()
    })
  })
}

const theme = document.querySelector('.theme')
theme.addEventListener('click', () => {
  const set = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    theme.setAttribute('aria-pressed', root.dataset.theme === 'dark')
    try { localStorage.setItem('theme', root.dataset.theme) } catch {}
    dispatchEvent(new Event('theme'))
  }
  document.startViewTransition && !still ? document.startViewTransition(set) : set()
})
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark')

// each world draws its own ticks; the busy one falls behind and the others go on
const loops = [...document.querySelectorAll('.loop')]
if (loops.length) {
  const gap = 22
  let ink, ruby
  const colours = () => { const css = getComputedStyle(root); ink = css.getPropertyValue('--mark').trim(); ruby = css.getPropertyValue('--dim').trim() }
  colours()
  const state = loops.map((el, i) => ({ el, canvas: el.querySelector('canvas'), tps: el.querySelector('.loop__tps'), at: i * 7, rate: 20, busy: false }))
  const draw = s => {
    const c = s.canvas, d = devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight
    if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) }
    const g = c.getContext('2d')
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h)
    const step = gap * 20 / s.rate, wide = s.busy ? step - 5 : 7
    g.fillStyle = s.busy ? ruby : ink
    for (let x = w - s.at % step; x > -step; x -= step) { g.beginPath(); g.roundRect(x, 9, wide, h - 18, 4); g.fill() }
  }
  const button = document.querySelector('[data-busy]')
  button.addEventListener('click', () => {
    const s = state[2]
    s.busy = !s.busy; s.rate = s.busy ? 7 : 20
    s.el.classList.toggle('busy', s.busy)
    s.tps.textContent = s.rate + ' TPS'
    button.textContent = s.busy ? button.dataset.calm : button.dataset.busy
    if (still) state.forEach(draw)
  })
  let last = 0, seen = false
  const run = now => {
    if (!seen) return
    const dt = Math.min(50, now - last); last = now
    for (const s of state) { s.at += dt * .035; draw(s) }
    requestAnimationFrame(run)
  }
  state.forEach(draw)
  if (!still) new IntersectionObserver(([e]) => {
    const was = seen; seen = e.isIntersecting
    if (seen && !was) { last = performance.now(); requestAnimationFrame(run) }
  }).observe(document.querySelector('.loops'))
  addEventListener('resize', () => state.forEach(draw))
  addEventListener('theme', () => { colours(); state.forEach(draw) })
}

// the plugin search works on the cards that are already on the page
const finder = document.querySelector('.finder')
if (finder) {
  const cards = [...document.querySelectorAll('.cards > li')], count = document.querySelector('.count'), none = document.querySelector('.none')
  const url = new URLSearchParams(location.search)
  for (const k of ['q', 'category', 'kind']) if (url.has(k)) finder.elements[k].value = url.get(k)
  const find = () => {
    const words = finder.elements.q.value.toLowerCase().split(/\s+/).filter(Boolean), category = finder.elements.category.value, kind = finder.elements.kind.value
    let n = 0
    for (const c of cards) {
      const ok = words.every(w => c.dataset.text.includes(w)) && (!category || c.dataset.category === category) && (!kind || c.dataset.kind === kind)
      c.hidden = !ok; n += ok
    }
    count.textContent = count.dataset.text.replace('{n}', n.toLocaleString(root.lang))
    none.hidden = n > 0
    const now = new URLSearchParams([...new FormData(finder)].filter(([, v]) => v))
    try { history.replaceState(null, '', now.size ? '?' + now : location.pathname) } catch {}
  }
  finder.addEventListener('input', find)
  finder.addEventListener('submit', e => e.preventDefault())
  document.querySelector('[data-clear]').addEventListener('click', () => { finder.reset(); finder.elements.category.value = finder.elements.kind.value = finder.elements.q.value = ''; find(); finder.elements.q.focus() })
  find()
}

// the slider of game versions
const slider = document.querySelector('.pick input')
if (slider) {
  const list = slider.dataset.versions.split(' '), out = document.querySelector('.pick output')
  const show = () => {
    out.textContent = list[slider.value]
    slider.setAttribute('aria-valuetext', list[slider.value])
    slider.style.setProperty('--at', slider.value / slider.max * 100 + '%')
  }
  slider.addEventListener('input', show); show()
}
