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

  // 相談メール：件名と、書く内容のひな形を入れておく
  const body = ['会社名：', 'お名前：', 'ご相談内容：', 'ご希望の時期：', ''].join('\r\n');
  document.querySelectorAll('a[data-subject]').forEach((a) => {
    a.href = `${a.getAttribute('href')}?subject=${encodeURIComponent(a.dataset.subject)}&body=${encodeURIComponent(body)}`;
  });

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
