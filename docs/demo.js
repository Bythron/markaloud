// La demostración de la portada. Sin JavaScript se ven las marcas y las notas ya puestas.
const escena = document.querySelector(".escena");
const demo = escena.querySelector(".demo");
const frase = demo.querySelector(".frase");
const reloj = demo.querySelector(".reloj");
const trazos = [...demo.querySelectorAll(".trazo")];
const frases = [...escena.querySelectorAll(".notas li")].map((li) => li.textContent.trim());
const [verMarcas, verCambios, repetir] = demo.querySelectorAll(".mandos button");
let turno = 0;

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function mandos(cambiado, enMarcha) {
  verMarcas.setAttribute("aria-pressed", String(!cambiado));
  verCambios.setAttribute("aria-pressed", String(cambiado));
  repetir.textContent = enMarcha ? repetir.dataset.parar : repetir.dataset.repetir;
}

/** Deja la escena quieta, con las marcas o con los cambios hechos. */
function quieta(cambiado) {
  turno++;
  escena.classList.add("vivo", "entregado");
  escena.classList.remove("hablando", "pulsado");
  escena.classList.toggle("cambiado", cambiado);
  demo.dataset.herramienta = "";
  trazos.forEach((t) => t.classList.add("puesta"));
  frase.textContent = cambiado ? frase.dataset.cambios : frase.dataset.listo;
  mandos(cambiado, false);
}

async function representar() {
  const mio = ++turno;
  const sigue = async (ms) => { await espera(ms); return mio === turno; };
  escena.classList.add("vivo");
  escena.classList.remove("entregado", "cambiado", "hablando", "pulsado");
  trazos.forEach((t) => t.classList.remove("puesta"));
  frase.textContent = "";
  mandos(false, true);
  let segundos = 0;
  reloj.textContent = "0:00";
  const tic = setInterval(() => {
    if (mio !== turno || escena.classList.contains("entregado")) return clearInterval(tic);
    reloj.textContent = `0:${String(++segundos).padStart(2, "0")}`;
  }, 1000);

  if (!await sigue(700)) return;
  for (const [i, texto] of frases.entries()) {
    demo.dataset.herramienta = i + 1;
    escena.classList.add("hablando");
    trazos[i].classList.add("puesta");
    frase.textContent = "";
    for (const palabra of texto.split(" ")) {
      frase.textContent += (frase.textContent ? " " : "") + palabra;
      if (!await sigue(230)) return;
    }
    escena.classList.remove("hablando");
    if (!await sigue(850)) return;
  }
  escena.classList.add("pulsado");
  if (!await sigue(450)) return;
  escena.classList.remove("pulsado");
  escena.classList.add("entregado");
  demo.dataset.herramienta = "";
  frase.textContent = frase.dataset.listo;
  if (!await sigue(2600)) return;
  quieta(true);
}

verMarcas.addEventListener("click", () => quieta(false));
verCambios.addEventListener("click", () => quieta(true));
repetir.addEventListener("click", () =>
  repetir.textContent === repetir.dataset.parar ? quieta(false) : representar());

if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  quieta(false);
} else {
  escena.classList.add("vivo");
  mandos(false, true);
  new IntersectionObserver((e, o) => {
    if (e.some((x) => x.isIntersecting)) { o.disconnect(); representar(); }
  }, { threshold: 0.4 }).observe(demo);
}

for (const b of document.querySelectorAll(".orden button")) {
  const nombre = b.textContent;
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.previousElementSibling.textContent.trim());
      b.textContent = b.dataset.hecho;
    } catch {
      getSelection().selectAllChildren(b.previousElementSibling);
      b.textContent = b.dataset.aMano;
    }
    setTimeout(() => { b.textContent = nombre; }, 2500);
  });
}
