/* Muestra con datos inventados. */
"use strict";

const STATUSES = ["", "Pendiente", "Cumplida", "A medias", "No la hizo"];
const KINE = [
  "Lateralidad", "Diagnóstico médico o derivación", "Zona afectada", "Desde cuándo", "Cómo empezó",
  "Dolor hoy, de 0 a 10", "Cómo es el dolor", "Qué lo aumenta", "Qué lo alivia",
  "Cómo cambia durante el día y la noche", "Actividades que le cuestan", "Actividad física y deporte",
  "Lesiones, fracturas y cirugías previas", "Enfermedades crónicas", "Medicamentos", "Alergias",
  "Exámenes e imágenes",
  "Señales de alerta: fiebre, baja de peso sin explicación, dolor nocturno constante, pérdida de fuerza o sensibilidad, cambios al orinar",
  "Embarazo", "Sueño y estrés", "Tratamientos anteriores y resultado", "Qué quiere lograr",
  "Observación y postura", "Rango de movimiento", "Fuerza", "Pruebas especiales", "Diagnóstico kinésico",
  "Plan de tratamiento",
];

const person = (id, name, rut, birthDate, gender, occupation, reason, history, extra = {}) => ({
  id, name, rut, birthDate, gender, occupation, reason, history,
  phone: "+56 9 0000 00" + id.padStart(2, "0"), address: "", insurance: "Fonasa", emergencyContact: "",
  consentDate: "2026-10-05", extras: [], ...extra,
});

const profiles = [
  person("1", "Tomás Fuentes Araya", "11.111.111-1", "1988-03-14", "Hombre", "Profesor de educación física",
    "Dolor en la planta del pie derecho al dar los primeros pasos", "Esguince de tobillo derecho en 2021",
    { extras: [{ label: "Lateralidad", value: "Diestro" }, { label: "Qué quiere lograr", value: "Volver a trotar 5 km sin dolor" }] }),
  person("2", "Amalia Riquelme Soto", "22.222.222-2", "1957-08-02", "Mujer", "Jubilada",
    "Rigidez de hombro izquierdo", "Hipertensión controlada",
    { extras: [{ label: "Actividades que le cuestan", value: "Peinarse y colgar ropa" }] }),
  person("3", "Benjamín Cárcamo Vera", "33.333.333-3", "2002-11-27", "Hombre", "Estudiante",
    "Rehabilitación de rodilla después de jugar fútbol", "Sin antecedentes"),
  person("4", "Rosa Mamani Choque", "44.444.444-4", "1974-01-19", "Mujer", "Comerciante",
    "Dolor lumbar al estar muchas horas de pie", "Dos partos", { consentDate: "" }),
  person("5", "Héctor Paillalef Ñanco", "55.555.555-5", "1969-06-30", "Hombre", "Conductor de bus",
    "Dolor cervical y hormigueo en la mano", "Diabetes tipo 2"),
  person("6", "Josefa Lagos Muñoz", "66.666.666-6", "1995-09-08", "Mujer", "Diseñadora",
    "Molestia en la muñeca al usar el computador", "Sin antecedentes"),
];

const entry = (profileId, date, pain, note, indication = "", status = "", followUp = "") =>
  ({ profileId, date, pain, note, indication, status, followUp });

const entries = [
  entry("1", "2026-11-03T10:00", 8, "Primera sesión. Dolor intenso al levantarse.", "Rodar una botella fría bajo el pie, 5 minutos en la noche", "Cumplida"),
  entry("1", "2026-11-17T10:30", 6, "Mejor en las mañanas. Sigue la molestia al trotar.", "Estirar la pantorrilla contra la pared, 3 veces al día", "A medias", "Solo lo hizo en la mañana."),
  entry("1", "2026-12-01T09:45", 5, "Camina sin cojear. Se ajusta el calzado.", "Hacer movimientos con los pies para la fascitis plantar, 2 series al despertar", "Pendiente"),
  entry("1", "2026-12-15T10:15", 3, "Trotó 2 km con molestia leve.", "Recoger una toalla con los dedos del pie, 10 repeticiones", "Pendiente"),
  entry("2", "2026-11-20T15:00", 7, "No logra levantar el brazo sobre la cabeza.", "Péndulos de hombro, mañana y noche", "Pendiente"),
  entry("2", "2026-12-11T15:00", 5, "Alcanza la altura de los ojos."),
  entry("3", "2026-12-09T17:00", 4, "Rodilla sin inflamación.", "Sentadilla parcial con apoyo, 3 series de 8", "Pendiente"),
  entry("4", "2026-12-18T11:00", 6, "Dolor al final de la jornada.", "Pausas para sentarse cada 2 horas", "Pendiente"),
  entry("5", "2026-12-04T08:30", 5, "Hormigueo en dos dedos.", "Retracción de mentón, 10 repeticiones", "No la hizo", "Olvidó la pauta, se entregó por escrito."),
];

