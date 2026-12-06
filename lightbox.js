// Certificate lightbox: the card grows out of the button you clicked and shrinks back into it on close.
(function () {
  var box = document.getElementById('lightbox');
  if (!box) return;
  var card = box.querySelector('.lb-card'),
      img = card.querySelector('img'),
      cap = card.querySelector('figcaption'),
      closeBtn = box.querySelector('.lb-close'),
      last = null,
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // transform that puts the card on top of the clicked button (a small copy of itself)
  function originTransform(btn) {
    var from = btn.getBoundingClientRect(), to = card.getBoundingClientRect();
    var dx = from.left + from.width / 2 - (to.left + to.width / 2);
    var dy = from.top + from.height / 2 - (to.top + to.height / 2);
    var s = Math.max(Math.min(from.width / to.width, from.height / to.height), 0.06);
    return 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
  }

  function open(btn) {
    last = btn;
    img.src = btn.dataset.src;
    img.alt = btn.dataset.alt || '';
    cap.textContent = btn.dataset.caption || '';
    var ready = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    ready.then(function () {
      box.hidden = false;
      document.body.classList.add('lb-open');
      closeBtn.focus({ preventScroll: true });
      if (reduce) return;
      card.animate([{ transform: originTransform(btn), opacity: 0.2 }, { transform: 'none', opacity: 1 }],
        { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
      box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    });
  }

  function finish() {
    box.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    box.hidden = true;
    document.body.classList.remove('lb-open');
    if (last) last.focus({ preventScroll: true });
  }

  function close() {
    if (box.hidden) return;
    if (reduce || !last) { finish(); return; }
    var a = card.animate([{ transform: 'none', opacity: 1 }, { transform: originTransform(last), opacity: 0 }],
      { duration: 320, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' });
    a.onfinish = finish;
  }

  document.querySelectorAll('.cert').forEach(function (b) {
    b.addEventListener('click', function () { open(b); });
  });
  closeBtn.addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); } // keep focus inside the dialog
  });
})();
