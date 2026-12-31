/**
 * Animación de salida para elementos que Angular retira del DOM.
 * Deja una copia inerte en su lugar, la anima y la elimina. No bloquea la interfaz.
 */
export function despedir(el: HTMLElement, animar: (copia: HTMLElement) => Animation[]): void {
  const copia = el.cloneNode(true) as HTMLElement;
  const campos = el.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select');
  copia.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select').forEach((c, i) => {
    c.value = campos[i].value;
    c.removeAttribute('id');
  });
  copia.inert = true;
  copia.setAttribute('aria-hidden', 'true');
  copia.removeAttribute('role');
  copia.style.pointerEvents = 'none';
  copia.style.animation = 'none';
  document.body.appendChild(copia);
  Promise.all(animar(copia).map(a => a.finished)).catch(() => undefined).then(() => copia.remove());
}

export const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
