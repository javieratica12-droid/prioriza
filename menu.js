// Para añadir una asignatura nueva: crea su página y añade una línea aquí.
const ASIGNATURAS = [
  { nombre: "Historia de España", url: "historia-de-espana.html" },
  { nombre: "Lengua Castellana y Literatura", url: "lengua-castellana-y-literatura.html" },
  { nombre: "Inglés (Lengua Extranjera II)", url: "ingles.html" },
  { nombre: "Matemáticas II", url: "matematicas-ii.html" },
  { nombre: "Matemáticas Aplicadas a las CCSS II", url: "matematicas-aplicadas-ccss-ii.html" },
];

const paginaActual = location.pathname.split("/").pop() || "index.html";

function crearEnlace(texto, url) {
  const a = document.createElement("a");
  a.href = url;
  a.textContent = texto;
  if (url === paginaActual) a.setAttribute("aria-current", "page");
  return a;
}

function construirCabecera() {
  const cabecera = document.querySelector("#cabecera");
  if (!cabecera) return;

  const logo = crearEnlace("Prioriza", "index.html");
  logo.className = "logo";
  logo.removeAttribute("aria-current");

  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Principal");
  nav.appendChild(crearEnlace("Plan de repaso", "plan.html"));

  // Desplegable de asignaturas
  const caja = document.createElement("div");
  caja.className = "desplegable";

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "menu-btn";
  boton.textContent = "Asignaturas ▾";
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", "lista-asignaturas");

  const lista = document.createElement("ul");
  lista.id = "lista-asignaturas";
  lista.className = "submenu";
  lista.hidden = true;

  for (const { nombre, url } of ASIGNATURAS) {
    const li = document.createElement("li");
    li.appendChild(crearEnlace(nombre, url));
    lista.appendChild(li);
  }

  function cerrar() {
    lista.hidden = true;
    boton.setAttribute("aria-expanded", "false");
  }

  boton.addEventListener("click", () => {
    const abrir = lista.hidden;
    lista.hidden = !abrir;
    boton.setAttribute("aria-expanded", String(abrir));
  });
  document.addEventListener("click", (e) => { if (!caja.contains(e.target)) cerrar(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lista.hidden) { cerrar(); boton.focus(); }
  });

  caja.append(boton, lista);
  nav.appendChild(caja);
  cabecera.replaceChildren(logo, nav);
}

// Lista de guías visible en la portada (si existe el contenedor)
function construirListaGuias() {
  const ul = document.querySelector("#lista-guias");
  if (!ul) return;
  for (const { nombre, url } of ASIGNATURAS) {
    const li = document.createElement("li");
    li.appendChild(crearEnlace(nombre, url));
    ul.appendChild(li);
  }
}

construirCabecera();
construirListaGuias();

// Enlaces legales en el pie de todas las páginas
function construirEnlacesLegales() {
  const pie = document.querySelector(".pie");
  if (!pie) return;
  const p = document.createElement("p");
  p.append(
    crearEnlace("Política de privacidad y cookies", "privacidad.html"),
    " · ",
    crearEnlace("Aviso legal y contacto", "aviso-legal.html")
  );
  pie.appendChild(p);
}

construirEnlacesLegales();
