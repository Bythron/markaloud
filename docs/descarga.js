// Ofrece la descarga del sistema de quien visita. Sin JavaScript queda la de Mac.
{
  const p = (navigator.userAgentData?.platform || navigator.platform || "").toLowerCase();
  const movil = navigator.maxTouchPoints > 1 && p.startsWith("mac") || /android|iphone|ipad/i.test(navigator.userAgent);
  const caja = document.querySelector(".descarga");
  const boton = caja.querySelector(".boton");
  const requisitos = caja.querySelector(".requisitos");

  if (!movil && p.startsWith("win")) {
    boton.textContent = boton.dataset.windows;
    boton.href = boton.href.replace("Markaloud.dmg", "Markaloud-setup.exe");
    requisitos.firstChild.data = caja.dataset.windowsRequisitos + " ";
  } else if (movil || !p.startsWith("mac")) {
    boton.hidden = true;
    caja.querySelector("details").open = true;
    requisitos.textContent = caja.dataset.otros;
  }
}
