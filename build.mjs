// Makes the website: node build.mjs writes it to public/. It needs no packages.
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import en from './src/text/en.mjs'
import fa from './src/text/fa.mjs'

const SITE = 'https://corelightmc.github.io/'
const REPO = 'https://github.com/CoreLightMc/CoreLight', DOCS = REPO + '/blob/main/docs/'
const versions = readFileSync('src/versions.txt', 'utf8').trim().split(/\s+/)

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k])
const fail = m => { console.error(m); process.exit(1) }

rmSync('public', { recursive: true, force: true })
mkdirSync('public')
cpSync('src/img', 'public/img', { recursive: true })
cpSync('files', 'public/files', { recursive: true })

// the program itself: the newest files in downloads/, with their checksums
const program = Object.fromEntries(readdirSync('downloads').map(f => {
  const [, version, system] = f.match(/^corelight-v([\d.]+)-(windows|linux)-amd64\.(?:zip|tar\.gz)$/) ?? fail(`downloads/${f}: unknown name`)
  const bytes = readFileSync('downloads/' + f)
  return [system, { file: f, version, size: Math.round(bytes.length / 1e6) + ' MB', sum: createHash('sha256').update(bytes).digest('hex') }]
}))
if (!program.windows || program.windows.version !== program.linux?.version) fail('downloads/ needs one file for Windows and one for Linux, of the same version')
cpSync('downloads', 'public/downloads', { recursive: true })
writeFileSync('public/downloads/SHA256SUMS.txt', Object.values(program).map(p => `${p.sum}  ${p.file}\n`).join(''))
for (const f of ['style.css', 'site.js']) cpSync('src/' + f, 'public/' + f)
// GitHub Pages serves the files as they are
writeFileSync('public/.nojekyll', '')
const pages = []
build(en, '', fa)
build(fa, 'fa/', en)
writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `<url><loc>${p}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`)
console.log(`public/ is ready: ${pages.length} pages`)

// Writes all pages in one language into a folder of public/. English is at the top.
function build(T, folder, other) {
const root = 'public/' + folder, assets = folder ? '../' : ''
const num = n => n.toLocaleString(T.lang)
const plugins = readdirSync('plugins').filter(f => f.endsWith('.json')).map(f => {
  const p = JSON.parse(readFileSync('plugins/' + f, 'utf8')), t = T.list ? T.list[p.id] : { summary: esc(p.summary), about: p.about.map(esc), commands: (p.commands ?? []).map(c => esc(c[1])), optional: p.optional ?? [] }
  for (const k of ['id', 'name', 'icon', 'summary', 'version', 'language', 'kind', 'category', 'author', 'license', 'source', 'updated', 'about', 'file'])
    if (!p[k]) fail(`plugins/${f}: "${k}" is missing`)
  if (p.id + '.json' !== f || !/^[a-z0-9-]+$/.test(p.id)) fail(`plugins/${f}: the id must be the name of the file`)
  if (!T.plugins.categories[p.category] || !T.plugins.kinds[p.kind]) fail(`plugins/${f}: unknown category or kind`)
  if (p.kind === 'isolated' && !p.api) fail(`plugins/${f}: isolated plugins need "api"`)
  if (!existsSync('files/' + p.file)) fail(`plugins/${f}: files/${p.file} is missing`)
  if (!p.source.startsWith('https://')) fail(`plugins/${f}: the source must be an https address`)
  if (!t || t.commands.length !== (p.commands ?? []).length || t.optional.length !== (p.optional ?? []).length) fail(`plugins/${f}: its text in ${T.lang} doesn't fit`)
  const bytes = statSync('files/' + p.file).size
  return { ...p, t, size: bytes < 1e6 ? Math.ceil(bytes / 1e3) + ' KB' : (bytes / 1e6).toFixed(1) + ' MB' }
}).sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'isolated' ? -1 : 1) || a.name.localeCompare(b.name))

const NAV = [['plugins/', T.nav.plugins], ['docs/', T.nav.docs], ['submit/', T.nav.submit]]
const px = (up, name, size) => `<img class="px" src="${up}${assets}img/${name}.png" alt="" width="${size}" height="${size}">`
const tag = p => `<span class="tag tag--${p.kind}">${T.plugins.kinds[p.kind]}</span>`
const items = (list, cls = '') => `<ul class="plain ${cls}">${list.map(t => `<li>${t}</li>`).join('')}</ul>`
const steps = (list, code) => `<ol class="steps">${list.map(([h, t], i) => `<li><h3>${h}</h3>${t ? `<p>${t}</p>` : ''}${code[i] ? `<pre class="cmd">${code[i]}</pre>` : ''}</li>`).join('')}</ol>`

