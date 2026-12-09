import * as THREE from "three";

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext("2d")! };
}

function done(c: HTMLCanvasElement, repeat?: [number, number]) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

/** White subway tiles with offset rows. */
export function tileTexture(repeat: [number, number]) {
  const { c, ctx } = canvas(256, 128);
  ctx.fillStyle = "#eef1f3";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#cfd5da";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 1.5);
  ctx.lineTo(256, 1.5);
  ctx.moveTo(0, 64);
  ctx.lineTo(256, 64);
  ctx.moveTo(1.5, 0);
  ctx.lineTo(1.5, 64);
  ctx.moveTo(128, 64);
  ctx.lineTo(128, 128);
  ctx.stroke();
  return done(c, repeat);
}

/** Glossy floor tiles. */
export function floorTexture(repeat: [number, number]) {
  const { c, ctx } = canvas(128, 128);
  ctx.fillStyle = "#e4e2dc";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#cbc8c0";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 126, 126);
  return done(c, repeat);
}

/** Lit Techeve light-box sign. */
export function signTexture() {
  const { c, ctx } = canvas(512, 160);
  ctx.fillStyle = "#f7f9fb";
  ctx.fillRect(0, 0, 512, 160);
  ctx.textBaseline = "middle";
  ctx.font = "bold 84px 'Chakra Petch', Arial, sans-serif";
  const parts: [string, string][] = [["TECH", "#2c3e63"], ["EV", "#3f8fd2"], ["E", "#2c3e63"]]; // the physical sign at TGC (older logo)
  const total = parts.reduce((n, [t]) => n + ctx.measureText(t).width, 0);
  let x = 256 - total / 2;
  for (const [t, col] of parts) {
    ctx.fillStyle = col;
    ctx.fillText(t, x, 84);
    x += ctx.measureText(t).width;
  }
  return done(c);
}

/** Projector content in movie mode. */
export function movieTexture() {
  const { c, ctx } = canvas(1024, 576);
  const g = ctx.createLinearGradient(0, 0, 1024, 576);
  g.addColorStop(0, "#1b2a4a");
  g.addColorStop(0.55, "#6b3a5a");
  g.addColorStop(1, "#ffb85c");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 576);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.moveTo(470, 220);
  ctx.lineTo(470, 356);
  ctx.lineTo(580, 288);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(0, 0, 1024, 50);
  ctx.fillRect(0, 526, 1024, 50);
  return done(c);
}

/** Projector screen: the TGC logo on a white slide (drawn once the logo image loads). */
export function screenTexture() {
  const { c, ctx } = canvas(1024, 576);
  const g = ctx.createLinearGradient(0, 0, 0, 576);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(1, "#e9f3f8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 576);
  const tex = done(c);
  const logo = new Image();
  logo.onload = () => {
    const w = 820;
    const h = (logo.height / logo.width) * w;
    ctx.drawImage(logo, (1024 - w) / 2, (576 - h) / 2, w, h);
    tex.needsUpdate = true;
  };
  logo.src = "/brand/tgc-logo-full-dark.png";
  return tex;
}

/** Carrom board top. */
export function carromTexture() {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  ctx.fillStyle = "#ead8bd";
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = "#1c1d21";
  ctx.lineWidth = 4;
  ctx.strokeRect(70, 70, S - 140, S - 140);
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, 70, 0, Math.PI * 2);
  ctx.stroke();
  // star
  ctx.fillStyle = "#c8312b";
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(S / 2, S / 2);
    ctx.lineTo(S / 2 + Math.cos(a - 0.12) * 22, S / 2 + Math.sin(a - 0.12) * 22);
    ctx.lineTo(S / 2 + Math.cos(a) * 66, S / 2 + Math.sin(a) * 66);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? "#1c1d21" : "#c8312b";
    ctx.fill();
  }
  // pockets
  ctx.fillStyle = "#2a2622";
  for (const [x, y] of [
    [22, 22],
    [S - 22, 22],
    [22, S - 22],
    [S - 22, S - 22],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  return done(c);
}

/** Green-and-white tournament chess board. */
export function chessTexture() {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const q = S / 8;
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      ctx.fillStyle = (r + f) % 2 ? "#2f8a4c" : "#f6f6f2";
      ctx.fillRect(f * q, r * q, q, q);
    }
  return done(c);
}

/** Laptop screen glow (code editor look). */
export function codeTexture(seed: number) {
  const { c, ctx } = canvas(256, 160);
  ctx.fillStyle = "#14223a";
  ctx.fillRect(0, 0, 256, 160);
  const colors = ["#7cc4ff", "#ffb85c", "#9be38f", "#e7e9ee", "#c792ea"];
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let y = 14; y < 150; y += 12) {
    let x = 12 + Math.floor(rnd() * 3) * 14;
    const segs = 1 + Math.floor(rnd() * 3);
    for (let i = 0; i < segs; i++) {
      const w = 18 + rnd() * 60;
      ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
      ctx.fillRect(x, y, w, 5);
      x += w + 8;
    }
  }
  return done(c);
}
