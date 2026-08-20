(function () {
    'use strict';

    function syncHeaderHeight() {
        var header = document.querySelector('.site-header');
        if (header) {
            document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
        }
    }

    function initHeaderHeight() {
        syncHeaderHeight();
        window.addEventListener('resize', syncHeaderHeight);
        var logo = document.querySelector('.site-header .brand-logo');
        if (logo) {
            if (logo.complete) {
                syncHeaderHeight();
            } else {
                logo.addEventListener('load', syncHeaderHeight);
            }
        }
    }

    function initMobileNavigation() {
        var hamburger = document.getElementById('hamburger');
        var nav = document.getElementById('nav-container');
        if (!hamburger || !nav) return;

        hamburger.addEventListener('click', function () {
            hamburger.classList.toggle('active');
            nav.classList.toggle('mobile-open');
        });

        nav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                hamburger.classList.remove('active');
                nav.classList.remove('mobile-open');
            });
        });
    }

    function initScrollReveal() {
        var items = document.querySelectorAll('.fade-in-scroll');
        if (!items.length) return;

        if (!('IntersectionObserver' in window)) {
            items.forEach(function (item) { item.classList.add('visible'); });
            return;
        }

        var observer = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        items.forEach(function (item) { observer.observe(item); });
    }

    function initFaqs() {
        document.querySelectorAll('.faq-item').forEach(function (item) {
            var question = item.querySelector('.faq-question');
            if (!question) return;

            question.addEventListener('click', function () {
                item.classList.toggle('active');
                var toggle = item.querySelector('.faq-toggle, .faq-icon');
                if (toggle && !toggle.classList.contains('faq-icon')) {
                    toggle.textContent = item.classList.contains('active') ? '−' : '+';
                }
            });
        });
    }

    function init() {
        initHeaderHeight();
        initMobileNavigation();
        initScrollReveal();
        initFaqs();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
