// Deck slider: scroll-snap track with Previous / Next buttons, arrow keys and swipe.
document.querySelectorAll('[data-deck]').forEach(function (deck) {
  var track = deck.querySelector('.deck-track');
  var slides = track.querySelectorAll('img');
  var prev = deck.querySelector('[data-prev]');
  var next = deck.querySelector('[data-next]');
  var count = deck.querySelector('[data-count]');
  var captionOut = deck.querySelector('[data-caption-out]');

  function index() {
    return Math.round(track.scrollLeft / track.clientWidth);
  }
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  }
  function update() {
    var i = index();
    count.textContent = (i + 1) + ' / ' + slides.length;
    if (captionOut && slides[i] && slides[i].dataset.caption) { captionOut.innerHTML = ''; captionOut.textContent = slides[i].dataset.caption; }
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
  }

  prev.addEventListener('click', function () { go(index() - 1); });
  next.addEventListener('click', function () { go(index() + 1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index() - 1); }
  });
  var t;
  track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(update, 80); });
  window.addEventListener('resize', update);
  update();
});

// Contact form: send to Formspree without leaving the page. Without JavaScript the form posts normally.
document.querySelectorAll('[data-contact]').forEach(function (form) {
  var status = form.querySelector('.cf-status');
  var button = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    button.disabled = true;
    status.className = 'cf-status';
    status.textContent = 'Sending.';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (response) {
        if (!response.ok) { throw new Error('send failed'); }
        form.reset();
        status.className = 'cf-status ok';
        status.textContent = 'Thank you. Your message is on its way.';
      })
      .catch(function () {
        status.className = 'cf-status err';
        status.textContent = 'The message did not send. Please try again, or reach me on LinkedIn.';
      })
      .then(function () { button.disabled = false; });
  });
});

// Only one video plays at a time.
document.querySelectorAll('video').forEach(function (video) {
  video.addEventListener('play', function () {
    document.querySelectorAll('video').forEach(function (other) {
      if (other !== video) { other.pause(); }
    });
  });
});

// Book reviews: open a short review over the page, and give each one its own link.
(function () {
  var dialog = document.querySelector('.review-dialog');
  if (!dialog || !dialog.showModal) { return; }
  var media = dialog.querySelector('.review-media');
  var caption = dialog.querySelector('.review-caption');
  function open(button, fromLink) {
    var title = button.querySelector('.reel-title').textContent;
    var by = button.querySelector('.reel-by').textContent;
    media.textContent = '';
    media.classList.toggle('wide', button.dataset.shape === 'wide');
    var node;
    if (button.dataset.kind === 'video') {
      node = document.createElement('video');
      node.controls = true; node.playsInline = true; node.muted = false; node.volume = 1;
      node.poster = button.dataset.poster; node.src = button.dataset.src;
      node.setAttribute('aria-label', 'Review in motion: ' + title + ' by ' + by);
    } else {
      node = document.createElement('img');
      node.src = button.dataset.src; node.alt = 'Review image: ' + title + ' by ' + by;
    }
    media.appendChild(node);
    caption.textContent = title + ', ' + by;
    dialog.showModal();
    if (node.play && !fromLink) {
      var started = node.play();
      if (started && started.catch) { started.catch(function () {}); }
    }
    history.replaceState(null, '', '#' + button.id);
  }
  function clear() {
    media.textContent = '';
    history.replaceState(null, '', '#reviews');
  }
  document.querySelectorAll('.reel[data-src]').forEach(function (button) {
    button.addEventListener('click', function () { open(button, false); });
  });
  dialog.querySelector('.review-close').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) { dialog.close(); } });
  dialog.addEventListener('close', clear);
  var linked = location.hash.indexOf('#review-') === 0 && document.getElementById(location.hash.slice(1));
  if (linked) { linked.scrollIntoView({ block: 'center' }); open(linked, true); }
})();
