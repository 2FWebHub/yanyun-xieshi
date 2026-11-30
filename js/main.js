(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  function bootstrap() {
    if (YG.UI) {
      YG.UI.init();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