const card = (up, p, h = 'h3') => `<li data-category="${p.category}" data-kind="${p.kind}" data-text="${esc([p.name, p.t.summary, ...p.t.about, ...p.t.commands, p.summary, p.author, p.language, T.plugins.categories[p.category], p.category].join(' ').toLowerCase())}"><article class="card">
${px(up, p.icon, 64)}<${h}><a href="${up}plugins/${p.id}/index.html"><bdi>${esc(p.name)}</bdi></a></${h}><p>${p.t.summary}</p>
<div class="card__meta">${tag(p)}<span>${p.language}</span><span>${p.version}</span></div></article></li>`

const GO = `corelight.<u>OnBlockBreak</u>(func(e *corelight.BlockBreakEvent) {
	if e.Pos.Y &lt; 10 &amp;&amp; !e.Player.Operator() {
		e.<u>Cancel</u>()
		e.Player.<u>Tip</u>(<s>"Not so deep!"</s>)
	}
})`
const RUST = `<u>on_block_break</u>(|e| {
	if e.pos.y &lt; 10 &amp;&amp; !e.player.operator()? {
		e.<u>cancel</u>();
		e.player.<u>tip</u>(<s>"Not so deep!"</s>)?;
	}
	Ok(())
})?;`

const get = up => `<a class="btn" href="${up}download/index.html">${T.nav.get}</a>`
const browse = up => `<a class="btn btn--line" href="${up}plugins/index.html">${T.home.browse}</a>`
const code = cls => `<section class="sec ${cls}"><div class="wrap split"><div class="split__copy"><h2>${T.home.code}</h2><p class="lead">${T.home.codeLead}</p><p>${T.home.codeMore}</p><a href="${DOCS}api/guide.md">${T.home.codeLink}</a></div>
<div class="code"><div class="code__tabs" role="tablist" aria-label="Go / Rust"><button type="button" role="tab" id="t-go" aria-controls="c-go" aria-selected="true">Go</button><button type="button" role="tab" id="t-rs" aria-controls="c-rs" aria-selected="false" tabindex="-1">Rust</button></div><div role="tabpanel" id="c-go" aria-labelledby="t-go"><pre>${GO}</pre></div><div role="tabpanel" id="c-rs" aria-labelledby="t-rs" hidden><pre>${RUST}</pre></div></div></div></section>`
const starters = (up, cls) => `<section class="sec ${cls}"><div class="wrap"><div class="head"><h2>${T.home.start}</h2></div><ul class="cards">${['kits', 'gems', 'fakeplayers'].map(id => card(up, plugins.find(p => p.id === id))).join('')}</ul><p style="margin-top:28px"><a href="${up}plugins/index.html">${fill(T.home.all, { n: num(plugins.length) })}</a></p></div></section>`
const loops = `<div class="loops">${T.home.worldNames.map(n => `<div class="loop"><span class="loop__name">${n}</span><span class="track"><canvas aria-hidden="true"></canvas></span><span class="loop__tps" aria-live="polite">20 TPS</span></div>`).join('')}</div>`
const home = up => `
<section class="hero"><div class="wrap"><h1>${T.home.h1}</h1><p class="lead">${T.home.lead}</p><div class="row">${get(up)}${browse(up)}</div>
${loops}</div></section>
<section class="sec next"><div class="wrap under"><div><h2>${T.home.worlds}</h2><p>${T.home.worldsLead}</p></div><button class="btn btn--line" type="button" data-busy="${T.home.overload}" data-calm="${T.home.calm}">${T.home.overload}</button></div></section>
<section class="sec next"><div class="wrap"><div class="head"><h2>${fill(T.home.versions, { n: num(versions.length) })}</h2><p class="lead">${T.home.versionsLead}</p></div>
<div class="pick"><output>${versions.at(-1)}</output><p>${T.home.canJoin}</p><input type="range" min="0" max="${versions.length - 1}" value="${versions.length - 1}" aria-label="${T.home.pick}" data-versions="${versions.join(' ')}"></div></div></section>
${starters(up, 'next')}${code('next')}
<section><div class="wrap close"><div><h2>${T.home.end}</h2><p class="lead" style="margin-top:12px">${T.home.endLead}</p></div>${get(up)}</div></section>`

