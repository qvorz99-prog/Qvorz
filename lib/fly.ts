// Makes a copy of the product picture fly into the cart icon.
// Resolves when the animation ends (or straight away if it can't run).
export function flyToCart(from: Element | null): Promise<void> {
  return new Promise((resolve) => {
    try {
      const target = document.querySelector("[data-cart-target]");
      const src =
        (from?.closest("[data-card]")?.querySelector("[data-fly]") as HTMLElement | null) ??
        (document.querySelector("[data-fly]") as HTMLElement | null) ??
        (from as HTMLElement | null);
      if (!target || !src || matchMedia("(prefers-reduced-motion: reduce)").matches) return resolve();

      const a = src.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      if (!a.width || !b.width) return resolve();

      const size = Math.min(a.width, a.height, 150);
      const ghost = src.cloneNode(true) as HTMLElement;
      ghost.removeAttribute("data-fly");
      Object.assign(ghost.style, {
        position: "fixed",
        left: `${a.left + a.width / 2 - size / 2}px`,
        top: `${a.top + a.height / 2 - size / 2}px`,
        width: `${size}px`,
        height: `${size}px`,
        margin: "0",
        zIndex: "9999",
        pointerEvents: "none",
        overflow: "hidden",
        borderRadius: "12px",
        boxShadow: "0 12px 30px rgba(0,0,0,.35)",
        willChange: "transform, opacity",
      });
      document.body.appendChild(ghost);

      const dx = b.left + b.width / 2 - (a.left + a.width / 2);
      const dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const anim = ghost.animate(
        [
          { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1, offset: 0 },
          { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) scale(.55) rotate(-12deg)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(.1) rotate(20deg)`, opacity: 0.25, offset: 1 },
        ],
        { duration: 850, easing: "cubic-bezier(.45,.05,.55,.95)" }
      );
      const done = () => {
        ghost.remove();
        resolve();
      };
      anim.onfinish = done;
      anim.oncancel = done;
    } catch {
      resolve();
    }
  });
}
