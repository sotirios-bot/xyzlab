/* Pages of the paid tools: copy buttons, and the click on a buy button. The sale itself happens in the shop. */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var copy = e.target.closest('[data-copy]'), buy = e.target.closest('[data-buy]');
    if (copy) {
      var text = copy.getAttribute('data-copy');
      XL.copy(text).then(function () { XL.toast(XL.t('copied_address')); }, function () { window.prompt(XL.t('copy_address'), text); });
    }
    if (buy) XL.track('buy_click', { version: buy.getAttribute('data-buy') });
  });
})();