function page(path, { title, description, body }) {
    const address = f => SITE + f + path.replace(/index\.html$/, '')
pages.push(address(folder))
const up = '../'.repeat(path.split('/').length - 1) || './'
    const html = `<!doctype html>
<html lang="${T.lang}" dir="${T.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${address(folder)}">
<link rel="alternate" hreflang="${T.lang}" href="${address(folder)}">
<link rel="alternate" hreflang="${other.lang}" href="${address(folder ? '' : other.lang + '/')}">
<meta property="og:type" content="website">
<meta property="og:url" content="${address(folder)}">
<meta property="og:image" content="${SITE}img/logo.png">
<meta property="og:site_name" content="CoreLight">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<link rel="icon" href="${up}${assets}img/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=${T.lang === 'fa' ? 'Vazirmatn' : 'Figtree'}:wght@400..700&display=swap">
<link rel="stylesheet" href="${up}${assets}style.css">
<script>{ const r = document.documentElement; let t; try { t = localStorage.getItem('theme') } catch {} r.classList.add('js'); r.dataset.theme = t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') }</script>
<script src="${up}${assets}site.js" defer></script>
</head>
<body>
<header class="sky top"><div class="wrap">
<a class="skip" href="#main">${T.nav.skip}</a>
<a class="brand" href="${up}index.html"><img src="${up}${assets}img/logo.png" alt="" width="44" height="44" style="border-radius:10px"><bdi>CoreLight</bdi></a>
<nav class="nav" id="nav" aria-label="${T.nav.menu}">${NAV.map(([to, name]) => `<a href="${up}${to}index.html"${path.startsWith(to) ? ' aria-current="page"' : ''}>${name}</a>`).join('')}<a href="${REPO}">${T.nav.github}</a></nav>
<button class="theme" type="button" aria-label="${T.nav.dark}" title="${T.nav.dark}"><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg></button>${get(up)}<button class="burger" type="button" aria-expanded="false" aria-controls="nav">${T.nav.menu}</button>
</div></header>
<main id="main">${body(up).trim()}</main>
<footer class="dark"><div class="foot"><div class="wrap"><p>${T.foot.legal}</p>
<nav aria-label="CoreLight"><a href="${REPO}">${T.foot.source}</a><a href="${REPO}/issues">${T.foot.issues}</a><a href="${DOCS}ROADMAP.md">${T.foot.roadmap}</a><a href="${REPO}/tree/main/changelog">${T.foot.changelog}</a><a href="${up}${folder ? '../' : other.lang + '/'}${path}" lang="${other.lang}" hreflang="${other.lang}">${other.name}</a></nav></div></div></footer>
</body>
</html>
`
    mkdirSync(root + dirname(path), { recursive: true })
    writeFileSync(root + path, html)
}
const head = (h1, lead) => `<section class="sky"><div class="wrap page-head"><h1>${h1}</h1><p class="lead">${lead}</p></div></section>`

page('index.html', { title: T.home.title, description: T.home.description, body: home })

const P = T.plugins
const pills = (name, label, all, o) => `<fieldset class="pills"><legend>${label}</legend>${[['', all], ...Object.entries(o)].map(([k, v], i) => `<label><input type="radio" name="${name}" value="${k}"${i ? '' : ' checked'}><span>${v}</span></label>`).join('')}</fieldset>`
page('plugins/index.html', { title: P.title, description: P.description, body: up => `${head(P.h1, P.lead)}
<section class="sec sec--tight"><div class="wrap"><form class="finder" role="search"><label><span class="sr">${P.search}</span><input type="search" name="q" placeholder="${P.search}: ${P.placeholder}" autocomplete="off"></label>
<div class="filters">${pills('category', P.category, P.allCategories, P.categories)}${pills('kind', P.access, P.allAccess, P.kinds)}</div></form>
<p class="count" role="status" data-text="${P.count}">${fill(P.count, { n: num(plugins.length) })}</p><ul class="cards">${plugins.map(p => card(up, p, 'h2')).join('')}</ul>
<div class="none" hidden><h2>${P.none}</h2><p style="margin:12px 0 20px">${P.noneLead}</p><button class="btn btn--line" type="button" data-clear>${P.clear}</button></div>
<div class="two" style="margin-top:72px"><div class="prose"><h2><span class="tag tag--isolated">${P.kinds.isolated}</span></h2><p>${P.isolatedAbout}</p></div><div class="prose"><h2><span class="tag tag--full">${P.kinds.full}</span></h2><p>${P.fullAbout}</p></div></div></div></section>` })