const root = document.getElementById("app");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (name.startsWith("on")) el.addEventListener(name.slice(2), value);
    else if (name === "class") el.className = String(value);
    else el.setAttribute(name, value === true ? "" : String(value));
  }
  for (const child of children.flat()) if (child || child === "" || child === 0) el.append(child);
  return el;
}

function s(tag, attrs = {}, ...children) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  el.append(...children);
  return el;
}

/** Animación que respeta la preferencia de menos movimiento. */
function anim(el, frames, options = {}) {
  if (!el) return Promise.resolve();
  if (reduced.matches) {
    // Con menos movimiento solo queda un fundido breve, que sigue avisando el cambio.
    if (!frames.some((f) => "opacity" in f)) return Promise.resolve();
    frames = frames.map((f) => ("opacity" in f ? { opacity: f.opacity } : {}));
    options = { duration: 140, fill: options.fill };
  }
  return el.animate(frames, { duration: 320, easing: EASE, ...options }).finished.catch(() => {});
}

function stagger(nodes, frames, options = {}, step = 45) {
  return Promise.all([...nodes].map((n, i) =>
    anim(n, frames, { ...options, delay: (options.delay || 0) + Math.min(i, 9) * step, fill: "backwards" })));
}

/** Resorte amortiguado; entrega el valor en cada cuadro. */
/** Recuerda dónde estaba cada elemento y lo desliza hasta su lugar nuevo (técnica FLIP). */
function remember(nodes, key) {
  const before = new Map([...nodes].map((n) => [key(n), n.getBoundingClientRect()]));
  return (after, options = {}) => {
    for (const n of after) {
      const old = before.get(key(n));
      if (!old) { anim(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); continue; }
      const now = n.getBoundingClientRect(), dx = old.left - now.left, dy = old.top - now.top;
      if (!reduced.matches && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) anim(n, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 240, ...options });
    }
  };
}

/** La línea, el área, las barras y los puntos aparecen juntos, de izquierda a derecha. */
function revealChart(chart, { delay = 120, duration = 700 } = {}) {
  if (!chart) return;
  anim(chart.querySelector(".series"), [{ clipPath: "inset(-20% 100% -10% -5%)" }, { clipPath: "inset(-20% -5% -10% -5%)" }],
    { duration, delay, fill: "backwards", easing: "cubic-bezier(0.45, 0.05, 0.25, 1)" });
}

/** En "Sitio de escritorio" el teléfono finge 980 px y todo sale en miniatura. */
const desktopModeOnPhone = () => matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600 && Math.min(innerWidth, innerHeight * screen.width / screen.height) >= 900;

const phone = matchMedia("(max-width: 43.99rem), (max-height: 31rem) and (pointer: coarse)");

const GLYPHS = {
  Pendiente: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4.5l3 2",
  Cumplida: "M5 12.5 10 17.5 19 7",
  "A medias": "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 4v16M15.5 5.5v13",
  "No la hizo": "M6.5 6.5l11 11M17.5 6.5l-11 11",
};
const glyph = (status) => s("svg", { viewBox: "0 0 24 24", class: "glyph", "aria-hidden": "true" }, s("path", { d: GLYPHS[status] }));
const stateClass = (status) => "s" + STATUSES.indexOf(status);

/** Colorea el estado ya marcado dentro de una entrada. */
function paintState(list) {
  for (const dd of list.querySelectorAll("dd")) {
    const text = dd.textContent;
    if (dd.previousElementSibling?.textContent === "La cumplió" && GLYPHS[text]) dd.replaceChildren(h("span", { class: "state " + stateClass(text) }, glyph(text), text));
  }
  return list;
}

/** Una mancha que viaja desde el perfil anterior hasta el elegido. */
function travel(nav, from, options) {
  const now = nav.querySelector('[aria-current="true"]');
  if (!now) return;
  const blob = h("span", { class: "blob", "aria-hidden": "true" });
  now.prepend(blob);
  const to = now.getBoundingClientRect();
  if (from && from.width && to.width && !reduced.matches && Math.abs(from.top - to.top) + Math.abs(from.left - to.left) > 1) {
    blob.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }], options);
  }
}

