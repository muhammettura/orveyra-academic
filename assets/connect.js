(() => {
  const {form} = window.academicContacts;
  const get = id => document.getElementById(id);
  const lang = (ru, en) => document.documentElement.lang === 'ru' ? ru : en;
  function link(parent, text, url) {
    const a = document.createElement('a');
    a.textContent = text; a.href = url; a.rel = 'noopener noreferrer'; a.target = '_blank';
    a.className = 'btn line'; get(parent).append(a);
  }
  if (get('showmap')) {
    get('showmap').onclick = () => {
      const map = get('yandex');
      if (!map.hasAttribute('src')) map.src = map.dataset.src;
      map.hidden = !map.hidden;
      if(!map.hidden) map.scrollIntoView({block:"nearest"});
      get('showmap').textContent = map.hidden ? lang('Показать карту','Show map') : lang('Скрыть карту','Hide map');
      get('showmap').setAttribute('aria-expanded',String(!map.hidden));
    };
  }
  if (!get('response') || !/^https:\/\/docs\.google\.com\/forms\/d\/(?:e\/)?[\w-]+\/viewform(?:\?.*)?$/.test(form)) return;
  const url = new URL(form);
  url.searchParams.delete('usp');
  get('status').textContent=lang('Ответ передаётся через Google Forms. Подтверждение появится в самой форме.','Google Forms will process your response and display confirmation.');
  const action=document.createElement('button');
  action.textContent=lang('Открыть форму здесь','Open form here');
  action.className='btn primary';
  action.onclick=()=>{
    url.searchParams.set('embedded','true');
    const frame=document.createElement('iframe');
    frame.title=lang('Заявка и обратная связь','Testing and feedback');
    frame.src=url.href; frame.referrerPolicy='no-referrer';
    get('embed').append(frame); action.hidden=true;
    frame.scrollIntoView({block:'start'});
  };
  get('response').append(action,document.createElement('br'));
  link('response',lang('Открыть в отдельной вкладке','Open in a new tab')+' ↗',url.href);
})();
