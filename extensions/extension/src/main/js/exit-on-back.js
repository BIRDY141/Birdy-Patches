// "Skip account picker on exit" (BirdyTV Settings > Miscellaneous): Back on the open sidebar closes
// the app instead of showing the account picker first.
//
// YouTube's exit handler reads the server flag who_on_exit_version (featureSwitches.whoOnExitVersion)
// each time it runs: unless it is "disabled", exiting opens the account picker. With it disabled and
// enableExitOverlay off, the handler sends EXIT_APP straight away. "Switch account" is not affected.
(function () {
    if (typeof window === "undefined" || !window.youtv) return;

    var SETTING_KEY = "yt.leanback.default::YOUTV_SKIP_PICKER_ON_EXIT";
    var changed = null;     // the featureSwitches object we changed
    var original = null;    // its values from the server, put back when the setting is turned off

    function isEnabled() {
        try {
            var raw = localStorage.getItem(SETTING_KEY);
            return !(raw && youtv.rawParse(raw).data === false);
        } catch (e) {
            return true;
        }
    }

    function updateExitFlags() {
        var switches = window.tectonicConfig && window.tectonicConfig.featureSwitches;
        if (!switches) return;
        if (isEnabled()) {
            if (changed !== switches) {
                original = { who: switches.whoOnExitVersion, overlay: switches.enableExitOverlay };
                changed = switches;
            }
            switches.whoOnExitVersion = "disabled";
            switches.enableExitOverlay = false;
        } else if (changed === switches) {
            switches.whoOnExitVersion = original.who;
            switches.enableExitOverlay = original.overlay;
            changed = original = null;
        }
    }

    // The app can replace featureSwitches at any time, so set them before it handles each key.
    // This also makes the setting take effect without a restart.
    window.addEventListener("keydown", updateExitFlags, true);
})();
