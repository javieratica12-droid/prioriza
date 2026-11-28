// ---------- Datos básicos ----------
const PESO = { alta: 3, media: 2, baja: 1 };
const ETIQUETA = { alta: "Prioridad alta", media: "Prioridad media", baja: "Prioridad baja" };
const CONSEJOS = {
  memorizar: "Repasa con preguntas en vez de releer: tapa los apuntes e intenta explicarlo de memoria. Vuelve a ello a los 1, 3 y 7 días.",
  problemas: "Resuelve ejercicios sin mirar la solución y corrígelos después. Apunta tus errores y repítelos al día siguiente.",
  idiomas: "Practica un poco cada día: lee textos cortos, escribe redacciones con tiempo limitado y corrígelas con la rúbrica. Apunta el vocabulario nuevo dentro de frases.",
  redactar: "Haz esquemas y practica respuestas completas con tiempo limitado. Compáralas con los criterios de corrección.",
};

const $ = (selector) => document.querySelector(selector);
let planActual = []; // [{ titulo, items: [{texto, prio}] }]

// ---------- Filas de temas ----------
function añadirFila(nombre = "", prio = "media") {
  const fila = document.createElement("div");
  fila.className = "fila";

  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Nombre del tema";
  input.value = nombre;
  input.setAttribute("aria-label", "Nombre del tema");

  const select = document.createElement("select");
  select.setAttribute("aria-label", "Prioridad");
  for (const clave of ["alta", "media", "baja"]) {
    const opcion = document.createElement("option");
    opcion.value = clave;
    opcion.textContent = clave[0].toUpperCase() + clave.slice(1);
    select.appendChild(opcion);
  }
  select.value = prio;

  const borrar = document.createElement("button");
  borrar.type = "button";
  borrar.className = "secundario";
  borrar.textContent = "✕";
  borrar.setAttribute("aria-label", "Quitar tema");
  borrar.addEventListener("click", () => fila.remove());

  fila.append(input, select, borrar);
  $("#temas").appendChild(fila);
}

function leerTemas() {
  const temas = [];
  document.querySelectorAll("#temas .fila").forEach((fila) => {
    const nombre = fila.querySelector("input").value.trim();
    const prio = fila.querySelector("select").value;
    if (nombre) temas.push({ nombre, prio });
  });
  return temas;
}

// ---------- Reparto de días ----------
// Devuelve un array con un elemento por día; cada día es una lista de temas.
function repartir(temas, dias) {
  const orden = [...temas].sort((a, b) => PESO[b.prio] - PESO[a.prio]);
  const plan = Array.from({ length: dias }, () => []);

  // Más temas que días: se agrupan varios temas por día (los importantes, primero).
  if (orden.length >= dias) {
    orden.forEach((tema, i) => {
      plan[Math.floor((i * dias) / orden.length)].push({ ...tema, parte: 1, total: 1 });
    });
    return plan;
  }

  // Más días que temas: cada tema recibe días según su peso.
  const suma = orden.reduce((s, t) => s + PESO[t.prio], 0);
  const cuotas = orden.map((tema) => {
    const exacto = (dias * PESO[tema.prio]) / suma;
    return { tema, n: Math.max(1, Math.floor(exacto)), resto: exacto % 1 };
  });

  let usados = cuotas.reduce((s, c) => s + c.n, 0);
  const porResto = [...cuotas].sort((a, b) => b.resto - a.resto);
  for (let i = 0; usados < dias; i++, usados++) porResto[i % porResto.length].n++;
  while (usados > dias) {
    const mayor = cuotas.filter((c) => c.n > 1).sort((a, b) => b.n - a.n)[0];
    mayor.n--;
    usados--;
  }

  let dia = 0;
  for (const { tema, n } of cuotas) {
    for (let parte = 1; parte <= n; parte++) {
      plan[dia++].push({ ...tema, parte, total: n });
    }
  }
  return plan;
}

// ---------- Fechas ----------
function fechaLocal(texto) {
  const [a, m, d] = texto.split("-").map(Number);
  return new Date(a, m - 1, d); // se crea en hora local para evitar desfases
}

function formatear(fecha) {
  const texto = fecha.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
  return texto[0].toUpperCase() + texto.slice(1);
}

// ---------- Generar y mostrar ----------
function mostrarError(mensaje) {
  const caja = $("#error");
  caja.textContent = mensaje;
  caja.hidden = !mensaje;
}

