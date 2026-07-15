function initMovistar() {
  if (!window.SDK) {
    return false;
  }

  var SDK = window.SDK;
  var spatialNavPaused = false;

  var DIRECTION = {};
  DIRECTION[SDK.keys.KEY_LEFT] = "left";
  DIRECTION[SDK.keys.KEY_RIGHT] = "right";
  DIRECTION[SDK.keys.KEY_UP] = "up";
  DIRECTION[SDK.keys.KEY_DOWN] = "down";

  var keysToStop = [
    SDK.keys.KEY_0,
    SDK.keys.KEY_1,
    SDK.keys.KEY_2,
    SDK.keys.KEY_3,
    SDK.keys.KEY_4,
    SDK.keys.KEY_5,
    SDK.keys.KEY_6,
    SDK.keys.KEY_7,
    SDK.keys.KEY_8,
    SDK.keys.KEY_9,
    SDK.keys.KEY_BLUE,
    SDK.keys.KEY_PROG_UP,
    SDK.keys.KEY_PROG_DN
  ];

  function stop() {
    SDK.sendMessage({
      type: "APP",
      action: "STOPPED",
      params: { setAppToReload: true }
    });
  }

  function handleNavKey(keyCode) {
    var SN = window.SpatialNavigation;
    if (!SN) {
      return;
    }

    if (!spatialNavPaused) {
      SN.pause();
      spatialNavPaused = true;
    }

    var direction = DIRECTION[keyCode];
    if (direction) {
      if (!SN.move(direction)) {
        SN.focus();
      }
    } else if (keyCode === SDK.keys.KEY_OK) {
      var el = document.activeElement;
      if (el && el.click) {
        el.click();
      }
    }
  }

  function onKeys(ev) {
    var keyCode = ev.data && ev.data.keyCode;
    var event = ev.event;

    if (event !== "KEY_DOWN") {
      return;
    }

    if (keysToStop.indexOf(keyCode) !== -1) {
      stop();
      return;
    }

    handleNavKey(keyCode);
  }

  function onAppMessage(ev) {
    switch (ev.event) {
      case "START":
        SDK.sendMessage({ type: "APP", action: "STARTED" });
        SDK.setListener("KEYS", onKeys);
        SDK.sendMessage({
          type: "KEYS",
          action: "SUBSCRIBE",
          params: {
            keys: [
              SDK.keys.KEY_LEFT,
              SDK.keys.KEY_RIGHT,
              SDK.keys.KEY_DOWN,
              SDK.keys.KEY_UP,
              SDK.keys.KEY_OK,
              SDK.keys.KEY_BACK,
              SDK.keys.KEY_MIC_BT
            ].concat(keysToStop)
          }
        });
        break;
      case "STOP":
        stop();
        break;
      case "INTERRUPTION_REQUEST":
        SDK.sendMessage({
          type: "APP",
          action: "INTERRUPTION_RESPONSE",
          params: { id: ev.data.id, allowAction: true }
        });
        break;
    }
  }

  SDK.setListener("APP", onAppMessage);
  return true;
}
