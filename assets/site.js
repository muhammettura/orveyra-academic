(() => {
  const $ = (s, p = document) => p.querySelector(s)
  const $$ = (s, p = document) => [...p.querySelectorAll(s)]
  const prefs = window.orveyra
  const drops = $$('.drop')
  const closeMenus = except => drops.forEach(m => { if (m !== except) m.open = false })
  for (const menu of drops) {
    menu.addEventListener('toggle', () => { if (menu.open) closeMenus(menu) })
  }
  for(const event of ['click','focusin']) document.addEventListener(event,e=>closeMenus(e.target.closest('.drop')))
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const current = drops.find(d => d.open)
      if (current) { current.open = false; $('summary', current).focus() }
    }
  })
  const lang = $('[data-lang]')
  lang.addEventListener('click', () => prefs.write('lang', lang.dataset.lang))
  function reflect() {
    $$('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===prefs.theme)))
    if (location.protocol==='file:') {
      for (const a of $$('a[href*=".html"]')) {
        const url=new URL(a.href)
        url.searchParams.set('theme',prefs.theme)
        if(a.dataset.lang==='ru')url.searchParams.set('ru','1')
        a.href=url.href
      }
    }
  }
  for (const b of $$('[data-theme]')) b.addEventListener('click', () => {
    prefs.apply(b.dataset.theme)
    prefs.write('theme',prefs.theme)
    reflect();closeMenus();$('.theme summary').focus()
  })
  prefs.system.addEventListener('change',()=>prefs.apply(prefs.theme))
  reflect()
  window.addEventListener('pageshow',e=>{
    if(e.persisted){prefs.apply(prefs.read('theme')||prefs.theme);reflect();closeMenus()}
  })
  const tabs = $$('[data-step]')
  tabs.forEach((b,i) => {
    b.addEventListener('click', () => {
      tabs.forEach((tab,j) => tab.setAttribute('aria-pressed',String(i===j)))
      $$('.sample').forEach((el,j)=>el.hidden=i!==j)
    })
    b.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      const next=tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length]
      next.focus();next.click()
    })
  })
  const dlg=$('#viewer')
  if(dlg){
    const screens=$$('span',$('#screens').content)
    const canvas=$('.canvas',dlg),zoom=$('[data-zoom]',dlg),pic=$('img',dlg)
    let index=0,caller=null,x=0,y=0
    function magnify(on) {
      zoom.setAttribute('aria-pressed',String(on))
      canvas.classList.toggle('magnified',on)
      canvas.scrollTo(0,0)
    }
    function display(i) {
      magnify(false)
      index=(i+screens.length)%screens.length
      pic.src=screens[index].dataset.url;pic.alt=screens[index].dataset.alt
      $('#picture-title').textContent=screens[index].textContent
      $('.counter',dlg).textContent=String(index+1).padStart(2,'0')+' / '+screens.length
    }
    $$('[data-open]').forEach(b=>b.addEventListener('click',()=>{
      caller=b;display(Number(b.dataset.open));dlg.showModal();document.documentElement.classList.add('viewing')
    }))
    $('[data-close]',dlg).onclick=()=>dlg.close()
    dlg.addEventListener('close',()=>{document.documentElement.classList.remove('viewing');caller?.focus({preventScroll:true})})
    dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
    $('[data-next]',dlg).onclick=()=>display(index+1)
    $('[data-prev]',dlg).onclick=()=>display(index-1)
    zoom.onclick=()=>magnify(!canvas.classList.contains('magnified'))
    dlg.addEventListener('keydown',e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();display(index+(e.key==='ArrowRight'?1:-1))}
    })
    canvas.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
    canvas.addEventListener('touchend',e=>{
      const dx=x-e.changedTouches[0].clientX
      if(!canvas.classList.contains('magnified')&&Math.abs(dx)>65&&Math.abs(y-e.changedTouches[0].clientY)<50)display(index+(dx>0?1:-1))
    },{passive:true})
  }
  const search=$('input[type=search]')
  if(search){
    const status=$('#matches'),rows=$$('[data-search]'),initial=status.textContent
    const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[-/]/g,' ').trim()
    const find=()=>{
      const q=norm(search.value)
      let n=0
      for(const row of rows){
        row.hidden=!norm(row.textContent+' '+row.dataset.search).includes(q)
        if(!row.hidden)n++
      }
      status.textContent=n?initial.replace(/\d+$/,String(n)):status.dataset.empty
    }
    search.addEventListener('input',find);find()
  }
  for(const b of $$('[data-copy]')){
    const orig=b.innerHTML
    let reset
    b.onclick=async()=>{
      try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent=b.dataset.done}
      catch{
        const r=document.createRange(),sel=window.getSelection()
        r.selectNodeContents(b.nextElementSibling);sel.removeAllRanges();sel.addRange(r)
        b.textContent=b.dataset.fail
      }
      clearTimeout(reset);reset=setTimeout(()=>{b.innerHTML=orig},2600)
    }
  }
})()

// В каталоге на рабочем столе проекты разнесены по нумерованным папкам.
if(location.protocol==='file:' && decodeURI(location.pathname).includes('/01 — ORVEYRA Academic Website/')){
  const other=document.querySelector('a.other');
  if(other) other.href=(document.documentElement.lang==='en'?'../../../':'../../')+'02 — ORVEYRA Academy/web-academy/'+(document.documentElement.lang==='en'?'en/':'')+'index.html';
}

// Совместимость с предыдущим предпросмотром двух учебных сайтов.
if(location.protocol==='http:' && location.port==='8764' && (location.hostname==='localhost'||location.hostname.startsWith('127.'))) {
 const link=document.querySelector('a.other');
 if(link)link.href=link.href.replace('/orveyra-academy/','/web-academy/');
}
if(document.querySelector('[data-guide]')) {
 document.querySelector('[data-guide]').href=document.querySelector('a.other').href.split('#')[0]+'#guide';
}
