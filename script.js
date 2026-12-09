// Configuración del fondo estrellado
const STAR_CONFIG = {
  densityDivisor: 18000,
  minStars: 48,
  maxStars: 110,
  goldRatio: 0.22
};

// Generación y animación de partículas
function initStarfield() {
  const canvas = document.getElementById("starfield");
  if (!(canvas instanceof HTMLCanvasElement)) {
    return;
  }

  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let stars = [];
  let animationFrameId = null;
  let lastTimestamp = 0;

  function buildStars() {
    const count = Math.max(
      STAR_CONFIG.minStars,
      Math.min(STAR_CONFIG.maxStars, Math.floor((width * height) / STAR_CONFIG.densityDivisor))
    );

    stars = Array.from({ length: count }, (_, index) => {
      const isGold = index / count < STAR_CONFIG.goldRatio;
      const radius = 0.65 + Math.random() * 1.35;
      const speedFactor = 0.4 + radius * 0.45;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 8 * speedFactor,
        vy: -(5 + Math.random() * 10) * speedFactor,
        radius,
        baseAlpha: 0.22 + Math.random() * 0.42,
        twinkleAmplitude: 0.12 + Math.random() * 0.22,
        twinkleSpeed: 0.8 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        color: isGold ? "226, 194, 117" : "245, 247, 251"
      };
    });
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
  }

  function drawFrame(timestamp) {
    const elapsedSeconds = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.05) : 0;
    lastTimestamp = timestamp;
    const timeSeconds = timestamp / 1000;

    context.clearRect(0, 0, width, height);

    for (const star of stars) {
      if (!reducedMotionQuery.matches) {
        star.x += star.vx * elapsedSeconds;
        star.y += star.vy * elapsedSeconds;

        if (star.y < -4) {
          star.y = height + 4;
          star.x = Math.random() * width;
        }
        if (star.x < -4) {
          star.x = width + 4;
        } else if (star.x > width + 4) {
          star.x = -4;
        }
      }

      const twinkle = reducedMotionQuery.matches
        ? 0
        : Math.sin(timeSeconds * star.twinkleSpeed + star.phase) * star.twinkleAmplitude;
      const alpha = Math.max(0.08, Math.min(0.85, star.baseAlpha + twinkle));

      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(${star.color}, ${alpha.toFixed(3)})`;
      context.fill();
    }

    if (!reducedMotionQuery.matches) {
      animationFrameId = window.requestAnimationFrame(drawFrame);
    }
  }

  function startAnimation() {
    stopAnimation();
    lastTimestamp = 0;
    if (reducedMotionQuery.matches) {
      drawFrame(0);
    } else {
      animationFrameId = window.requestAnimationFrame(drawFrame);
    }
  }

  function stopAnimation() {
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      stopAnimation();
    } else {
      startAnimation();
    }
  }

  function handleResize() {
    resizeCanvas();
    if (reducedMotionQuery.matches) {
      drawFrame(0);
    }
  }

  resizeCanvas();
  startAnimation();

  window.addEventListener("resize", handleResize);
  document.addEventListener("visibilitychange", handleVisibilityChange);
  reducedMotionQuery.addEventListener("change", startAnimation);

  window.addEventListener("beforeunload", () => {
    stopAnimation();
    window.removeEventListener("resize", handleResize);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery.removeEventListener("change", startAnimation);
  });
}

// Destello sutil en tarjetas
function initSurfaceGlow() {
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotionQuery.matches) {
    return;
  }

  const surfaces = document.querySelectorAll(".glow-surface");
  const cleanups = [];

  for (const surface of surfaces) {
    function handlePointerMove(event) {
      const rect = surface.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      surface.style.setProperty("--glow-x", `${x}px`);
      surface.style.setProperty("--glow-y", `${y}px`);
    }

    surface.addEventListener("pointermove", handlePointerMove);
    cleanups.push(() => surface.removeEventListener("pointermove", handlePointerMove));
  }

  window.addEventListener("beforeunload", () => {
    for (const cleanup of cleanups) {
      cleanup();
    }
  });
}

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
  initStarfield();
  initSurfaceGlow();
});
