const $ = id => document.getElementById(id);
const CLAVE = "mi-carrera-" + FECHA;
const base = () => Object.fromEntries(PLAN.map(m => [m.id, m.estado]));
let e = base(), historial = [], sel = null, filtro = "todas", texto = "", r;
try { Object.assign(e, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch {}

const TXT = { a: "Final aprobado", rk: "Podés rendir el final", rn: "Regular, final bloqueado", pk: "Podés cursarla", pn: "Todavía no podés cursarla" };
const tipo = m => e[m.id] === "A" ? "a" : e[m.id] === "R" ? (r.faltaFinal(m).length ? "rn" : "rk") : (r.faltaCursar(m).length ? "pn" : "pk");
const FILTROS = [
  ["todas", "Todas", () => true], ["rk", "Puedo rendir", t => t === "rk"], ["r", "Regulares", t => t[0] === "r"],
  ["p", "Falta cursar", t => t[0] === "p"], ["a", "Aprobadas", t => t === "a"],
];
const lista = ms => ms.map(m => m.nombre).join(ms.some(m => m.nombre.includes(",")) ? "; " : ", ");
const habilita = m => PLAN.filter(x => x.cursar.includes(m.id) || x.aprobar.includes(m.id));
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// El mapa se crea una sola vez; después solo cambian las clases, así los colores se animan.
$("mapa").innerHTML = [1, 2, 3, 4].map(y => `<div class="anio"><h3>${y}.º año</h3>${PLAN.filter(m => m.anio === y).map(m => `<button type="button" class="m" data-ver="${m.id}">${m.nombre}<small></small></button>`).join("")}<p class="nada" hidden>Sin materias con este filtro</p></div>`).join("") + `<svg aria-hidden="true"></svg>`;
const nodo = Object.fromEntries([...document.querySelectorAll(".m")].map(b => [b.dataset.ver, b]));
$("tira").innerHTML = PLAN.map(() => "<i></i>").join("");

function pintar() {
  r = calcular(e);
  const nA = r.aprobadas.length, nR = r.regulares.length, nP = r.pendientes.length;
  $("cuentas").innerHTML = [["#7f9fd4", nA, "con final aprobado"], ["#efb52f", nR, "regulares, falta el final"], ["#e0647f", nP, "por cursar"]].map(([c, n, t]) => `<div><i style="background:${c}"></i><b>${n}</b>${t}</div>`).join("");
  $("tira").setAttribute("aria-label", `${nA} aprobadas, ${nR} regulares y ${nP} por cursar, de ${PLAN.length}`);
  [...$("tira").children].forEach((i, k) => (i.className = tipo(PLAN[k]) + (PLAN[k].id === sel ? " sel" : "")));

  const tarjeta = (m, clase, detalle, boton, nuevo) => `<div class="ac ${clase}" style="view-transition-name:ac${m.id}"><div><h3><button type="button" class="nom" data-ver="${m.id}">${m.nombre}</button></h3><p>${detalle}</p></div><button type="button" class="ok" data-id="${m.id}" data-a="${nuevo}" aria-label="${boton}: ${m.nombre}">${boton}</button></div>`;
  $("rendir").innerHTML = r.rendir.map(m => { const d = r.destraba(m); return tarjeta(m, "rk", d.length ? "Habilita rendir " + lista(d) : "No habilita otro final por sí sola", "La aprobé", "A"); }).join("") || `<p class="vacio">${nR ? "No hay finales habilitados por ahora." : "No te quedan finales de materias regulares."}</p>`;
  $("cursar").innerHTML = r.cursar.map(m => tarjeta(m, "pk", m.periodo.replace("cuatr.", "cuatrimestre"), "La regularicé", "R")).join("") || `<p class="vacio">${nP ? "Ninguna por ahora." : "Ya cursaste todas las materias."}</p>`;

  $("filtros").innerHTML = FILTROS.map(([k, t, f]) => `<button type="button" data-f="${k}" aria-pressed="${k === filtro}">${t}<span>${PLAN.filter(m => f(tipo(m))).length}</span></button>`).join("");
  mapa(); ficha();

  $("caminoSub").textContent = r.tandas.length ? `Tus finales pendientes entran en un mínimo de ${r.tandas.length} ${r.tandas.length === 1 ? "tanda" : "tandas"}. Cada una se habilita al aprobar sus correlativas de las anteriores.` : "No quedan finales de materias regulares por rendir.";
  $("camino").innerHTML = r.tandas.map((t, i) => `<li><h3>${i ? "Tanda " + (i + 1) : "Tanda 1, ahora"}</h3>${t.map(m => `<button type="button" data-ver="${m.id}">${m.nombre}</button>`).join("")}</li>`).join("");

  const cambios = PLAN.filter(m => e[m.id] !== m.estado).length;
  $("simul").hidden = !cambios;
  $("simulTxt").textContent = cambios === 1 ? "1 cambio tuyo" : cambios + " cambios tuyos";
  $("deshacer").hidden = !historial.length;
}

function mapa() {
  const f = FILTROS.find(x => x[0] === filtro)[2], m0 = sel && POR_ID[sel];
  const cerca = m0 && new Set([sel, ...m0.cursar, ...m0.aprobar, ...habilita(m0).map(x => x.id)]);
  PLAN.forEach(m => {
    const b = nodo[m.id], t = tipo(m);
    const visible = f(t) && (!texto || norm(m.nombre).includes(texto));
    b.className = "m " + t + (m.id === sel ? " sel" : "") + (cerca && !cerca.has(m.id) ? " lejos" : "") + (visible ? "" : " fuera") + (b.classList.contains("nuevo") ? " nuevo" : "");
    b.querySelector("small").textContent = TXT[t];
    b.setAttribute("aria-pressed", m.id === sel);
  });
  document.querySelectorAll(".anio").forEach(a => (a.lastElementChild.hidden = !!a.querySelector(".m:not(.fuera)")));
  lineas();
}

function lineas() {
  const svg = $("mapa").querySelector("svg");
  if (!sel || innerWidth <= 760 || nodo[sel].classList.contains("fuera")) return void (svg.innerHTML = "");
  const o = $("mapa").getBoundingClientRect(), m0 = POR_ID[sel];
  const une = (de, a, c) => {
    if (nodo[de].classList.contains("fuera") || nodo[a].classList.contains("fuera")) return "";
    const p = nodo[de].getBoundingClientRect(), q = nodo[a].getBoundingClientRect(), y1 = p.top + p.height / 2 - o.top, y2 = q.top + q.height / 2 - o.top;
    const x1 = p.right - o.left, mismo = Math.abs(p.left - q.left) < 5, x2 = (mismo ? q.right : q.left) - o.left;
    const g = mismo ? 20 : Math.max(16, (x2 - x1) / 2);
    return `<path pathLength="1" class="${c}" d="M${x1},${y1} C${x1 + g},${y1} ${mismo ? x2 + g : x2 - g},${y2} ${x2},${y2}"/>`;
  };
  svg.innerHTML = [...new Set([...m0.cursar, ...m0.aprobar])].map(c => une(c, sel, "nec")).join("") + habilita(m0).map(x => une(sel, x.id, "hab")).join("");
}

function ficha() {
  const c = $("ficha"), m = sel && POR_ID[sel];
  c.classList.toggle("abierta", !!m);
  if (!m) return void (c.innerHTML = `<h3>Elegí una materia</h3><p class="sub">Acá vas a ver sus correlativas, qué habilita y vas a poder cambiar su estado.</p>`);
  const t = tipo(m), nota = m.periodo === "No figura" ? "Período no indicado en Guaraní" : m.periodo.replace("cuatr.", "cuatrimestre");
  const req = (ids, ok) => `<ul>${ids.map(i => `<li><button type="button" data-ver="${i}"><b aria-hidden="true">${ok(i) ? "✓" : "✕"}</b><span>${POR_ID[i].nombre}${ok(i) ? "" : " (falta)"}</span></button></li>`).join("")}</ul>`;
  const hab = habilita(m);
  let cuerpo = "";
  if (!m.cursar.length) cuerpo = `<h4>Correlativas</h4><p class="nada">No necesita ninguna.</p>`;
  else {
    if (e[m.id] === "P") cuerpo += `<h4>Para cursarla, tener regularizada</h4>` + req(m.cursar, i => e[i] !== "P");
    cuerpo += `<h4>Para rendir el final, tener aprobada</h4>` + req(m.aprobar, i => e[i] === "A");
  }
  c.innerHTML = `<button type="button" class="cerrar" data-cerrar>Cerrar</button><span class="chip ${t}">${TXT[t]}</span><h3>${m.nombre}</h3><p class="nada">Código ${cod(m.id)}. ${m.anio}.º año. ${nota}</p>${cuerpo}
  <h4>Es correlativa de</h4>${hab.length ? `<ul>${hab.map(x => `<li><button type="button" data-ver="${x.id}"><span>${x.nombre}</span></button></li>`).join("")}</ul>` : `<p class="nada">Ninguna.</p>`}
  <h4>Estado</h4><div class="est" role="group" aria-label="Estado de la materia">${[["P", "Sin cursar"], ["R", "Regular"], ["A", "Aprobada"]].map(([v, x]) => `<button type="button" data-id="${m.id}" data-a="${v}" aria-pressed="${e[m.id] === v}">${x}</button>`).join("")}</div>`;
}

const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch {} };
const animado = f => document.startViewTransition && !matchMedia("(prefers-reduced-motion:reduce)").matches ? document.startViewTransition(f) : f();
let reloj;
function avisar(t) { const a = $("aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove("ver"), 4500); }

function cambiar(id, v) {
  if (e[id] === v) return;
  const antes = new Set([...r.rendir, ...r.cursar].map(m => m.id));
  historial.push({ ...e }); e = { ...e, [id]: v }; guardar();
  const s = calcular(e), nuevas = [...s.rendir, ...s.cursar].filter(m => !antes.has(m.id) && m.id !== +id);
  animado(pintar);
  avisar(nuevas.length ? "Se habilitó: " + lista(nuevas) : `${POR_ID[id].nombre}: ${{ A: "final aprobado", R: "regular", P: "sin cursar" }[v]}`);
  nuevas.forEach(m => { nodo[m.id].classList.add("nuevo"); setTimeout(() => nodo[m.id].classList.remove("nuevo"), 900); });
}
function ver(id, desdeMapa) {
  sel = desdeMapa && sel === id ? null : id;
  if (sel && !desdeMapa) { filtro = "todas"; texto = ""; $("buscar").value = ""; }
  pintar();
  if (sel && !desdeMapa) nodo[id].scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
}

document.addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return;
  if (b.dataset.a) cambiar(b.dataset.id, b.dataset.a);
  else if (b.dataset.ver) ver(+b.dataset.ver, b.classList.contains("m"));
  else if (b.dataset.f) { filtro = b.dataset.f; sel = null; pintar(); $("filtros").querySelector(`[data-f="${filtro}"]`).focus(); }
  else if ("cerrar" in b.dataset) { const n = nodo[sel]; sel = null; pintar(); n.focus({ preventScroll: true }); }
});
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && sel) { sel = null; pintar(); } });
$("buscar").addEventListener("input", ev => { texto = norm(ev.target.value.trim()); mapa(); });
$("deshacer").addEventListener("click", () => { e = historial.pop(); guardar(); animado(pintar); });
$("reset").addEventListener("click", () => { e = base(); historial = []; try { localStorage.removeItem(CLAVE); } catch {} animado(pintar); });
new ResizeObserver(lineas).observe($("mapa"));
$("fecha").textContent = FECHA;
pintar();
