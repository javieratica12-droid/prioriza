// Construye la URL del planificador con los temas de la guía actual
document.querySelector("#cargar").addEventListener("click", (e) => {
  const { asignatura, tipo } = e.currentTarget.dataset;
  const params = new URLSearchParams({ nivel: "bachillerato", asignatura, tipo });
  document.querySelectorAll(".bloque").forEach((bloque) => {
    params.append("tema", `${bloque.dataset.prio}|${bloque.querySelector("h3").textContent}`);
  });
  location.href = `plan.html?${params.toString()}`;
});
