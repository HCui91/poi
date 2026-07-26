// MAIN WORLD
// Serialized into the page's main world via `contextBridge.executeInMainWorld`.
// Patches CreateJS Ticker to use requestAnimationFrame instead of a fixed timer,
// enabling smooth animations at the device's native refresh rate (90/120/144Hz).
// Does NOT alter animation duration — Ticker.RAF uses the timestamp-based delta
// from requestAnimationFrame, preserving the original animation timeline.
function installFpsHack() {
  'use strict';

  window.hackFps = (win = window) => {
    if (win.fpsHacked) {
      return false
    }

    const patch = () => {
      if (!win.createjs || !win.createjs.Ticker || win.createjs.Ticker.RAF === undefined) {
        return false
      }
      const T = win.createjs.Ticker
      try {
        Object.defineProperty(T, 'timingMode', {
          get() { return T.RAF },
          set() {},
          configurable: true,
          enumerable: true,
        })
      } catch (_e) {
        T.timingMode = T.RAF
      }
      win.fpsHacked = true
      return true
    }

    if (!patch()) {
      const interval = setInterval(() => {
        if (patch()) {
          clearInterval(interval)
        }
      }, 50)
      setTimeout(() => clearInterval(interval), 30000)
    }

    return true
  }

  window.hackFps()
}

module.exports = { installFpsHack }