const G = T.plugin
for (const p of plugins) page(`plugins/${p.id}/index.html`, { title: fill(G.title, { n: p.name }), description: p.t.summary, body: up => `
<section class="sky"><div class="wrap"><a class="back" href="${up}plugins/index.html">${G.back}</a><div class="plug-head">${px(up, p.icon, 112)}<div><h1><bdi>${esc(p.name)}</bdi></h1><p class="lead">${p.t.summary}</p></div><div class="plug-get"><a class="btn" href="${up}${assets}files/${p.file}" download>${G.get}<bdi>${p.size}</bdi></a><a class="btn btn--line" href="${esc(p.source)}">${G.source}</a></div></div></div></section>
<section class="sec sec--tight"><div class="wrap plug"><div class="prose"><h2>${G.what}</h2>${p.t.about.map(t => `<p>${t.replace(/(^|\s)(\/[a-z]+(?: \d+)?)/g, '$1<code>$2</code>')}</p>`).join('')}
${p.commands?.length ? `<h2>${G.commands}</h2><ul class="cmds">${p.commands.map(([c, , w], i) => `<li><code>${esc(c)}</code><p>${p.t.commands[i]}</p><span>${w === 'everyone' ? G.everyone : `${G.needs} <code>${esc(w)}</code>`}</span></li>`).join('')}</ul>` : ''}
<h2>${G.install}</h2><ol>${G.steps[p.kind].map(s => `<li>${fill(s, { id: p.id, file: p.file, url: up + assets + 'files/' + p.file })}</li>`).join('')}</ol><div class="note note--${p.kind}">${G.note[p.kind]}</div></div>
<aside><dl class="facts">${[[G.version, p.version], [G.updated, new Date(p.updated).toLocaleDateString(T.lang === 'en' ? 'en-GB' : T.lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })], [G.access, tag(p)], p.api && [G.api, fill(G.newer, { v: p.api })], [G.written, p.language], p.t.optional.length && [G.works, p.t.optional.join(T.lang === 'fa' ? '، ' : ', ')], [G.author, `<bdi>${esc(p.author)}</bdi>`], [G.license, `<bdi>${esc(p.license)}</bdi>`]].filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></aside></div></section>` })

const D = T.download
const got = up => `<div class="gets">${['windows', 'linux'].map(s => `<div class="get"><h2>${D[s][0]}</h2><p>${D[s][1]}</p><a class="btn" href="${up}${assets}downloads/${program[s].file}" download>${D.button}<bdi>${program[s].size}</bdi></a></div>`).join('')}</div><p>${fill(D.sums, { url: `${up}${assets}downloads/SHA256SUMS.txt` })}</p>`
page('download/index.html', { title: D.title, description: D.description, body: up => `${head(D.h1, fill(D.lead, { v: program.windows.version }))}
<section class="sec sec--tight"><div class="wrap">${got(up)}</div></section>
<section class="sec next"><div class="wrap split"><div class="split__copy"><h2>${D.start}</h2><p>${D.startLead}</p></div>${steps(D.startSteps, ['', '', 'op YourName'])}</div></section>
<section class="sec next"><div class="wrap split"><div class="split__copy"><h2>${D.build}</h2><p>${D.need}</p></div>${steps(D.steps, [`git clone ${REPO}\ncd CoreLight`, 'go run ./tools/bundle -o bin/corelight.exe', './bin/corelight.exe run'])}</div></section>
<section class="sec next"><div class="wrap two"><div><h2 style="margin-bottom:24px">${D.works}</h2>${items(D.worksList)}</div><div><h2 style="margin-bottom:24px">${D.missing}</h2>${items(D.missingList, 'plain--no')}<p style="margin-top:24px"><a href="${DOCS}ROADMAP.md">${D.roadmap}</a></p></div></div></section>` })

const links = list => `<ul class="list">${list.map(([to, name, about]) => `<li><a href="${DOCS}${to}"><strong>${name}</strong><span>${about}</span></a></li>`).join('')}</ul>`
page('docs/index.html', { title: T.docs.title, description: T.docs.description, body: () => `${head(T.docs.h1, T.docs.lead)}
<section class="sec sec--tight"><div class="wrap two"><div><h2 style="margin-bottom:24px">${T.docs.run}</h2>${links(T.docs.runList)}</div><div><h2 style="margin-bottom:24px">${T.docs.write}</h2>${links(T.docs.writeList)}</div></div></section>` })

const S = T.submit, sample = { id: 'hello', name: 'Hello', summary: 'Greets players when they join.', version: '1.0.0', api: '1.0', language: 'Go', kind: 'isolated', category: 'tools', license: 'MIT', source: 'https://github.com/you/hello' }
page('submit/index.html', { title: S.title, description: S.description, body: () => `${head(S.h1, S.lead)}
<section class="sec sec--tight"><div class="wrap split"><div class="split__copy"><h2>${S.how}</h2><p>${S.howLead}</p></div>${steps(S.steps, ['corelight plugin new go hello', 'corelight plugin build hello\ncorelight plugin check hello/plugin.wasm', esc(JSON.stringify(sample, null, 2))])}</div></section>
<section class="sec next"><div class="wrap two"><div><h2 style="margin-bottom:24px">${S.ask}</h2>${items(S.askList)}</div><div><h2 style="margin-bottom:24px">${S.refuse}</h2>${items(S.refuseList, 'plain--no')}</div></div></section>` })
}
