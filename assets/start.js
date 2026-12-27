(() => {
  const root = document.documentElement
  const prefs = window.orveyra = {
    read(key) { try { return localStorage.getItem('orveyra-academic.' + key) } catch { return null } },
    write(key, value) { try { localStorage.setItem('orveyra-academic.' + key, value) } catch {} },
    system: matchMedia('(prefers-color-scheme: dark)'),
    apply(theme) {
      this.theme = ['light','dark','system'].includes(theme) ? theme : 'light'
      root.dataset.tone = this.theme === 'system' ? (this.system.matches ? 'dark' : 'light') : this.theme
    }
  }
  const query = new URLSearchParams(location.search)
  const local = location.protocol === 'file:'
  prefs.apply((local && query.get('theme')) || prefs.read('theme'))
  // Explicit language URLs win. Remember the choice on the next visit to the root.
  if (root.dataset.page === 'index' && root.lang === 'ru' && prefs.read('lang') === 'en'
     && !query.has('ru') && !document.referrer && !location.hash) location.replace('en/index.html' + location.search)
})()
