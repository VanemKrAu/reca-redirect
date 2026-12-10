(() => {
  const link = document.getElementById('target-link');
  const ticker = document.getElementById('ticker');
  const seconds = document.getElementById('countdown-sec');
  const label = document.getElementById('countdown-label');
  const toggle = document.getElementById('toggle-auto-btn');
  const bar = document.getElementById('progress-fill');
  const copy = document.getElementById('copy-url-btn');
  const status = document.getElementById('redirect-status');
  const duration = 5000;
  let preview = location.protocol === 'file:' || new URLSearchParams(location.search).get('stay') === '1';
  let paused = preview;
  let remaining = duration;
  let started = 0;
  let interval = 0;
  let noticeTimer = 0;

  function render() {
    seconds.hidden = paused;
    seconds.textContent = String(Math.ceil(remaining / 1000)).padStart(2, '0');
    label.textContent = paused ? (preview ? '预览已暂停' : '已暂停') : '秒后进入 TapTap';
    toggle.textContent = paused ? '继续' : '暂停';
    toggle.setAttribute('aria-pressed', String(paused));
    bar.style.transform = 'scaleX(' + Math.max(0, remaining / duration) + ')';
  }

  function stop() { clearInterval(interval); interval = 0; }
  function update() {
    const now = Date.now();
    remaining = Math.max(0, remaining - (now - started));
    started = now;
    if (!remaining) {
      stop();
      seconds.hidden = true;
      label.textContent = '正在前往 TapTap…';
      toggle.disabled = true;
      bar.style.transform = 'scaleX(0)';
      location.replace(link.href);
    } else {
      render();
    }
  }
  function start() {
    started = Date.now();
    render();
    interval = setInterval(update, 200);
  }

  toggle.addEventListener('click', () => {
    if (paused) {
      paused = false;
      preview = false;
      status.textContent = '继续自动跳转';
      start();
    } else {
      remaining = Math.max(1, remaining - (Date.now() - started));
      paused = true;
      stop();
      status.textContent = '已暂停自动跳转';
      render();
    }
  });

  copy.addEventListener('click', async () => {
    clearTimeout(noticeTimer);
    try {
      await navigator.clipboard.writeText(link.href);
      copy.textContent = '已复制';
    } catch {
      copy.textContent = '请长按下方链接复制';
    }
    status.textContent = copy.textContent;
    noticeTimer = setTimeout(() => { copy.textContent = '复制新地址'; }, 2200);
  });

  ticker.hidden = false;
  copy.hidden = false;
  if (paused) render();
  else start();
})();