function generar() {
  mostrarError("");
  const temas = leerTemas();
  const textoFecha = $("#fecha").value;

  if (temas.length === 0) return mostrarError("Añade al menos un tema.");
  if (!textoFecha) return mostrarError("Elige la fecha del examen.");

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const examen = fechaLocal(textoFecha);
  const diasTotales = Math.round((examen - hoy) / 86400000); // días hasta el examen, sin contarlo

  if (diasTotales < 1) return mostrarError("La fecha del examen debe ser posterior a hoy.");
  if (diasTotales > 60) return mostrarError("Para fechas a más de 60 días, crea el plan cuando falte menos tiempo.");

  const diasEstudio = diasTotales - 1; // el último día se reserva para el repaso general
  const reparto = diasEstudio >= 1 ? repartir(temas, diasEstudio) : [];

  planActual = reparto.map((temasDia, i) => {
    const fecha = new Date(hoy);
    fecha.setDate(hoy.getDate() + i);
    return {
      titulo: `Día ${i + 1}: ${formatear(fecha)}`,
      items: temasDia.map((t) => ({
        texto: t.total > 1 ? `${t.nombre} (parte ${t.parte} de ${t.total})` : t.nombre,
        prio: t.prio,
      })),
    };
  });

  const fechaFinal = new Date(hoy);
  fechaFinal.setDate(hoy.getDate() + diasEstudio);
  const repasoGeneral = [...temas]
    .sort((a, b) => PESO[b.prio] - PESO[a.prio])
    .map((t) => ({ texto: t.nombre, prio: t.prio }));
  planActual.push({
    titulo: `Repaso general: ${formatear(fechaFinal)}`,
    items: repasoGeneral,
    final: true,
  });

  pintar();
}

function pintar() {
  const asignatura = $("#asignatura").value.trim();
  $("#titulo-plan").textContent = asignatura ? `Tu plan de ${asignatura}` : "Tu plan";
  $("#consejo").textContent = CONSEJOS[$("#tipo").value];

  const contenedor = $("#dias");
  contenedor.replaceChildren();

  for (const dia of planActual) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "dia" + (dia.final ? " final" : "");

    const titulo = document.createElement("h3");
    titulo.textContent = dia.titulo;

    const lista = document.createElement("ul");
    for (const item of dia.items) {
      const li = document.createElement("li");
      const marca = document.createElement("span");
      marca.className = `prio ${item.prio}`;
      marca.textContent = ETIQUETA[item.prio];
      const texto = document.createElement("span");
      texto.textContent = item.texto;
      li.append(marca, texto);
      lista.appendChild(li);
    }

    tarjeta.append(titulo, lista);
    contenedor.appendChild(tarjeta);
  }

  $("#resultado").hidden = false;
  $("#resultado").scrollIntoView({ behavior: "smooth" });
}

// ---------- Copiar e imprimir ----------
function planComoTexto() {
  const cabecera = $("#titulo-plan").textContent;
  const cuerpo = planActual
    .map((d) => `${d.titulo}\n` + d.items.map((i) => `- ${i.texto} (${ETIQUETA[i.prio].toLowerCase()})`).join("\n"))
    .join("\n\n");
  return `${cabecera}\n\n${cuerpo}`;
}

async function copiar() {
  const boton = $("#copiar");
  try {
    await navigator.clipboard.writeText(planComoTexto());
    boton.textContent = "Copiado";
  } catch {
    boton.textContent = "No se pudo copiar";
  }
  setTimeout(() => (boton.textContent = "Copiar"), 2000);
}

// ---------- Inicio ----------
const nivelUrl = new URLSearchParams(location.search).get("nivel");
if (["eso", "bachillerato", "universidad"].includes(nivelUrl)) $("#nivel").value = nivelUrl;

// Fecha mínima: mañana
const mañana = new Date();
mañana.setDate(mañana.getDate() + 1);
$("#fecha").min = `${mañana.getFullYear()}-${String(mañana.getMonth() + 1).padStart(2, "0")}-${String(mañana.getDate()).padStart(2, "0")}`;

// Datos que pueden llegar desde la guía de una asignatura (por la URL)
const params = new URLSearchParams(location.search);
if (params.get("asignatura")) $("#asignatura").value = params.get("asignatura");
if (["memorizar", "problemas", "redactar", "idiomas"].includes(params.get("tipo"))) $("#tipo").value = params.get("tipo");

const temasUrl = params.getAll("tema"); // cada uno con formato "prioridad|nombre"
if (temasUrl.length > 0) {
  for (const texto of temasUrl) {
    const [prio, ...resto] = texto.split("|");
    añadirFila(resto.join("|"), PESO[prio] ? prio : "media");
  }
} else {
  añadirFila("", "alta");
  añadirFila("", "media");
  añadirFila("", "baja");
}

$("#añadir").addEventListener("click", () => añadirFila());
$("#generar").addEventListener("click", generar);
$("#copiar").addEventListener("click", copiar);
$("#imprimir").addEventListener("click", () => window.print());
