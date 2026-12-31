const root = document.documentElement
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

const burger = document.querySelector('.burger'), nav = document.querySelector('.nav')
const menu = open => {
  nav.classList.toggle('open', open)
  root.classList.toggle('menu', open)
  burger.setAttribute('aria-expanded', open)
}
burger.addEventListener('click', () => menu(!nav.classList.contains('open')))
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !nav.classList.contains('open')) return
  menu(false); burger.focus()
})
matchMedia('(min-width: 761px)').addEventListener('change', () => menu(false))
addEventListener('pagehide', () => menu(false)) // so that going back doesn't show an open menu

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
  }
  document.startViewTransition && !still ? document.startViewTransition(set) : set()
})
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark')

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
