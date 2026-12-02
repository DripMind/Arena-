/**
 * Template web-html-tailwind — logique du compteur de démonstration.
 * JavaScript vanilla, sans build, sans framework.
 */
(function () {
  'use strict';

  var count = 0;
  var display = document.getElementById('counter');
  var btnDecrement = document.getElementById('btn-decrement');
  var btnIncrement = document.getElementById('btn-increment');
  var btnReset = document.getElementById('btn-reset');

  function render() {
    display.textContent = String(count);
    display.classList.remove('scale-125');
    // Force un reflow pour rejouer la micro-animation
    void display.offsetWidth;
    display.classList.add('scale-125', 'transition-transform', 'duration-150');
  }

  btnDecrement.addEventListener('click', function () { count -= 1; render(); });
  btnIncrement.addEventListener('click', function () { count += 1; render(); });
  btnReset.addEventListener('click', function () { count = 0; render(); });
})();
