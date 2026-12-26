(() => {
  // スマホのメニュー
  const btn = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // お問い合わせ：ボスレターと同じ受付（Google Apps Script）へ送る。どこから来たかは src と本文の先頭で見分ける
  const API = 'https://script.google.com/macros/s/AKfycbxBJRm_ohJWD63o2AXTjYe5XmsFrlkCXiPk_2QnOeM6-oOwxNugMeikpqdvQPATlssT/exec';
  const form = document.getElementById('form');
  if (form) {
    const el = form.elements;
    const err = form.querySelector('.form__err');
    const send = form.querySelector('.send');
    const v = (k) => el[k].value.trim();
    const say = (text, field) => {
      err.textContent = text;
      err.hidden = !text;
      form.querySelectorAll('[aria-invalid]').forEach((f) => f.removeAttribute('aria-invalid'));
      if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
    };
    const check = () => {
      if (!v('name')) return ['お名前を入力してください。', el.name];
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) return ['メールアドレスをご確認ください。', el.email];
      if (!v('note')) return ['内容を入力してください。', el.note];
      if (!el.agree.checked) return ['プライバシーポリシーへの同意が必要です。', el.agree];
      return null;
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bad = check();
      if (bad) { say(...bad); return; }
      say('');
      send.disabled = true;
      send.textContent = '送信しています…';
      const note = [`【navolio.net】${v('topic')}`, v('tel') && `電話番号：${v('tel')}`, '', v('note')].filter((s, i) => s || i === 2).join('\n');
      try {
        const res = await fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ kind: 'inquiry', agree: true, src: 'navolio', website: v('website'), company: v('company'), name: v('name'), email: v('email'), note }),
        });
        const j = await res.json();
        if (!j.ok) throw new Error(j.error || '');
        form.hidden = true;
        const done = document.getElementById('done');
        done.hidden = false;
        done.focus();
      } catch (x) {
        const known = x instanceof TypeError || x instanceof SyntaxError ? '' : x.message;
        say(known || '送信できませんでした。時間をおいて試すか、下のアドレスへメールでお送りください。');
        send.disabled = false;
        send.textContent = '送信する';
      }
    });
  }

  // メールソフトが開かない人のためのコピー
  document.querySelectorAll('.copy').forEach((b) => {
    const label = b.textContent;
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = 'コピーしました';
      } catch {
        b.textContent = 'コピーできませんでした';
      }
      setTimeout(() => { b.textContent = label; }, 2400);
    });
  });

  // 見えていない絵の動きを止める
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-off', !e.isIntersecting)));
  document.querySelectorAll('.scene').forEach((s) => io.observe(s));

  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // パソコン上でファイルを直接開いて確認するときだけ、フォルダへのリンクに index.html を補う
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach((a) => {
      const h = a.getAttribute('href');
      if (!/^(https?:|mailto:|#)/.test(h)) a.setAttribute('href', h.replace(/\/(?=#|$)/, '/index.html'));
    });
  }
})();