/** Cuenta desde cero hasta el número final. */
function countUp(el, to, duration = 700) {
  if (reduced.matches) { el.textContent = to; return; }
  const t0 = performance.now();
  const step = (now) => {
    const t = Math.min((now - t0) / duration, 1);
    el.textContent = Math.round(to * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(step);
  };
  el.textContent = 0;
  requestAnimationFrame(step);
}

function spring(from, to, onStep, { stiffness = 170, damping = 16, velocity = 0 } = {}) {
  if (reduced.matches) { onStep(to); return () => {}; }
  let x = from, v = velocity, last = performance.now(), frame = 0;
  const tick = (now) => {
    let dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    while (dt > 0) {
      const step = Math.min(dt, 0.008);
      v += (-stiffness * (x - to) - damping * v) * step;
      x += v * step;
      dt -= step;
    }
    if (Math.abs(x - to) < 0.02 && Math.abs(v) < 0.05) { onStep(to); return; }
    onStep(x);
    frame = requestAnimationFrame(tick);
  };
  onStep(from);
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

const day = (iso) => (iso ? new Date(iso.length === 10 ? iso + "T00:00" : iso).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" }) : "");
const plain = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const age = (b) => {
  if (!b) return null;
  const d = new Date(b + "T00:00"), now = new Date();
  const before = now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate());
  return now.getFullYear() - d.getFullYear() - (before ? 1 : 0);
};
function validRut(input) {
  const clean = input.replace(/[.\-\s]/g, "").toUpperCase();
  if (!/^\d{7,8}[0-9K]$/.test(clean)) return false;
  let factor = 2, sum = 0;
  for (let i = clean.length - 2; i >= 0; i--) {
    sum += Number(clean[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const digit = 11 - (sum % 11);
  return clean.at(-1) === (digit === 11 ? "0" : digit === 10 ? "K" : String(digit));
}

const mainFields = [
  { name: "name", label: "Nombre", required: true },
  { name: "birthDate", label: "Fecha de nacimiento", type: "date" },
  { name: "gender", label: "Género", options: ["", "Mujer", "Hombre", "No binario", "Otro"] },
  { name: "phone", label: "Teléfono", type: "tel" },
  { name: "occupation", label: "Ocupación" },
  { name: "reason", label: "Motivo de consulta", long: true },
  { name: "history", label: "Antecedentes", long: true },
];
const moreFields = [
  { name: "rut", label: "RUT" },
  { name: "address", label: "Dirección" },
  { name: "insurance", label: "Previsión de salud" },
  { name: "emergencyContact", label: "Contacto de emergencia" },
  { name: "consentDate", label: "Consentimiento informado firmado el", type: "date" },
];
const entryFields = [
  { name: "date", label: "Fecha y hora", type: "datetime-local", required: true },
  { name: "pain", label: "Dolor de 0 a 10 (opcional)", type: "number", attrs: { min: 0, max: 10, step: 1 } },
  { name: "note", label: "Lo que quieras anotar", long: true },
  { name: "indication", label: "Indicación que le diste", long: true },
  { name: "status", label: "La cumplió", options: STATUSES },
  { name: "followUp", label: "Seguimiento", long: true },
];

function field(f, value = "") {
  const common = { name: f.name, id: "f-" + f.name, required: f.required, ...f.attrs };
  let control;
  if (f.options) control = h("select", common, f.options.map((o) => h("option", { value: o }, o || "Sin indicar")));
  else if (f.long) control = h("textarea", { ...common, rows: 3 });
  else control = h("input", { ...common, type: f.type || "text", autocomplete: "off", spellcheck: "false" });
  control.value = value;
  return h("div", { class: f.long ? "field wide" : "field" }, h("label", { for: "f-" + f.name }, f.label), control);
}

function form(fields, submit, onSubmit, onCancel) {
  const error = h("p", { class: "error", role: "alert" });
  return h("form", {
    novalidate: true,
    onsubmit: (e) => {
      e.preventDefault();
      error.textContent = "";
      const missing = [...e.target.querySelectorAll("[required]")].find((c) => !c.value.trim());
      const fail = (message, at) => {
        error.textContent = message;
        anim(error, [{ transform: "translateX(-8px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-3px)" }, { transform: "none" }], { duration: 280 });
        if (at) at.focus();
      };
      if (missing) return fail("Completa el campo " + missing.labels[0].textContent + ".", missing);
      try {
        onSubmit(Object.fromEntries(new FormData(e.target)));
      } catch (err) {
        fail(err.message);
      }
    },
  },
    h("div", { class: "fields" }, fields),
    error,
    h("div", { class: "actions" }, h("button", { type: "submit", class: "primary" }, submit),
      onCancel && h("button", { type: "button", onclick: onCancel }, "Cancelar")),
  );
}

function painChart(list) {
  const W = 420, H = 180;
  const x = (i) => (list.length === 1 ? 220 : 44 + (i * 352) / (list.length - 1));
  const y = (v) => 146 - v * 13;
  const pts = list.map((e, i) => ({ x: x(i), y: y(e.pain), v: e.pain, date: day(e.date) }));
  const chart = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "group", "aria-label": "Dolor por entrada, de 0 a 10" });
  for (const v of [0, 5, 10]) {
    chart.append(s("line", { x1: 30, x2: 410, y1: y(v), y2: y(v), class: "grid" }),
      s("text", { x: 27, y: y(v) + 4, "text-anchor": "end" }, String(v)));
  }
  const readout = h("p", { class: "readout", "aria-live": "polite" });
  const last = pts.at(-1);
  const series = s("g", { class: "series" });
  const cross = s("line", { class: "cross", x1: 0, x2: 0, y1: y(10), y2: y(0) });
  chart.append(s("defs", {}, s("linearGradient", { id: "fade", x1: 0, y1: 0, x2: 0, y2: 1 },
    s("stop", { offset: 0, "stop-opacity": 0.34 }), s("stop", { offset: 1, "stop-opacity": 0.03 }))), cross, series);
  const say = (p) => {
    cross.style.transform = `translateX(${p.x}px)`;
    const text = p.date + ": dolor " + p.v + " de 10";
    if (readout.textContent === text) return;
    if (readout.textContent) anim(readout, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 160 });
    readout.textContent = text;
  };
  say(last);
  const d = pts.map((p, i) => (i ? "L" : "M") + p.x + " " + p.y).join(" ");
  series.append(s("path", { class: "area", fill: "url(#fade)", d: d + ` L ${last.x} 146 L ${pts[0].x} 146 Z` }));
  series.append(s("g", { class: "bars" }, ...pts.map((p) => s("rect", { x: p.x - 17, y: p.y, width: 34, height: Math.max(146 - p.y, 2), class: "bar" }))));
  series.append(s("path", { class: "line", d, pathLength: 1 }));
  for (const p of pts) {
    const dot = s("g", { class: "point", tabindex: 0, role: "img", "aria-label": p.date + ": dolor " + p.v + " de 10" },
      s("circle", { class: "hit", cx: p.x, cy: p.y, r: 25 }),
      s("circle", { class: "dot", cx: p.x, cy: p.y, r: 5.5 }),
      s("text", { class: "value", x: p.x, y: p.y - 11, "text-anchor": "middle" }, String(p.v)));
    for (const type of ["pointerenter", "focus", "click"]) dot.addEventListener(type, () => say(p));
    dot.addEventListener("pointerleave", () => say(last));
    series.append(dot);
  }
  chart.append(s("text", { x: pts.length > 1 ? 30 : pts[0].x, y: 170, "text-anchor": pts.length > 1 ? "start" : "middle" }, pts[0].date));
  if (pts.length > 1) chart.append(s("text", { x: 410, y: 170, "text-anchor": "end" }, last.date));
  return { chart, readout, pts };
}

const dl = (value, fields) => h("dl", {},
  (value.extras || []).map((e) => h("div", {}, h("dt", {}, e.label), h("dd", {}, e.value))),
  fields.filter((f) => String(value[f.name] || "") !== "").map((f) =>
    h("div", { class: f.long ? "wide" : "" }, h("dt", {}, f.label), h("dd", {}, f.type === "date" ? day(value[f.name]) : String(value[f.name])))));

function start(skin) {
  let selected = "";
  let panel, nav, search, toast, notice;

  function lock() {
    selected = "";
    const art = h("div", { class: "art", "aria-hidden": "true" });
    let busy = false;
    const unlockForm = form(
      [field({ name: "passphrase", label: "Frase clave", type: "password", required: true })],
      "Abrir",
      async () => {
        if (busy) return;
        busy = true;
        input.blur();
        if (skin.unlockOut) await skin.unlockOut(screen, art);
        workspace();
      });
    const help = h("p", { class: "help", role: "status" });
    const screen = h("main", { class: "lock" }, art,
      h("div", { class: "lockbox" },
        h("h1", {}, "Mis registros"),
        h("p", {}, "Escribe tu frase clave para abrir tus registros."),
        unlockForm,
        h("button", { type: "button", class: "link", onclick: () => { help.textContent = "En la versión final aquí podrás recuperar el acceso."; } }, "Olvidé la frase"),
        help,
        h("p", { class: "demo" }, "Muestra con datos inventados: escribe cualquier cosa para entrar.")));
    root.replaceChildren(screen);
    if (desktopModeOnPhone()) screen.prepend(h("p", { class: "deskmode", role: "alert" }, "Tu navegador está pidiendo el sitio de escritorio. Desactívalo en el menú del navegador para verlo bien."));
    const input = screen.querySelector("input");
    if (skin.lock) skin.lock(art, input, screen);
    if (matchMedia("(pointer: fine)").matches) input.focus();
  }

  function say(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(say.timer);
    say.timer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  const byName = () => [...profiles].sort((a, b) => a.name.localeCompare(b.name, "es"));
  const entriesOf = (id) => entries.filter((e) => e.profileId === id).sort((a, b) => a.date.localeCompare(b.date));

  function drawList() {
    const before = nav.querySelector('[aria-current="true"]');
    const from = before && before.getBoundingClientRect();
    const q = plain(search.value);
    const found = byName().filter((p) => plain(p.name + " " + p.rut).includes(q));
    nav.replaceChildren(
      ...found.map((p) => {
        const open_ = entriesOf(p.id).filter((e) => e.status === "Pendiente").length;
        return h("li", {}, h("button", { type: "button", "data-id": p.id, "aria-current": p.id === selected ? "true" : "false", onclick: () => open(p.id, true) },
          h("span", { class: "pname" }, p.name), h("small", {}, p.rut),
          open_ ? h("small", { class: "count" }, open_ + " por revisar") : false));
      }),
      ...(found.length ? [] : [h("li", { class: "empty" }, q ? "No hay coincidencias." : "Todavía no hay perfiles.")]));
    if (skin.list) skin.list(nav, from);
  }

  function show(view, animate) {
    panel.replaceChildren(view);
    panel.scrollTop = 0;
    const app = panel.parentElement;
    const kind = view.classList.contains("home") ? "home" : "detail";
    const changed = app.dataset.view !== kind;
    app.dataset.view = kind;
    if (phone.matches && (animate || changed)) scrollTo(0, 0);
    const title = view.querySelector("h2");
    if (title && animate) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
      if (phone.matches) anim(view, [{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "none" }], { duration: 240 });
    }
  }

  function open(id, animate) {
    const source = nav.querySelector(`[data-id="${id}"] .pname`);
    const from = source && source.getBoundingClientRect();
    selected = id;
    drawList();
    const p = profiles.find((x) => x.id === id);
    if (!p) return home();
    const list = entriesOf(id);
    const withPain = list.filter((e) => e.pain !== null);
    const pending = list.filter((e) => e.indication && e.status === "Pendiente");
    const plot = withPain.length ? painChart(withPain) : null;
    const years = age(p.birthDate);
    const card = (e) => {
      const li = h("li", { class: "card", "data-key": entries.indexOf(e) },
        h("p", {}, e.indication),
        h("small", {}, "Indicada el " + day(e.date)),
        h("div", { class: "actions" }, STATUSES.slice(2).map((status, i) =>
          h("button", { type: "button", class: "mark mark-" + i, onclick: () => mark(li, e, status) }, glyph(status), status))));
      return li;
    };
    const view = h("div", { class: "ficha" },
      h("header", { class: "title" },
        h("div", { class: "who" }, h("h2", {}, p.name),
          h("p", { class: "meta" }, [years === null ? "" : years + " años", p.gender, p.occupation].filter(Boolean).join(", "))),
        h("button", { type: "button", class: "primary", onclick: () => editEntry(id) }, "Agregar entrada")),
      p.consentDate ? false : h("p", { class: "warn" }, "Falta registrar el consentimiento informado."),
      h("section", { class: "pending" }, h("h3", {}, "Por revisar"),
        pending.length ? h("ul", {}, pending.map(card)) : h("p", { class: "empty" }, "No hay indicaciones por revisar.")),
      h("figure", { class: "chartbox" }, h("figcaption", {}, "Evolución del dolor"),
        plot ? [plot.chart, plot.readout] : h("p", { class: "empty" }, "Todavía no hay registros de dolor.")),
      h("section", { class: "entries" }, h("h3", {}, "Entradas"),
        list.length ? false : h("p", { class: "empty" }, "Todavía no hay entradas."),
        [...list].reverse().map((e) => h("article", { "data-key": entries.indexOf(e) },
          h("p", { class: "when" }, h("strong", {}, day(e.date)), e.pain === null ? false : h("span", {}, "Dolor " + e.pain + " de 10")),
          paintState(dl(e, entryFields.filter((f) => f.name !== "date" && f.name !== "pain"))),
          h("button", { type: "button", class: "link", onclick: () => editEntry(id, e) }, "Editar entrada")))),
      h("section", { class: "data" }, h("h3", {}, "Datos del perfil"), dl(p, [...mainFields, ...moreFields]),
        h("div", { class: "actions" },
          h("button", { type: "button", onclick: () => editProfile(p) }, "Editar perfil"),
          h("button", { type: "button", onclick: () => say("En la demostración no se crea ningún archivo.") }, "Exportar copia para la persona"))));
    show(view, animate);
    if (skin.ficha) skin.ficha(view, { plot, profile: p, from, pending: pending.length }, animate);
  }

  async function mark(li, e, status) {
    li.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    e.status = status;
    if (skin.mark) await skin.mark(li, status);
    if (selected !== e.profileId || !panel.querySelector(".ficha")) return drawList();
    const scroll = panel.scrollTop, page = scrollY;
    const parts = () => panel.querySelectorAll(".card, .chartbox, .entries, .data");
    const name = (n) => (n.classList.contains("card") ? n.dataset.key : n.classList[0]);
    li.removeAttribute("data-key");
    const slide = remember(parts(), name);
    open(e.profileId, false);
    panel.scrollTop = scroll;
    scrollTo(0, page);
    slide(parts(), { duration: 280 });
    const changed = panel.querySelector(`article[data-key="${entries.indexOf(e)}"]`);
    if (changed && !reduced.matches) changed.animate([{ boxShadow: "0 0 0 3px var(--accent)" }, { boxShadow: "0 0 0 3px transparent" }], { duration: 1400, easing: "ease-out" });
    const next = panel.querySelector(".mark:not(:disabled)") || panel.querySelector(".title .primary");
    next.focus({ preventScroll: true });
    say("Marcada como " + status + ".");
  }

  function editProfile(item) {
    const known = [...new Set([...KINE, ...profiles.flatMap((p) => p.extras.map((e) => e.label))])];
    const extras = h("div", { class: "extras" });
    const addExtra = (label = "", value = "") => {
      const row = h("div", { class: "extra" },
        h("input", { class: "extra-label", value: label, title: label, list: "known", placeholder: "Nombre del dato", "aria-label": "Nombre del dato" }),
        Object.assign(h("textarea", { class: "extra-value", rows: 1, placeholder: "Respuesta", "aria-label": label || "Respuesta" }), { value }),
        h("button", { type: "button", class: "link", onclick: async () => { await anim(row, [{ opacity: 1 }, { opacity: 0, transform: "translateX(24px)" }], { duration: 180 }); const slide = remember(extras.children, (n) => n); row.remove(); slide(extras.children, { duration: 200 }); tally(); } }, "Quitar"));
      extras.append(row);
      return row;
    };
    const counter = h("p", { class: "tally", "aria-live": "polite" });
    const tally = () => { const n = extras.children.length; counter.textContent = n ? n + (n === 1 ? " dato propio" : " datos propios") : ""; };
    if (item) item.extras.forEach((e) => addExtra(e.label, e.value));
    tally();
    const added = (rows) => { tally(); if (skin.rows) skin.rows(rows); else stagger(rows, [{ opacity: 0, transform: "translateY(10px)" }, {}]); };
    const template = () => {
      const present = new Set([...extras.querySelectorAll(".extra-label")].map((i) => i.value));
      const rows = KINE.filter((q) => !present.has(q)).map((q) => addExtra(q));
      if (rows.length) added(rows);
      else say("La entrevista ya está en el formulario.");
    };
    const render = (f) => field(f, item ? item[f.name] : "");
    const view = h("div", { class: "editor" },
      h("h2", {}, item ? "Editar perfil" : "Perfil nuevo"),
      form([
        ...mainFields.map(render),
        h("details", { class: "wide" }, h("summary", {}, "Más datos"), h("div", { class: "fields" }, moreFields.map(render))),
        h("div", { class: "wide own" }, h("h3", {}, "Tus propios datos"),
          h("div", { class: "actions templates" },
            h("button", { type: "button", class: "template", onclick: template }, "Usar entrevista de kinesiología"),
            h("button", { type: "button", onclick: () => added([addExtra()]) }, "Agregar un dato")),
          counter, extras, h("datalist", { id: "known" }, known.map((k) => h("option", { value: k })))),
      ], "Guardar perfil", (v) => {
        if (v.rut && !validRut(v.rut)) throw new Error("El dígito verificador del RUT no coincide.");
        const rows = [...extras.children].map((r) => ({ label: r.children[0].value.trim(), value: r.children[1].value.trim() }));
        const target = item || { id: String(profiles.length + 1) };
        for (const f of [...mainFields, ...moreFields]) target[f.name] = v[f.name] || "";
        target.extras = rows.filter((r) => r.label && r.value);
        if (!item) profiles.push(target);
        search.value = "";
        open(target.id, true);
        say("Perfil guardado.");
      }, () => (item ? open(item.id, true) : home())));
    selected = item ? item.id : "";
    drawList();
    show(view, true);
    if (skin.editor) skin.editor(view);
  }

  function editEntry(profileId, item) {
    const now = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    const view = h("div", { class: "editor" },
      h("h2", {}, item ? "Editar entrada" : "Entrada nueva"),
      form(entryFields.map((f) => field(f, item ? String(item[f.name] ?? "") : f.name === "date" ? now : "")), "Guardar entrada", (v) => {
        if (!v.note.trim() && !v.indication.trim()) throw new Error("Escribe una nota o una indicación.");
        const pain = v.pain === "" ? null : Number(v.pain);
        if (pain !== null && !(pain >= 0 && pain <= 10)) throw new Error("El dolor va de 0 a 10.");
        const value = { ...v, profileId, pain, status: v.status || (v.indication.trim() ? "Pendiente" : "") };
        if (item) Object.assign(item, value);
        else entries.push(value);
        open(profileId, true);
        say("Entrada guardada.");
      }, () => open(profileId, true)));
    show(view, true);
    if (skin.editor) skin.editor(view);
  }

  function home() {
    selected = "";
    drawList();
    const n = entries.filter((e) => e.status === "Pendiente").length;
    show(h("div", { class: "home" },
      h("p", { class: "lead" }, "Elige un perfil de la lista o crea uno nuevo."),
      h("p", { class: "sub" }, n ? "Tienes " + n + " indicaciones por revisar." : "No hay indicaciones por revisar.")), false);
    if (skin.home) skin.home(panel.firstElementChild, { open, home });
  }

  function workspace() {
    nav = h("ul", { class: "profiles" });
    panel = h("section", { class: "panel", "aria-label": "Ficha" });
    toast = h("p", { class: "toast", role: "status" });
    notice = h("p", { class: "notice" }, "Todavía no has hecho un respaldo.");
    search = h("input", { type: "search", placeholder: "Buscar por nombre o RUT", "aria-label": "Buscar perfil", oninput: () => {
      const slide = remember(nav.querySelectorAll("li > button"), (b) => b.dataset.id);
      drawList();
      slide(nav.querySelectorAll("li > button"), { duration: 200 });
    } });
    const app = h("div", { class: "app" },
      h("aside", { class: "side" },
        h("h1", {}, "Mis registros"),
        h("button", { type: "button", class: "primary new", onclick: () => editProfile() }, "Perfil nuevo"),
        search, nav, notice,
        h("div", { class: "actions tools" },
          h("button", { type: "button", onclick: () => { notice.textContent = "Respaldo simulado: no se creó ningún archivo."; say("Respaldo simulado."); } }, "Respaldar"),
          h("button", { type: "button", onclick: lock }, "Bloquear"))),
      h("button", { type: "button", class: "back", onclick: () => {
        app.dataset.view = "list";
        scrollTo(0, 0);
        anim(app.querySelector(".side"), [{ opacity: 0, transform: "translateX(-24px)" }, { opacity: 1, transform: "none" }], { duration: 220 });
        const target = nav.querySelector('[aria-current="true"]') || search;
        target.focus({ preventScroll: true });
      } }, "Volver a la lista"),
      panel, toast);
    root.replaceChildren(app);
    home();
    if (skin.enter) skin.enter(app, { open, home });
  }

  lock();
}

/* Banda: elástico de rehabilitación, todo responde con resorte. */
const skin = {
  home(view) {
    stagger(view.children, [{ opacity: 0, transform: "scale(0.94) translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 460, easing: "cubic-bezier(0.34, 1.35, 0.64, 1)" }, 70);
  },
  lock(art, input, screen) {
    const band = s("path", { class: "band", d: "" });
    const svg = s("svg", { viewBox: "0 0 600 200" },
      band, s("circle", { class: "peg", cx: 40, cy: 100, r: 18 }), s("circle", { class: "peg", cx: 560, cy: 100, r: 18 }));
    art.append(svg);
    let y = 100, mid = 300, stop = () => {}, dir = 1;
    const draw = () => band.setAttribute("d", `M 40 100 Q ${mid} ${y * 2 - 100} 560 100`);
    const release = (from, velocity = 0) => {
      stop();
      stop = spring(from, 100, (v) => { y = v; draw(); }, { stiffness: 420, damping: 6, velocity });
    };
    release(30);
    input.addEventListener("input", () => {
      dir = -dir;
      mid = 120 + Math.min(input.value.length, 14) * 26;
      release(100 + dir * (18 + Math.min(input.value.length, 14) * 3));
    });
    let dragging = false;
    const move = (e) => {
      const box = svg.getBoundingClientRect();
      mid = Math.max(80, Math.min(520, ((e.clientX - box.left) / box.width) * 600));
      y = Math.max(10, Math.min(190, ((e.clientY - box.top) / box.height) * 200));
      draw();
    };
    svg.addEventListener("pointerdown", (e) => { dragging = true; stop(); svg.setPointerCapture(e.pointerId); move(e); });
    svg.addEventListener("pointermove", (e) => dragging && move(e));
    for (const type of ["pointerup", "pointercancel"]) svg.addEventListener(type, () => { if (dragging) { dragging = false; release(y); } });
    this.pull = () => { mid = 300; release(196); };
  },
  async unlockOut(screen) {
    this.pull();
    const curtain = h("div", { class: "curtain" });
    document.body.append(curtain);
    await anim(curtain, [{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 440, delay: 180, fill: "both", easing: "cubic-bezier(0.77, 0, 0.175, 1)" });
    screen.hidden = true;
    anim(curtain, [{ transform: "none" }, { transform: "translateY(-100%)" }], { duration: 420, delay: 60, fill: "forwards", easing: "cubic-bezier(0.77, 0, 0.175, 1)" }).then(() => curtain.remove());
    if (reduced.matches) curtain.remove();
  },
  enter(app) {
    stagger(app.querySelectorAll(".profiles li"), [{ opacity: 0, transform: "translateY(40px) scale(0.9)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: 250, easing: "cubic-bezier(0.34, 1.35, 0.64, 1)" }, 55);
  },
  list(nav, from) {
    const now = nav.querySelector('[aria-current="true"]');
    if (!now) return;
    const to = now.getBoundingClientRect();
    const blob = h("span", { class: "blob", "aria-hidden": "true" });
    now.prepend(blob);
    if (from && from.width) {
      anim(blob, [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scaleX(${from.width / to.width})` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(0.34, 1.4, 0.64, 1)" });
    }
  },
  ficha(view, { plot }, animate) {
    if (!animate) return;
    anim(view.querySelector("h2"), [{ fontWeight: 200, letterSpacing: "0.02em" }, { fontWeight: 800, letterSpacing: "-0.02em" }], { duration: 600 });
    stagger(view.querySelectorAll(".card"), [{ opacity: 0, transform: "scale(0.86) translateY(26px)" }, { opacity: 1, transform: "none" }], { duration: 520, easing: "cubic-bezier(0.34, 1.35, 0.64, 1)" }, 80);
    if (!plot || reduced.matches) return;
    const line = plot.chart.querySelector(".line");
    const dots = [...plot.chart.querySelectorAll(".point")];
    spring(0, 1, (t) => {
      const ys = plot.pts.map((p) => 146 - (146 - p.y) * t);
      line.setAttribute("d", plot.pts.map((p, i) => (i ? "L" : "M") + p.x + " " + ys[i]).join(" "));
      dots.forEach((d, i) => d.setAttribute("transform", `translate(0 ${ys[i] - plot.pts[i].y})`));
    }, { stiffness: 190, damping: 9 });
  },
  rows(rows) {
    stagger(rows, [{ opacity: 0, transform: "scale(0.9) translateX(-30px)" }, { opacity: 1, transform: "none" }], { duration: 440, easing: "cubic-bezier(0.34, 1.35, 0.64, 1)" }, 35);
  },
  editor(view) {
    anim(view, [{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }]);
  },
  async mark(card, status) {
    const flood = h("div", { class: "flood s" + STATUSES.indexOf(status) }, h("strong", {}, status));
    card.append(flood);
    await anim(flood, [{ clipPath: "circle(0% at 15% 100%)" }, { clipPath: "circle(150% at 15% 100%)" }], { duration: 340 });
    const out = {
      Cumplida: [{}, { transform: "scale(1.04, 0.9)", offset: 0.3 }, { opacity: 0, transform: "translate(60px, -90px) rotate(8deg) scale(0.9)" }],
      "A medias": [{}, { transform: "rotate(3deg)" }, { transform: "rotate(-3deg)" }, { opacity: 0, transform: "scale(0.9)" }],
      "No la hizo": [{}, { transform: "rotate(-2deg) translateY(6px)", offset: 0.4 }, { opacity: 0, transform: "rotate(-7deg) translateY(80px)" }],
    }[status];
    await anim(card, out, { duration: 520, delay: 180, fill: "forwards" });
  },
};
start(skin);
