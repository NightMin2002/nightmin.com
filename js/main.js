/* main.js – Night Portfolio */

(function () {
  'use strict';

  /* ========== Scroll Reveal ========== */
  function initScrollReveal() {
    var revealElements = document.querySelectorAll('.reveal');
    if (!revealElements.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(function (el) { observer.observe(el); });
  }

  /* ========== Smooth scroll for anchor links ========== */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var targetId = this.getAttribute('href');
        if (targetId === '#') return;
        var target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ========== GitHub repo visibility check ========== */
  function initRepoStatus() {
    var cards = document.querySelectorAll('.project-card[data-repo]');
    cards.forEach(function (card) {
      var repo = card.getAttribute('data-repo');
      var link = card.querySelector('.project-link');
      var badge = card.querySelector('.repo-status');
      if (!repo || !badge) return;

      fetch('https://api.github.com/repos/' + repo)
        .then(function (res) {
          if (res.ok) {
            return res.json().then(function (data) {
              badge.textContent = data.private ? 'Private' : 'Public';
              badge.classList.add(data.private ? 'status-private' : 'status-public');
              if (data.private && link) {
                link.classList.add('link-disabled');
                link.removeAttribute('href');
                link.setAttribute('aria-disabled', 'true');
              }
            });
          } else {
            badge.textContent = 'Private';
            badge.classList.add('status-private');
            if (link) {
              link.classList.add('link-disabled');
              link.removeAttribute('href');
              link.setAttribute('aria-disabled', 'true');
            }
          }
        })
        .catch(function () {
          badge.textContent = '...';
          badge.classList.add('status-unknown');
        });
    });
  }

  /* ========== Init ========== */
  document.addEventListener('DOMContentLoaded', function () {
    initScrollReveal();
    initSmoothScroll();
    initRepoStatus();
  });
})();