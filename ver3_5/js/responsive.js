const mobileMenu = document.querySelector(".v35-mobile-menu");
const mobileMenuToggle = mobileMenu?.querySelector(".v35-menu-toggle");

function setMobileMenuOpen(isOpen) {
  mobileMenu?.classList.toggle("is-open", isOpen);
  mobileMenuToggle?.setAttribute("aria-expanded", String(isOpen));
}

mobileMenuToggle?.addEventListener("click", () => {
  const isOpen = mobileMenuToggle.getAttribute("aria-expanded") !== "true";
  setMobileMenuOpen(isOpen);
});

mobileMenu?.querySelectorAll(".v32-nav-links a").forEach((link) => {
  link.addEventListener("click", () => setMobileMenuOpen(false));
});

document.addEventListener("pointerdown", (event) => {
  if (mobileMenu?.classList.contains("is-open") && !mobileMenu.contains(event.target)) setMobileMenuOpen(false);
});

const carouselWindow = document.getElementById("carousel-window");
let swipeStart = null;

carouselWindow?.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "touch" || event.target.closest("a, button")) return;
  swipeStart = { x: event.clientX, y: event.clientY };
  carouselWindow.setPointerCapture(event.pointerId);
});

carouselWindow?.addEventListener("pointerup", (event) => {
  if (!swipeStart) return;

  const deltaX = event.clientX - swipeStart.x;
  const deltaY = event.clientY - swipeStart.y;
  const threshold = Math.max(40, carouselWindow.clientWidth * 0.12);
  swipeStart = null;

  if (Math.abs(deltaX) < threshold || Math.abs(deltaX) <= Math.abs(deltaY)) return;

  document.getElementById(deltaX < 0 ? "carousel-next" : "carousel-previous").click();
});

carouselWindow?.addEventListener("pointercancel", () => {
  swipeStart = null;
});
