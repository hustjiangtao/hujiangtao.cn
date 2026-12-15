const root = document.documentElement
const theme = document.querySelector('#theme')
const menu = document.querySelector('#menu')
const dialog = document.querySelector('dialog')
const input = dialog.querySelector('input')
const results = dialog.querySelector('.results')

function showTheme() {
  const dark = root.dataset.theme === 'dark'
  theme.setAttribute('aria-pressed', String(dark))
  document.querySelector('[name=theme-color]').content = dark ? '#202122' : '#faf9f4'
}
showTheme()
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  showTheme()
  try { localStorage.theme = root.dataset.theme } catch {}
}

function toggleMenu(open) {
  menu.setAttribute('aria-expanded',String(open))
  document.querySelector('#nav').classList.toggle('open',open)
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', e => {
  if (!e.target.closest('header')) toggleMenu(false)
})

let entries
function renderResults() {
  if (!entries) return
  const term = input.value.trim().toLowerCase()
  const primary = []
  const other = []
  for (const item of entries) {
    if ((item.title+' '+item.category).toLowerCase().includes(term)) primary.push(item)
    else if (item.body.toLowerCase().includes(term)) other.push(item)
  }
  const matches = term ? [...primary,...other] : entries.slice(0,6)
  results.replaceChildren()
  const status = document.createElement('small')
  status.textContent = term ? matches.length ? matches.length+' 篇匹配结果' : '没有找到相关文章，请换个关键词' : '近期更新'
  results.append(status)
  for(const item of matches) {
    const link = document.createElement('a')
    link.href = item.url
    link.textContent = item.title
    const label = document.createElement('small')
    label.textContent = item.category
    link.append(label)
    results.append(link)
  }
  results.scrollTop = 0
}
async function search() {
  toggleMenu(false)
  dialog.showModal()
  input.focus()
  input.select()
  if (!entries) {
    results.textContent = '正在加载索引…'
    try {
      entries = await fetch('/search.json').then(res => res.json())
    } catch {
      results.textContent = '索引加载失败，请关闭后重试'
      return
    }
  }
  renderResults()
}
document.querySelector('#search').onclick = search
dialog.querySelector('button').onclick = () => dialog.close()
dialog.onclick = e => { if (e.target === dialog) dialog.close() }
input.oninput = renderResults
input.onkeydown = e => {
  if (e.isComposing) return
  if (e.key === 'Enter') results.querySelector('a')?.click()
  if (e.key === 'ArrowDown') { e.preventDefault(); results.querySelector('a')?.focus() }
}
results.onkeydown = e => {
  if (e.key === 'ArrowDown') {e.preventDefault(); e.target.nextElementSibling?.focus()}
  if (e.key === 'ArrowUp') {e.preventDefault(); (e.target.previousElementSibling?.matches('a') ? e.target.previousElementSibling : input).focus()}
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggleMenu(false)
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (dialog.open) dialog.close()
    else search()
  }
})
