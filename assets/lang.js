/* KeepLean 单文件多语言显示层。
 *
 * 5 种语言都写在同一 HTML 里（维护只改一处），但一次只呈现一种：
 *   - 有 #zh / #fr 等 hash      → 用 hash 指定语言（分享链接、跨页链接）
 *   - 否则读本地偏好            → 跨页保持用户上次选的语言
 *   - 否则读浏览器系统语言      → 中文系统直接看到中文
 *   - 都不是                    → 英文
 *
 * 渐进增强：无 JS / 脚本加载失败时，页面 5 种语言全部照常显示。
 * 页面 <head> 里的内联脚本先加 .js 类并设 3 秒兜底，本文件负责切换。
 */
(function () {
  'use strict';

  var LANGS = ['en', 'zh', 'fr', 'es', 'de'];
  var STORE_KEY = 'keeplean_lang';

  function inLangs(code) {
    return LANGS.indexOf(code) !== -1;
  }

  function detect() {
    var hash = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    if (inLangs(hash)) return hash;

    try {
      var saved = window.localStorage.getItem(STORE_KEY);
      if (inLangs(saved)) return saved;
    } catch (e) { /* 隐私模式 / 禁用存储时忽略 */ }

    var nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return inLangs(nav) ? nav : 'en';
  }

  function setLang(code, writeHash) {
    if (!inLangs(code)) code = 'en';

    var sections = document.querySelectorAll('section.lang');
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].id === code) {
        sections[i].classList.add('active');
      } else {
        sections[i].classList.remove('active');
      }
    }

    var links = document.querySelectorAll('.lang-nav a');
    for (var j = 0; j < links.length; j++) {
      var linkCode = (links[j].getAttribute('href') || '').replace(/^#/, '');
      if (linkCode === code) {
        links[j].classList.add('current');
        links[j].setAttribute('aria-current', 'page');
      } else {
        links[j].classList.remove('current');
        links[j].removeAttribute('aria-current');
      }
    }

    document.documentElement.lang = (code === 'zh') ? 'zh-CN' : code;
    try { window.localStorage.setItem(STORE_KEY, code); } catch (e) {}
    if (writeHash) {
      window.history.replaceState(null, '', '#' + code);
    }
  }

  function init() {
    setLang(detect(), false);

    var nav = document.querySelector('.lang-nav');
    if (nav) {
      nav.addEventListener('click', function (e) {
        var a = e.target;
        while (a && a !== nav && a.tagName !== 'A') a = a.parentNode;
        if (!a || a === nav) return;
        var code = (a.getAttribute('href') || '').replace(/^#/, '');
        if (!inLangs(code)) return;
        e.preventDefault();
        setLang(code, true);
        window.scrollTo(0, 0);
      });
    }

    window.addEventListener('hashchange', function () {
      setLang(detect(), false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
