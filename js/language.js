(function () {
    'use strict';

    var PROMPT_ID = 'language-prompt';
    var WIDGET_ID = 'google_translate_element';
    var STORAGE_KEY = 'uttaraElectricHouseLanguage';
    var GOOGLE_TRANSLATE_SRC = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';

    function createLanguagePrompt() {
        var existing = document.getElementById(PROMPT_ID);
        if (existing) return existing;
        var prompt = document.createElement('div');
        prompt.id = PROMPT_ID;
        prompt.className = 'language-prompt';
        prompt.setAttribute('role', 'dialog');
        prompt.setAttribute('aria-label', 'Language selection');
        prompt.innerHTML = '<p>Choose your language</p><div><button type="button" data-lang="en">English</button><button type="button" data-lang="bn">বাংলা</button><button type="button" class="language-dismiss" aria-label="Close">&times;</button></div>';
        document.body.appendChild(prompt);
        return prompt;
    }

    function createGoogleTranslateContainer() {
        var container = document.getElementById(WIDGET_ID);
        if (container) return container;
        container = document.createElement('div');
        container.id = WIDGET_ID;
        container.setAttribute('aria-hidden', 'true');
        container.style.position = 'absolute';
        container.style.width = '1px';
        container.style.height = '1px';
        container.style.overflow = 'hidden';
        container.style.clip = 'rect(0 0 0 0)';
        container.style.clipPath = 'inset(50%)';
        container.style.whiteSpace = 'nowrap';
        container.style.border = '0';
        container.style.padding = '0';
        container.style.margin = '-1px';
        document.body.appendChild(container);
        return container;
    }

    function loadGoogleTranslate() {
        createGoogleTranslateContainer();
        if (window.google && window.google.translate) {
            initGoogleTranslate();
            return;
        }
        if (document.querySelector('script[data-uttara-google-translate]')) return;
        window.googleTranslateElementInit = initGoogleTranslate;
        var script = document.createElement('script');
        script.src = GOOGLE_TRANSLATE_SRC;
        script.async = true;
        script.setAttribute('data-uttara-google-translate', 'true');
        document.head.appendChild(script);
    }

    function initGoogleTranslate() {
        if (!window.google || !window.google.translate) return;
        var container = document.getElementById(WIDGET_ID);
        if (!container) return;
        if (!container.querySelector('.goog-te-combo')) {
            new window.google.translate.TranslateElement({
                pageLanguage: 'en',
                includedLanguages: 'en,bn',
                autoDisplay: false,
                multilanguagePage: true
            }, WIDGET_ID);
        }
    }

    function getTranslateSelect() {
        return document.querySelector('.goog-te-combo');
    }

    function waitForTranslateSelect(callback, attempts) {
        attempts = typeof attempts === 'number' ? attempts : 40;
        var select = getTranslateSelect();
        if (select) {
            callback(select);
            return;
        }
        if (attempts <= 0) return;
        window.setTimeout(function () {
            waitForTranslateSelect(callback, attempts - 1);
        }, 250);
    }

    function restorePageVisibility() {
        // The site uses JS/CSS scroll animations that start sections at opacity: 0.
        // Google Translate can change the DOM while those animations are running.
        // Keep translation isolated from the site's visual/scroll logic.
        document.querySelectorAll('.fade-in-scroll').forEach(function (el) {
            el.classList.add('visible');
            el.style.opacity = '1';
            el.style.transform = 'none';
        });
        document.querySelectorAll('.fade-up').forEach(function (el) {
            el.style.opacity = '1';
        });
    }

    function translateTo(language) {
        localStorage.setItem(STORAGE_KEY, language);
        document.documentElement.setAttribute('data-site-language', language);
        waitForTranslateSelect(function (select) {
            select.value = language === 'bn' ? 'bn' : '';
            select.dispatchEvent(new Event('change', { bubbles: true }));
            // Give Google Translate a moment to finish replacing text, then restore
            // the site's normal visibility state without changing layout/content.
            window.setTimeout(restorePageVisibility, 150);
            window.setTimeout(restorePageVisibility, 600);
            window.setTimeout(restorePageVisibility, 1400);
        });
    }

    function bindPrompt(prompt) {
        prompt.querySelectorAll('button[data-lang]').forEach(function (button) {
            button.addEventListener('click', function () {
                translateTo(button.getAttribute('data-lang'));
            });
        });
        var dismiss = prompt.querySelector('.language-dismiss');
        if (dismiss) {
            dismiss.addEventListener('click', function () {
                prompt.style.display = 'none';
            });
        }
    }

    function applySavedLanguage() {
        if (localStorage.getItem(STORAGE_KEY) === 'bn') translateTo('bn');
    }

    function init() {
        var prompt = createLanguagePrompt();
        bindPrompt(prompt);
        loadGoogleTranslate();
        window.setTimeout(applySavedLanguage, 1200);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
