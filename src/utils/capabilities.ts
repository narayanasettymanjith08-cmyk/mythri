export interface RuntimeCapabilities {
  webglSupported: boolean;
  isMobile: boolean;
  isLowPower: boolean;
  reducedMotion: boolean;
}

export function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function detectCapabilities(): RuntimeCapabilities {
  if (typeof window === 'undefined') {
    return {
      webglSupported: true,
      isMobile: false,
      isLowPower: false,
      reducedMotion: false,
    };
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 767px)').matches || navigator.maxTouchPoints > 1 && window.innerWidth < 900;
  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const isLowPower = cores <= 2 || memory <= 2;

  return {
    webglSupported: checkWebGLSupport(),
    isMobile,
    isLowPower,
    reducedMotion,
  };
}
