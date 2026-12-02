const tracks = [
  { id: 'dawn', title: '晨光轨道', artist: '示例艺术家 · Atlas', duration: 182 },
  { id: 'harbor', title: '静港', artist: '示例艺术家 · Lumen', duration: 216 },
  { id: 'orbit', title: '远日轨道', artist: '示例艺术家 · Atlas', duration: 198 },
  { id: 'rain', title: '雨后的路标', artist: '示例艺术家 · Mira', duration: 241 },
]
const get = id => document.getElementById(id)
const format = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
let current = tracks[0]
let queue = tracks.slice(1)
let elapsed = 0
let playing = false

function button(label, callback) {
  const element = document.createElement('button')
  element.type = 'button'
  element.textContent = label
  element.addEventListener('click', callback)
  return element
}
function updateProgress() {
  get('progress').value = elapsed
  get('progress').style.setProperty('--progress', (elapsed / current.duration * 100) + '%')
  get('elapsed').textContent = format(elapsed)
}
function select(track) {
  queue = queue.filter(candidate => candidate.id !== track.id)
  current = track
  elapsed = 0
  playing = true
  get('announcement').textContent = '当前曲目：' + track.title
  render()
}
function move(index, delta) {
  const target = index + delta
  if (target < 0 || target >= queue.length) return
  const id = queue[index].id
  ;[queue[index], queue[target]] = [queue[target], queue[index]]
  render()
  const control = get('queue').querySelector(`[data-control="${id}-${delta}"]`)
  const row = control.closest('li')
  ;(control.disabled ? row.querySelector('button') : control).focus()
  get('announcement').textContent = queue[target].title + ' 已移动到第 ' + (target + 1) + ' 位'
}
function render() {
  const active = document.activeElement?.dataset.control
  get('transport-title').textContent = current.title
  get('transport-artist').textContent = current.artist
  get('track-title').textContent = current.title
  get('track-artist').textContent = current.artist
  get('toggle').textContent = playing ? '暂停' : '播放'
  get('next').disabled = queue.length === 0
  get('progress').max = current.duration
  get('duration').textContent = format(current.duration)
  updateProgress()
  const query = get('search').value.trim().toLowerCase()
  const filtered = tracks.filter(track => (track.title + track.artist).toLowerCase().includes(query))
  get('search-empty').hidden = filtered.length > 0
  get('queue-count').textContent = queue.length + ' 首'
  get('tracks').replaceChildren(...filtered.map(track => {
    const row = document.createElement('li')
    const choose = button(track.title, () => select(track))
    choose.className = 'fg-button fg-button--flat track-button'
    choose.textContent = ''
    const start = document.createElement('span')
    start.className = 'track-start'
    const number = document.createElement('span')
    number.className = 'track-number'
    number.textContent = String(tracks.indexOf(track) + 1).padStart(2, '0')
    const copy = document.createElement('span')
    copy.className = 'track-copy'
    const title = document.createElement('span')
    title.className = 'track-name'
    title.textContent = track.title
    const artist = document.createElement('span')
    artist.className = 'track-artist'
    artist.textContent = track.artist
    copy.append(title, artist)
    start.append(number, copy)
    const duration = document.createElement('span')
    duration.className = 'track-duration'
    duration.textContent = format(track.duration)
    choose.append(start, duration)
    choose.setAttribute('aria-label', track.title)
    choose.dataset.control = 'playlist-' + track.id
    choose.setAttribute('aria-pressed', String(track.id === current.id))
    row.append(choose)
    return row
  }))
  get('queue').replaceChildren(...queue.map((track, index) => {
    const row = document.createElement('li')
    const choose = button(track.title, () => select(track))
    choose.className = 'fg-button fg-button--flat queue-song'
    const up = button('↑', () => move(index, -1))
    const down = button('↓', () => move(index, 1))
    up.className = 'fg-button fg-button--flat move'
    down.className = 'fg-button fg-button--flat move'
    up.setAttribute('aria-label', '上移 ' + track.title)
    down.setAttribute('aria-label', '下移 ' + track.title)
    up.dataset.control = track.id + '--1'
    down.dataset.control = track.id + '-1'
    up.disabled = index === 0
    down.disabled = index === queue.length - 1
    row.append(choose, up, down)
    return row
  }))
  get('empty').hidden = queue.length > 0
  if (active) document.querySelector(`[data-control="${active}"]`)?.focus()
}
get('search').addEventListener('input', render)
get('toggle').addEventListener('click', () => {
  if (elapsed === current.duration) elapsed = 0
  playing = !playing
  render()
})
get('next').addEventListener('click', () => { if (queue[0]) select(queue[0]) })
get('progress').addEventListener('input', event => { elapsed = Number(event.target.value); updateProgress() })
setInterval(() => {
  if (!playing) return
  elapsed = Math.min(elapsed + 1, current.duration)
  if (elapsed === current.duration) { playing = false; render() }
  else updateProgress()
}, 1000)
render()
