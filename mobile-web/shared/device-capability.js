/**
 * Astronomy DZ — 4-Tier Device Capability Classifier & Canvas Visibility Helper
 * Distinguishes: mobile-low, mobile-flagship, pc-budget, pc-high.
 * Ensures strong devices use full fidelity while weak phones & budget PCs stay smooth.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ADZCapability = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  function detectGpuText() {
    try {
      if (typeof document === "undefined") return "";
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!gl) return "";
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      return dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
    } catch {
      return "";
    }
  }

  function classifyDevice(options = {}) {
    const nav = typeof navigator !== "undefined" ? navigator : {};
    const win = typeof window !== "undefined" ? window : {};
    const loc = typeof location !== "undefined" ? location : { search: "", protocol: "" };

    const ua = String(options.userAgent ?? nav.userAgent ?? "");
    const search = String(options.search ?? loc.search ?? "");
    const params = new URLSearchParams(search);
    const gpuText = String(options.gpuRenderer ?? detectGpuText());

    const coarse = options.coarsePointer ?? !!win.matchMedia?.("(pointer: coarse)")?.matches;
    const isMobileUa = /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua);
    const hasTouch = options.hasTouchStart ?? ("ontouchstart" in win);
    const isNative = options.isNativeApp ?? (
      loc.protocol === "capacitor:"
      || (typeof win.Capacitor?.isNativePlatform === "function" && win.Capacitor.isNativePlatform())
    );

    const forceMobile = ["mobile", "phone", "lite", "safe"].includes(params.get("profile")) || params.get("mobile") === "1";
    const forceSafe = params.get("safe") === "1" || params.get("safe") === "true" || params.get("profile") === "safe";
    const isMobile = !!(forceMobile || isNative || coarse || (hasTouch && isMobileUa));

    const cores = Math.max(1, Number(options.hardwareConcurrency ?? nav.hardwareConcurrency ?? 4));
    const ramGb = Math.max(0, Number(options.deviceMemory ?? nav.deviceMemory ?? 0));

    const isBudgetMobileGpu = /Mali-G5[0-6]|Mali-T\d+|Mali-4|Adreno\s*\(TM\)\s*(?:[34]\d\d|5[0-3]\d|60[0-9]|61[0-5])|PowerVR|IMG\b|Xclipse\s*5[0-3]\d|SwiftShader/i.test(gpuText);
    const isMidMobileGpu = /Mali-G57|Mali-G6[0-8]|Adreno\s*\(TM\)\s*(?:540|61[6-9]|6[2-9]\d)/i.test(gpuText);
    const isBudgetDesktopGpu = /Intel.*(HD|UHD)\s*Graphics|SwiftShader|llvmpipe|Microsoft Basic Render/i.test(gpuText)
      && !/Iris\s*Xe|Arc/i.test(gpuText);

    if (isMobile) {
      const isWeakPhone = !!(
        forceSafe
        || (ramGb > 0 && ramGb <= 4)
        || (ramGb === 0 && !/iPhone|iPad|Macintosh/i.test(ua) && cores <= 6)
        || isBudgetMobileGpu
        || cores <= 6
      );
      const isMidPhone = !!(
        !isWeakPhone
        && (
          isMidMobileGpu
          || (ramGb > 4 && ramGb <= 6)
          || (ramGb === 0 && !/iPhone|iPad|Macintosh/i.test(ua))
        )
      );
      const tier = isWeakPhone ? "mobile-low" : (isMidPhone ? "mobile-mid" : "mobile-flagship");
      return {
        tier,
        isMobile: true,
        isLowEnd: isWeakPhone,
        isMidRange: isMidPhone,
        cores,
        ramGb,
        gpuRenderer: gpuText,
        targetFps: isWeakPhone ? 30 : (isMidPhone ? 45 : 60),
        textureTier: isWeakPhone ? "mobile" : "medium",
        dprCap: isWeakPhone ? 1.0 : (isMidPhone ? 1.35 : 1.9),
        maxStars: isWeakPhone ? 1400 : (isMidPhone ? 2800 : 5200),
        enablePostProcess: false,
        enableFullPbr: !isWeakPhone
      };
    }

    const isWeakPc = !!(
      forceSafe
      || (ramGb > 0 && ramGb <= 4)
      || cores <= 4
      || isBudgetDesktopGpu
    );
    const tier = isWeakPc ? "pc-budget" : "pc-high";
    return {
      tier,
      isMobile: false,
      isLowEnd: isWeakPc,
      cores,
      ramGb,
      gpuRenderer: gpuText,
      targetFps: 0,
      textureTier: isWeakPc ? "medium" : "hd",
      dprCap: isWeakPc ? 1.35 : 2.5,
      maxStars: isWeakPc ? 4200 : 14000,
      enablePostProcess: !isWeakPc,
      enableFullPbr: !isWeakPc
    };
  }

  function observeCanvasVisibility(el, onVisibleChange) {
    if (!el || typeof onVisibleChange !== "function") return () => {};
    if (typeof IntersectionObserver !== "function") {
      onVisibleChange(true);
      return () => {};
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        onVisibleChange(entry.isIntersecting);
      });
    }, { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }

  return {
    classifyDevice,
    observeCanvasVisibility
  };
});
