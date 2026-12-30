/* Pages of the paid tools: the page link for the computer, the click on the buy button, wide pictures by keyboard. The sale itself happens in the shop. */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var copy = e.target.closest('[data-copy]'), buy = e.target.closest('[data-buy]');
    if (copy) {
      var link = copy.getAttribute('data-copy');
      XL.copy(link).then(function () { XL.toast(XL.t('copied')); }, function () { window.prompt(XL.t('copyLink'), link); });
    }
    if (buy) XL.track('buy_click', { version: buy.getAttribute('data-buy') });
  });
  function wide() {   // a picture that is wider than its box gets a keyboard stop, so the arrow keys can move it
    XL.$$('.shot-scroll').forEach(function (box) {
      if (box.scrollWidth > box.clientWidth) box.tabIndex = 0; else box.removeAttribute('tabindex');
    });
  }
  window.addEventListener('resize', wide);
  wide();
})();
