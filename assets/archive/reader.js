(() => {
  const box = document.querySelector('#reader')
  const select = box.querySelector('select')
  const paper = box.querySelector('.paper')
  const prev = box.querySelector('[data-prev]')
  const next = box.querySelector('[data-next]')
  const scale = box.querySelector('[data-scale]')
  const title = box.querySelector('#book-name')
  const story = window.screenplayPages || []
  let book, total, current

  function zoom(active, x = .5, y = 0) {
    box.classList.toggle('big', active)
    scale.setAttribute('aria-pressed', String(active))
    scale.textContent = active ? '适应' : '放大'
    const img = paper.querySelector('.sheet')
    if (img) {
      paper.scrollLeft = x * img.clientWidth - paper.clientWidth / 2
      paper.scrollTop = y * img.clientHeight - paper.clientHeight / 2
    }
  }

  function show(n) {
    if (n < 1 || n > total) return
    current = n
    select.value = String(n)
    prev.disabled = n === 1
    next.disabled = n === total
    if (book === 'story') {
      const section = document.createElement('div')
      section.className = 'script'
      const h = document.createElement('h2')
      h.textContent = story[n-1][0]
      section.append(h)
      // Escaped workbook cells, bundled at build time.
      section.insertAdjacentHTML('beforeend', story[n-1][1])
      paper.replaceChildren(section)
      section.querySelectorAll('img').forEach(img => {
        img.tabIndex = 0
        img.setAttribute('role','button')
        img.onclick = () => img.classList.toggle('large')
        img.onkeydown = e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); img.click() }
        }
      })
    } else {
      const img = new Image()
      img.className = 'sheet'
      img.alt = title.textContent + ' 第 ' + n + ' 页'
      img.src = 'assets/archive/' + book + '-' + n + '.webp'
      img.onclick = e => {
        const r = img.getBoundingClientRect()
        zoom(!box.classList.contains('big'),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
      }
      paper.replaceChildren(img)
    }
    paper.scrollTop = paper.scrollLeft = 0
  }

  document.querySelectorAll('[data-book]').forEach(button => {
    button.onclick = () => {
      book = button.dataset.book
      total = Number(button.dataset.length)
      title.textContent = button.firstElementChild.textContent
      scale.hidden = book === 'story'
      select.replaceChildren()
      for (let i=1;i<=total;i++) {
        select.add(new Option(book === 'story' ? story[i-1][0] : i+' / '+total, String(i)))
      }
      zoom(false)
      show(1)
      box.showModal()
      paper.focus({preventScroll:true})
    }
  })
  select.onchange = () => show(Number(select.value))
  prev.onclick = () => show(current-1)
  next.onclick = () => show(current+1)
  scale.onclick = () => zoom(!box.classList.contains('big'))
  box.querySelector('[data-close]').onclick = () => box.close()
  box.onkeydown = e => {
    if (e.target === select || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      show(current + (e.key === 'ArrowLeft' ? -1 : 1))
    }
  }
  box.onclick = e => {
    if (e.target === box) box.close()
  }
  box.onclose = () => paper.replaceChildren()
})()
