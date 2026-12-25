"use strict";
const videos = [...document.querySelectorAll("video")];
const button = document.querySelector("#pause");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const visible = new Set();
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
for (const video of videos) {
  video.muted = true;
  watcher.observe(video);
}
button.hidden = false;
button.addEventListener("click", () => { paused = !paused; sync(); });
reduced.addEventListener("change", () => { paused = reduced.matches; sync(); });
document.addEventListener("visibilitychange", sync);
sync();
