// Ensures newer ArrayBuffer/SharedArrayBuffer properties exist so deps like
// webidl-conversions (pulled by jsdom) don't crash on Node versions without
// resizable/growable support.
;(() => {
  const g = globalThis

  const abProto = typeof g.ArrayBuffer !== 'undefined' ? g.ArrayBuffer.prototype : undefined
  if (abProto && !Object.getOwnPropertyDescriptor(abProto, 'resizable')) {
    Object.defineProperty(abProto, 'resizable', {
      configurable: true,
      enumerable: false,
      get() {
        return false
      },
    })
  }

  if (typeof g.SharedArrayBuffer === 'undefined') {
    g.SharedArrayBuffer = g.ArrayBuffer
  }
  const sabProto = g.SharedArrayBuffer && g.SharedArrayBuffer.prototype
  if (sabProto) {
    if (!Object.getOwnPropertyDescriptor(sabProto, 'growable')) {
      Object.defineProperty(sabProto, 'growable', {
        configurable: true,
        enumerable: false,
        get() {
          return false
        },
      })
    }

    if (!Object.getOwnPropertyDescriptor(sabProto, 'byteLength')) {
      const abByteLengthGetter = Object.getOwnPropertyDescriptor(abProto, 'byteLength')?.get
      if (abByteLengthGetter) {
        Object.defineProperty(sabProto, 'byteLength', {
          configurable: true,
          enumerable: false,
          get: abByteLengthGetter,
        })
      }
    }
  }
})()
