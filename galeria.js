"use strict";
const videos = [...document.querySelectorAll("video")];
const button = document.querySelector("#pause");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const visible = new Set();
// Teléfonos y tabletas ven la grabación en formato móvil: la de escritorio se vería diminuta.
const small = matchMedia("(width < 44rem), (pointer: coarse)");
function choose() {
  for (const video of videos) {
    const file = "previas/" + (small.matches ? "m" : "") + video.dataset.n;
    video.poster = file + ".jpg";
    video.src = file + ".webm";
  }
}
let paused = reduced.matches;

function sync() {
  for (const video of videos) {
    if (!paused && visible.has(video) && !document.hidden) video.play().catch(() => {});
    else video.pause();
  }
  button.textContent = paused ? "Reproducir las vistas previas" : "Pausar las vistas previas";
  button.setAttribute("aria-pressed", String(paused));
}

const watcher = new IntersectionObserver((entries) => {
  for (const e of entries) visible[e.isIntersecting ? "add" : "delete"](e.target);
  sync();
}, { threshold: 0.4 });
choose();
small.addEventListener("change", () => { choose(); sync(); });
for (const video of videos) {
  video.muted = true;
  watcher.observe(video);
}
if (matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600 && Math.min(innerWidth, innerHeight * screen.width / screen.height) >= 900) {
  const note = document.createElement("p");
  note.className = "deskmode";
  note.textContent = "Tu navegador está pidiendo el sitio de escritorio. Desactívalo en el menú del navegador para verlo bien.";
  document.querySelector("main").prepend(note);
}
button.hidden = false;
button.addEventListener("click", () => { paused = !paused; sync(); });
reduced.addEventListener("change", () => { paused = reduced.matches; sync(); });
document.addEventListener("visibilitychange", sync);
sync();
