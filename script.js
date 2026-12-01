(() => {
  'use strict';

  var doc = document;
  doc.documentElement.className = 'js';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* меню */
  var burger = doc.querySelector('.burger');
  var nav = doc.getElementById('nav');

  function setMenu(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* аккордеон услуг: открыта одна категория */
  var acc = doc.getElementById('acc');
  if (acc) {
    var items = acc.querySelectorAll('details.acc__item');
    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item) other.removeAttribute('open');
        });
      });
    });
  }

  /* появление секций */
  var revealEls = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* запись: подставляем услугу в форму */
  var serviceSelect = doc.getElementById('f-service');
  doc.querySelectorAll('[data-book]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var service = btn.getAttribute('data-service');
      if (service && serviceSelect) {
        for (var i = 0; i < serviceSelect.options.length; i++) {
          if (serviceSelect.options[i].value === service || serviceSelect.options[i].text === service) {
            serviceSelect.selectedIndex = i;
            break;
          }
        }
      }
    });
  });

  /* форма заявки через почту */
  var form = doc.getElementById('lead-form');
  var status = doc.getElementById('form-status');

  function setError(id, message) {
    var input = doc.getElementById(id);
    var err = form.querySelector('[data-err-for="' + id + '"]');
    if (err) err.textContent = message;
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }

  if (form) {
    ['f-name', 'f-phone'].forEach(function (id) {
      var el = doc.getElementById(id);
      if (el) el.addEventListener('input', function () { setError(id, ''); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = doc.getElementById('f-name').value.trim();
      var phone = doc.getElementById('f-phone').value.trim();
      var car = doc.getElementById('f-car').value.trim();
      var service = serviceSelect ? serviceSelect.value : '';
      var msg = doc.getElementById('f-msg').value.trim();
      var digits = phone.replace(/\D/g, '');
      var valid = true;

      setError('f-name', '');
      setError('f-phone', '');

      if (name.length < 2) {
        setError('f-name', 'Укажите имя');
        valid = false;
      }
      if (digits.length < 10) {
        setError('f-phone', 'Укажите телефон, чтобы мы могли перезвонить');
        valid = false;
      }
      if (!valid) {
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        if (status) status.textContent = '';
        return;
      }

      var lines = [
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Автомобиль: ' + (car || 'не указан'),
        'Что нужно сделать: ' + service
      ];
      if (msg) lines.push('Комментарий: ' + msg);

      var subject = 'Заявка на визит: ' + service;
      var href = 'mailto:avtoinvestor@yandex.ru?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));

      if (status) status.textContent = 'Открываем письмо в почтовой программе. Если оно не открылось, позвоните: 8 904 308-66-88.';
      window.location.href = href;
    });
  }
})();
