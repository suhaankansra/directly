(function () {
  'use strict';
  var toggle = document.getElementById('demo-toggle');
  toggle.addEventListener('change', function () {
    document.getElementById('demo-stories').hidden = !toggle.checked;
    document.getElementById('demo-status').textContent = toggle.checked
      ? 'Stories on. The feed stays out of the way.' : 'Stories off. Just your conversations.';
  });
  var categories = document.querySelectorAll('[data-category]');
  function selectCategory(category) {
    categories.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.category === category));
    });
    document.getElementById('browser-downloads').hidden = category !== 'browser';
    document.getElementById('mobile-downloads').hidden = category !== 'mobile';
  }
  categories.forEach(function (button) {
    button.addEventListener('click', function () { selectCategory(button.dataset.category); });
  });
  if (document.querySelector('#mobile-downloads [data-recommended="true"]')) selectCategory('mobile');
  document.querySelectorAll('#nav-links a').forEach(function (link) {
    link.addEventListener('click', function () {
      document.getElementById('nav-links').setAttribute('data-open', 'false');
      document.getElementById('nav-toggle').setAttribute('aria-expanded', 'false');
      document.getElementById('nav-toggle').textContent = 'Menu';
    });
  });
})();
