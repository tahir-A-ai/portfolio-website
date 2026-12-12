"use client";

import { useEffect, useRef } from "react";

import { fragmentShader, vertexShader } from "@/lib/webgl/chromeShader";

import styles from "./Hero.module.css";

type Cleanup = () => void;

const MIN_SCALE = 0.3;

/**
 * Starts the liquid-chrome renderer on a canvas. Returns a cleanup function, or
 * null when WebGL isn't available (the hero's CSS gradient stays visible).
 *
 * Performance:
 * - refuses software-only WebGL (failIfMajorPerformanceCaveat);
 * - compiles the shader asynchronously when KHR_parallel_shader_compile exists;
 * - renders at reduced resolution and lowers it further if frames run slow;
 * - pauses when off-screen or the tab is hidden; one still frame for reduced motion.
 */
function startRenderer(canvas: HTMLCanvasElement): Cleanup | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: true,
    });
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const g = gl;

  const vs = g.createShader(g.VERTEX_SHADER);
  const fs = g.createShader(g.FRAGMENT_SHADER);
  const program = g.createProgram();
  const buffer = g.createBuffer();
  if (!vs || !fs || !program || !buffer) return null;
  g.shaderSource(vs, vertexShader);
  g.shaderSource(fs, fragmentShader);
  g.compileShader(vs);
  g.compileShader(fs);
  g.attachShader(program, vs);
  g.attachShader(program, fs);
  g.linkProgram(program);

  const parallel = g.getExtension("KHR_parallel_shader_compile");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = { x: 0.35, y: 0.15, tx: 0.35, ty: 0.15 };
  let shift: [number, number] = [0, 0];
  let scale = window.matchMedia("(max-width: 760px)").matches ? 0.5 : 0.75;
  let visible = true;
  let stopped = false;
  let raf = 0;
  let uniforms: Record<"res" | "time" | "mouse" | "shift", WebGLUniformLocation | null> | null = null;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5) * scale;
    canvas.width = Math.max(1, Math.floor(rect.width * ratio));
    canvas.height = Math.max(1, Math.floor(rect.height * ratio));
    g.viewport(0, 0, canvas.width, canvas.height);
    const aspect = rect.width / Math.max(1, rect.height);
    shift = aspect > 1.15 ? [aspect * 0.24, 0.06] : [0, 0.22];
  };

  const section = canvas.parentElement;
  const onPointerMove = (event: PointerEvent) => {
    if (!section) return;
    const rect = section.getBoundingClientRect();
    mouse.tx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.ty = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };
  const resizeObserver = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
  });

  const startTime = performance.now();
  const draw = (now: number) => {
    if (!uniforms) return;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    const aspect = canvas.width / Math.max(1, canvas.height);
    let wx = (mouse.x * aspect * 0.5 - shift[0]) * 1.9;
    let wy = (mouse.y * 0.5 - shift[1]) * 1.9;
    const length = Math.hypot(wx, wy);
    if (length > 1.7) {
      wx *= 1.7 / length;
      wy *= 1.7 / length;
    }
    g.uniform2f(uniforms.res, canvas.width, canvas.height);
    g.uniform1f(uniforms.time, reducedMotion ? 4 : (now - startTime) / 1000);
    g.uniform2f(uniforms.mouse, wx, wy);
    g.uniform2f(uniforms.shift, shift[0], shift[1]);
    g.drawArrays(g.TRIANGLES, 0, 3);
  };

  // Adaptive quality, in both directions: render fewer pixels while frames are slow,
  // and climb back to full quality once they're fast again. Gaps over 100 ms are
  // pauses (a covered window, a busy tab, the browser throttling), not slow
  // rendering, so they're ignored instead of lowering quality for good.
  const maxScale = scale;
  let lastFrame = 0;
  let frameSum = 0;
  let frameCount = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) {
      lastFrame = 0;
      return;
    }
    const gap = lastFrame ? now - lastFrame : 0;
    if (gap > 0 && gap < 100) {
      frameSum += gap;
      frameCount += 1;
      if (frameCount === 45) {
        const average = frameSum / frameCount;
        if (average > 28 && scale > MIN_SCALE) {
          scale = Math.max(MIN_SCALE, scale * 0.75);
          resize();
        } else if (average < 20 && scale < maxScale) {
          scale = Math.min(maxScale, scale / 0.85);
          resize();
        }
        frameSum = 0;
        frameCount = 0;
      }
    }
    lastFrame = now;
    draw(now);
  };

  const begin = () => {
    if (stopped) return;
    if (!g.getProgramParameter(program, g.LINK_STATUS)) return;
    g.useProgram(program);
    g.bindBuffer(g.ARRAY_BUFFER, buffer);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const position = g.getAttribLocation(program, "p");
    g.enableVertexAttribArray(position);
    g.vertexAttribPointer(position, 2, g.FLOAT, false, 0, 0);
    uniforms = {
      res: g.getUniformLocation(program, "uRes"),
      time: g.getUniformLocation(program, "uTime"),
      mouse: g.getUniformLocation(program, "uMouse"),
      shift: g.getUniformLocation(program, "uShift"),
    };
    resize();
    resizeObserver.observe(canvas);
    intersection.observe(canvas);
    section?.addEventListener("pointermove", onPointerMove);
    draw(performance.now());
    canvas.dataset.ready = "true"; // fade the canvas in now that a frame exists
    if (!reducedMotion) raf = requestAnimationFrame(loop);
  };

  if (parallel) {
    // Poll without blocking until the driver finishes compiling.
    const poll = () => {
      if (stopped) return;
      if (g.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) begin();
      else raf = requestAnimationFrame(poll);
    };
    raf = requestAnimationFrame(poll);
  } else {
    begin();
  }

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    intersection.disconnect();
    section?.removeEventListener("pointermove", onPointerMove);
    // Free GPU resources but keep the context: a canvas cannot get a new context
    // after loseContext(), which would break a remount (e.g. React Strict Mode).
    g.deleteBuffer(buffer);
    g.deleteProgram(program);
    g.deleteShader(vs);
    g.deleteShader(fs);
  };
}

/** Full-bleed WebGL hero canvas; starts once the page is idle so it never delays first paint. */
export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cleanup: Cleanup | null = null;
    let cancelled = false;

    const start = () => {
      if (!cancelled) cleanup = startRenderer(canvas);
    };
    // Safari has no requestIdleCallback; fall back to a short timeout there.
    const supportsIdle = typeof window.requestIdleCallback === "function";
    const idleId = supportsIdle ? window.requestIdleCallback(start, { timeout: 1500 }) : 0;
    const timerId = supportsIdle ? 0 : window.setTimeout(start, 400);

    return () => {
      cancelled = true;
      if (supportsIdle) window.cancelIdleCallback(idleId);
      window.clearTimeout(timerId);
      cleanup?.();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
}
