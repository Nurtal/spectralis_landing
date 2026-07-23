// Spectralis landing — lightweight interactions (no dependencies)

// Current year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// Animated waveform in the hero.
// Purely decorative; respects reduced-motion and pauses when off-screen.
(function () {
  const canvas = document.getElementById("waveform");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // A few sine layers with different frequency/phase for an organic look.
  const layers = [
    { amp: 0.28, freq: 1.6, speed: 0.6, color: "rgba(94, 234, 212, 0.55)" },
    { amp: 0.20, freq: 2.4, speed: -0.9, color: "rgba(125, 211, 252, 0.45)" },
    { amp: 0.14, freq: 3.7, speed: 1.3, color: "rgba(167, 139, 250, 0.35)" },
  ];

  // Pointer disturbance: the wave ripples where the cursor hovers.
  const pointer = { x: 0, active: 0 }; // active in [0,1], eases in/out.

  function drawFrame(t) {
    ctx.clearRect(0, 0, width, height);
    const mid = height / 2;
    // Width of the disturbance falloff, as a fraction of the canvas width.
    const spread = width * 0.12;

    for (const layer of layers) {
      ctx.beginPath();
      for (let x = 0; x <= width; x += 4) {
        const p = x / width;
        // Envelope tapers the amplitude toward the edges.
        const envelope = Math.sin(p * Math.PI);
        let y =
          mid +
          Math.sin(p * Math.PI * 2 * layer.freq + t * layer.speed) *
            layer.amp *
            height *
            envelope;

        // Add a localized ripple around the pointer that fades with distance.
        if (pointer.active > 0.001) {
          const d = (x - pointer.x) / spread;
          const bell = Math.exp(-d * d);
          // A fast oscillation gives it a "disturbed" shimmer.
          const ripple = Math.sin(d * 6 - t * 8) * bell;
          y += ripple * layer.amp * height * 0.9 * pointer.active * envelope;
        }

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = layer.color;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  let rafId = null;
  let running = false;
  let hovering = false;

  function loop() {
    const t = performance.now() / 1000;
    // Ease the disturbance in while hovering, out when the pointer leaves.
    const target = hovering ? 1 : 0;
    pointer.active += (target - pointer.active) * 0.08;
    drawFrame(t);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (running || reduceMotion) return;
    running = true;
    loop();
  }
  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
  }

  window.addEventListener("resize", resize);
  resize();

  // Track the pointer over the canvas to drive the disturbance effect.
  if (!reduceMotion) {
    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      hovering = true;
    });
    canvas.addEventListener("pointerleave", () => {
      hovering = false;
    });
  }

  if (reduceMotion) {
    // Draw a single static frame instead of animating.
    drawFrame(0);
  } else {
    // Pause the animation when the hero scrolls out of view.
    const observer = new IntersectionObserver(
      (entries) => (entries[0].isIntersecting ? start() : stop()),
      { threshold: 0 }
    );
    observer.observe(canvas);
    start();
  }
})();
