/**
 * Call from a ref's cleanup: once React has removed `el`, a copy takes its place and animates away.
 * The ref function must be defined outside the component, so it runs only on mount and unmount.
 */
export function animateOut(el: HTMLElement, to: PropertyIndexedKeyframes, duration: number) {
  const parent = el.parentElement;
  const ghost = el.cloneNode(true) as HTMLElement;
  queueMicrotask(() => {
    if (el.isConnected || !parent?.isConnected || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ghost.classList.add("closing");
    ghost.inert = true;
    // A popup open inside the copy would reappear in the wrong place.
    ghost.querySelectorAll("dialog").forEach((d) => d.remove());
    ghost.removeAttribute("open");
    parent.append(ghost);
    if (ghost instanceof HTMLDialogElement) ghost.showModal();
    ghost.animate(to, { duration, easing: "ease-in", fill: "forwards" }).finished.finally(() => ghost.remove());
  });
}
