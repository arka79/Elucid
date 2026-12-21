"use client";

import { useEffect, useRef } from "react";

const STATIC_TIME = 12.0;
const MAX_DPR = 1.5;
const POINTER_LERP = 0.12;
const RIPPLE_DURATION = 2.2;

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPointer;  // xy: normalized viewport (y up), z: active 0..1
uniform vec2 uVelocity; // normalized viewport units per second
uniform vec3 uRipple;   // xy: normalized viewport, z: seconds since click (<0 inactive)

const vec3 CREAM   = vec3(1.000, 0.988, 0.914);
const vec3 LAV     = vec3(0.906, 0.800, 1.000);
const vec3 BUTTER  = vec3(1.000, 0.878, 0.400);
const vec3 PEACH   = vec3(1.000, 0.706, 0.620);
const vec3 MINT    = vec3(0.749, 0.922, 0.839);
const vec3 BLUSH   = vec3(1.000, 0.851, 0.894);
const vec3 CORAL   = vec3(1.000, 0.408, 0.259);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03 + vec2(11.7, 5.3);
    a *= 0.5;
  }
  return v / 0.875;
}

void main() {
  float minDim = min(uRes.x, uRes.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / minDim;
  vec2 ptr = (uPointer.xy - 0.5) * uRes / minDim;
  vec2 vel = uVelocity * uRes / minDim;
  vec2 rip = (uRipple.xy - 0.5) * uRes / minDim;
  float t = uTime;

  // Expanding click ripple: displace sampling coords radially + a little swirl.
  float rt = uRipple.z;
  float ring = 0.0;
  float trail = 0.0;
  if (rt >= 0.0) {
    vec2 rd = p - rip;
    float rdist = length(rd);
    float ringR = rt * 0.62;
    float ringW = 0.055 + 0.045 * rt;
    float k = (rdist - ringR) / ringW;
    float fade = smoothstep(0.0, 0.10, rt) * (1.0 - smoothstep(1.65, 2.2, rt));
    ring = exp(-k * k) * fade;
    float tk = rdist / (ringR * 0.85 + 0.07);
    trail = exp(-tk * tk) * fade;
    p += (rd / max(rdist, 0.0001)) * (ring * 0.05 + trail * 0.012);
    p += vec2(-rd.y, rd.x) * ring * 0.10;
  }

  // Cursor stir: tangential warp around pointer + drag along motion.
  vec2 d = p - ptr;
  float dist = length(d);
  float infl = exp(-(dist * dist) / 0.09); // R ~ 0.30
  float speed = length(vel);
  float amt = infl * clamp(speed * 0.55 + 0.16 * uPointer.z, 0.0, 1.5);
  float ca = cos(amt);
  float sa = sin(amt);
  vec2 q = ptr + vec2(d.x * ca + d.y * sa, -d.x * sa + d.y * ca);
  q -= vel * 0.045 * infl;

  // Domain-warped pastel ink field.
  vec2 s = q * 1.18;
  vec2 q1 = vec2(
    fbm(s + vec2(t * 0.060, -t * 0.048)),
    fbm(s + vec2(4.7, 2.3) + vec2(-t * 0.052, t * 0.058))
  );
  float m = fbm(s + 2.2 * q1 + vec2(1.7, 9.2) + vec2(t * 0.05, -t * 0.04));

  float a = q1.x;
  float b = q1.y;
  float wLav   = smoothstep(0.44, 0.70, a + 0.10 * (m - 0.5));
  float wBut   = smoothstep(0.46, 0.72, b + 0.14 * (m - 0.5) + 0.04);
  float wMint  = smoothstep(0.46, 0.72, 1.0 - 0.5 * (a + b) + 0.22 * (m - 0.5));
  float wPeach = smoothstep(0.50, 0.76, 0.55 * m + 0.45 * b - 0.08);
  float wBlush = smoothstep(0.48, 0.74, 0.55 * (1.0 - a) + 0.45 * m - 0.02);
  float wCoral = 0.30 * smoothstep(0.72, 0.90, m + 0.10 * (a - b));

  // Cream stays in the mix so the result is always light pastel on paper.
  vec3 col = 0.72 * CREAM
    + wLav * LAV + wBut * BUTTER + wPeach * PEACH
    + wMint * MINT + wBlush * BLUSH + wCoral * CORAL;
  col /= 0.72 + wLav + wBut + wMint + wPeach + wBlush + wCoral;

  // Soft luminous halo that follows the pointer (eased by active).
  float halo = uPointer.z * exp(-(dist * dist) / 0.032);
  col = mix(col, vec3(1.0, 0.962, 0.90), halo * 0.40);
  col += halo * vec3(0.05, 0.015, 0.045) * 0.35;

  // Ripple ring + trailing wash: subtle luminous pastel.
  col = mix(col, vec3(1.0, 0.945, 0.90), ring * 0.55);
  col = mix(col, vec3(0.98, 0.90, 0.96), trail * 0.22);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export default function FluidInkBackground() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    interface GL {
      gl: WebGLRenderingContext;
      program: WebGLProgram;
      buffer: WebGLBuffer;
      uRes: WebGLUniformLocation | null;
      uTime: WebGLUniformLocation | null;
      uPointer: WebGLUniformLocation | null;
      uVelocity: WebGLUniformLocation | null;
      uRipple: WebGLUniformLocation | null;
    }

    let gpu: GL | null = null;
    let raf = 0;
    let listening = false;
    let contextLost = false;
    let disposed = false;

    let cssW = 0;
    let cssH = 0;
    let resizeTimer = 0;

    let time = 0;
    let lastFrame = 0;

    // Pointer state (normalized viewport, y up).
    let targetX = 0.5;
    let targetY = 0.5;
    let px = 0.5;
    let py = 0.5;
    let targetActive = 0;
    let active = 0;
    let velX = 0;
    let velY = 0;
    let pendX = 0;
    let pendY = 0;
    let lastEventT = 0;

    // Ripple state.
    let rippleX = 0.5;
    let rippleY = 0.5;
    let rippleT = -1;

    const fail = () => {
      root.classList.add("fluid-ink--fallback");
    };

    const clearUniformState = () => {
      px = py = 0.5;
      targetX = targetY = 0.5;
      active = targetActive = 0;
      velX = velY = pendX = pendY = 0;
      rippleT = -1;
    };

    const draw = () => {
      if (!gpu) return;
      const { gl } = gpu;
      gl.uniform2f(gpu.uRes, canvas.width, canvas.height);
      gl.uniform1f(gpu.uTime, time);
      gl.uniform3f(gpu.uPointer, px, py, active);
      gl.uniform2f(gpu.uVelocity, velX, velY);
      gl.uniform3f(gpu.uRipple, rippleX, rippleY, rippleT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const resize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      let scale = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      if (w > 1600) scale *= 0.75;
      const bw = Math.max(1, Math.round(w * scale));
      const bh = Math.max(1, Math.round(h * scale));
      cssW = w;
      cssH = h;
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      if (gpu) gpu.gl.viewport(0, 0, bw, bh);
      if (!raf) draw();
    };

    const stopLoop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      lastFrame = 0;
    };

    const tick = (now: number) => {
      raf = 0;
      if (!gpu || disposed || document.hidden || reduced.matches) return;

      const dt = lastFrame ? Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000)) : 0.016;
      lastFrame = now;
      time += dt;

      // Pointer easing + velocity (smoothed, decays when idle).
      px += (targetX - px) * POINTER_LERP;
      py += (targetY - py) * POINTER_LERP;
      const instX = pendX / dt;
      const instY = pendY / dt;
      pendX = 0;
      pendY = 0;
      velX += (instX - velX) * 0.14;
      velY += (instY - velY) * 0.14;
      const activeRate = 1 - Math.exp(-dt * 6);
      active += (targetActive - active) * activeRate;

      if (rippleT >= 0) {
        rippleT += dt;
        if (rippleT >= RIPPLE_DURATION) rippleT = -1;
      }

      draw();
      raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (raf || !gpu || disposed || document.hidden || reduced.matches) return;
      lastFrame = 0;
      raf = requestAnimationFrame(tick);
    };

    // ---- pointer listeners ----
    const pushMove = (e: PointerEvent) => {
      const nx = Math.min(1, Math.max(0, e.clientX / cssW));
      const ny = Math.min(1, Math.max(0, 1 - e.clientY / cssH));
      const now = performance.now();
      if (lastEventT) {
        // Batch displacement; consumed next frame as velocity.
        pendX += nx - targetX;
        pendY += ny - targetY;
        // Drop stale movement so a paused loop does not produce a huge kick.
        if (now - lastEventT > 120) {
          pendX = 0;
          pendY = 0;
        }
      }
      lastEventT = now;
      targetX = nx;
      targetY = ny;
      targetActive = 1;
    };

    const onMove = (e: PointerEvent) => pushMove(e);

    const onDown = (e: PointerEvent) => {
      pushMove(e);
      // Jump the eased pointer to the tap so touch feels immediate.
      px = targetX;
      py = targetY;
      rippleX = targetX;
      rippleY = targetY;
      rippleT = 0;
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") targetActive = 0;
    };

    const onLeave = () => {
      targetActive = 0;
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const attachListeners = () => {
      if (listening) return;
      listening = true;
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onLeave, { passive: true });
      window.addEventListener("blur", onLeave);
      document.documentElement.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
    };

    const detachListeners = () => {
      if (!listening) return;
      listening = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onLeave);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      stopLoop();
      clearUniformState();
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 100);
    };

    // ---- WebGL setup / teardown ----
    // Never force a context loss here: Strict Mode remounts reuse the same
    // <canvas>, and an async loss from cleanup can kill the new mount's
    // context. Deleting our objects is enough; a real loss is handled by the
    // webglcontextlost/restored listeners.
    const releaseGL = () => {
      if (!gpu) return;
      const { gl, program, buffer } = gpu;
      gpu = null;
      try {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
      } catch {
        // Context may already be gone.
      }
    };

    const initGL = (): "ok" | "pending" | "fail" => {
      let gl: WebGLRenderingContext | null = null;
      try {
        gl =
          (canvas.getContext("webgl", {
            alpha: false,
            antialias: false,
            depth: false,
            stencil: false,
            powerPreference: "low-power",
            preserveDrawingBuffer: false,
          }) as WebGLRenderingContext | null) ||
          (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
      } catch {
        gl = null;
      }
      if (!gl) return "fail";

      // A previous mount on this same <canvas> may have released its context
      // (Strict Mode remount). Ask the browser to restore it asynchronously.
      if (gl.isContextLost()) {
        const ext = gl.getExtension("WEBGL_lose_context");
        if (!ext) return "fail";
        try {
          ext.restoreContext();
          return "pending";
        } catch {
          return "fail";
        }
      }

      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      const program = vs && fs ? gl.createProgram() : null;
      if (!vs || !fs || !program) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        return "fail";
      }
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      // Shaders are reference-counted; safe to delete after link.
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return "fail";
      }

      const buffer = gl.createBuffer();
      if (!buffer) {
        gl.deleteProgram(program);
        return "fail";
      }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );
      const loc = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.clearColor(1, 0.988, 0.914, 1);

      gpu = {
        gl,
        program,
        buffer,
        uRes: gl.getUniformLocation(program, "uRes"),
        uTime: gl.getUniformLocation(program, "uTime"),
        uPointer: gl.getUniformLocation(program, "uPointer"),
        uVelocity: gl.getUniformLocation(program, "uVelocity"),
        uRipple: gl.getUniformLocation(program, "uRipple"),
      };
      return "ok";
    };

    const renderStatic = () => {
      stopLoop();
      clearUniformState();
      time = STATIC_TIME;
      px = py = 0.5;
      draw();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      stopLoop();
      fail();
    };

    const activate = () => {
      root.classList.remove("fluid-ink--fallback");
      resize();
      if (reduced.matches) {
        renderStatic();
      } else {
        attachListeners();
        startLoop();
      }
    };

    const onContextRestored = () => {
      contextLost = false;
      if (disposed) return;
      gpu = null; // old handles are invalid; re-init fresh
      if (initGL() === "ok") activate();
    };

    const boot = () => {
      if (contextLost || disposed) return;
      const res = initGL();
      if (res === "fail") fail();
      else if (res === "ok") activate();
      else fail(); // pending restore: CSS fallback shows until webglcontextrestored
    };

    const onMotionChange = () => {
      if (disposed || contextLost) return;
      if (reduced.matches) {
        detachListeners();
        renderStatic();
      } else {
        attachListeners();
        startLoop();
      }
    };

    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    window.addEventListener("resize", onResize);
    reduced.addEventListener("change", onMotionChange);

    boot();

    return () => {
      disposed = true;
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      reduced.removeEventListener("change", onMotionChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      detachListeners();
      releaseGL();
      root.classList.remove("fluid-ink--fallback");
    };
  }, []);

  return (
    <div className="fluid-ink" aria-hidden="true" ref={rootRef}>
      <canvas className="fluid-ink-canvas" ref={canvasRef} />
      <span className="fluid-ink-grain" />
    </div>
  );
}
