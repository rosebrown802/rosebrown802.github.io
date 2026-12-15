// Deck slider: scroll-snap track with Previous / Next buttons, arrow keys and swipe.
document.querySelectorAll('[data-deck]').forEach(function (deck) {
  var track = deck.querySelector('.deck-track');
  var slides = track.querySelectorAll('img');
  var prev = deck.querySelector('[data-prev]');
  var next = deck.querySelector('[data-next]');
  var count = deck.querySelector('[data-count]');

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
