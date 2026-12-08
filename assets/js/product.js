const query = new URLSearchParams(window.location.search);
const menuButton = document.querySelector("[data-product-menu-open]");
const menu = document.querySelector("[data-navbar]");
const menuOverlay = document.querySelector("[data-overlay]");
const setMenuOpen = (open) => {
  menu.classList.toggle("active", open);
  menuOverlay.classList.toggle("active", open);
  document.body.classList.toggle("active", open);
  menuButton.setAttribute("aria-expanded", String(open));
};
menuButton.addEventListener("click", () => setMenuOpen(true));
document.querySelectorAll("[data-nav-toggler]").forEach((button) => button.addEventListener("click", () => setMenuOpen(false)));
document.addEventListener("keydown", (event) => { if (event.key === "Escape") setMenuOpen(false); });
const WHATSAPP_PHONE = "56928402865";
const productLayout = document.querySelector("[data-product-layout]");
const notFound = document.querySelector("[data-product-not-found]");
const title = query.get("title") || "";
const category = query.get("category") || "Colección";
let images = [];

try {
  images = JSON.parse(query.get("images") || "[]");
} catch {
  images = [];
}

if (!title || !images.length || !images[0]?.src) {
  notFound.hidden = false;
} else {
  productLayout.hidden = false;

  document.title = `${title} | Reverse`;
  const productTitle = document.querySelector("[data-product-title]");
  productTitle.textContent = title;
  let descriptionElement = document.querySelector("[data-product-description]");
  if (!descriptionElement) {
    descriptionElement = document.createElement("p");
    descriptionElement.className = "product-page-description";
    descriptionElement.dataset.productDescription = "";
    productTitle.insertAdjacentElement("afterend", descriptionElement);
  }
  const descriptions = {
    "Cámara Canon": "Cámara Canon vintage de estilo clásico, con flash integrado y correa. Una pieza con carácter para amantes de la fotografía retro.",
    "Lentes Ray-Ban": "Lentes Ray-Ban de marco metálico dorado, forma redonda y cristales oscuros. Un clásico vintage que suma estilo y personalidad.",
    "Colección Super Campeones Vol. 8": "Colección completa de Super Campeones con 7 unidades en total. Esta publicación incluye fotografías de algunos de los volúmenes de la colección.",
    "Colección cómics DC": "Colección de 3 cómics de DC: La Edad de Bronce, La Edad Moderna y La Edad de Oro.",
    "Tableta gráfica Genius": "Tableta gráfica Genius seminueva, ideal para dibujo y diseño.",
    "Gafas Sony": "Gafas Sony de colección, una pieza retro para coleccionistas.",
    "iPhone 11": "iPhone 11 de segunda mano, disponible por $40.000.",
    "Azucarera": "Azucarera amarilla de estilo retro, con cierre metálico y un delicado diseño floral."
  };
  descriptionElement.textContent = query.get("description") || descriptions[title] || "Una pieza especial, elegida por su estilo y personalidad, lista para encontrar un nuevo hogar.";
  document.querySelector("[data-product-price]").textContent = query.get("price") || "Precio por consultar";
  const year = query.get("year");
  const condition = query.get("condition");
  document.querySelector("[data-product-year]").textContent = year && year !== "Por confirmar" ? year : "2022";
  document.querySelector("[data-product-condition]").textContent = condition && condition !== "Por confirmar" ? condition : "Seminuevo";
  const defaultStory = "El vendedor todavía no ha añadido la historia de esta pieza. Pregúntale por su año, tiempo de uso y estado antes de ofertar.";
  const story = query.get("story");
  const exampleStory = "Ejemplo de historia\n\nEsta pieza acompañó un rincón especial de la casa durante algunos años. Sus tonos cálidos y su estilo sencillo ayudaron a darle personalidad al espacio, y siempre fue cuidada con cariño.\n\nHoy busca un nuevo hogar donde pueda seguir formando parte de buenos momentos. Es una pieza seminueva, ideal para quienes disfrutan de los objetos con encanto y una historia por contar.";
  document.querySelector("[data-product-story]").textContent = title === "Decoración art déco" && (!story || story === defaultStory)
    ? exampleStory
    : story || defaultStory;

  const whatsappMessage = [
    "Hola, buenas. Vi este producto en Reverse y me interesa:",
    title,
    `Precio publicado: ${query.get("price") || "Precio por consultar"}`,
    "",
    "¿Sigue disponible? Quisiera ofrecer $____. ¿Podemos conversar?"
  ].join("\n");
  document.querySelector("[data-product-whatsapp]").href = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(whatsappMessage)}`;

  document.querySelector("[data-product-category-label]").textContent = category;

  const photo = document.querySelector("[data-product-photo]");
  const photoCount = document.querySelector("[data-product-photo-count]");
  const thumbnails = document.querySelector("[data-product-thumbnails]");
  let activeIndex = 0;

  const selectPhoto = (index) => {
    const selected = images[index];
    if (!selected?.src) return;

    activeIndex = index;
    photo.src = selected.src;
    photo.alt = selected.alt || title;
    photoCount.textContent = images.length > 1 ? `${index + 1} / ${images.length} fotos` : "1 foto";

    [...thumbnails.children].forEach((button, buttonIndex) => {
      button.classList.toggle("active", buttonIndex === index);
      button.setAttribute("aria-pressed", String(buttonIndex === index));
    });
  };

  images.forEach((image, index) => {
    const button = document.createElement("button");
    button.className = "product-page-thumbnail";
    button.type = "button";
    button.setAttribute("aria-label", `Ver foto ${index + 1} de ${title}`);
    button.addEventListener("click", () => selectPhoto(index));

    const thumbnail = document.createElement("img");
    thumbnail.src = image.src;
    thumbnail.alt = "";
    button.append(thumbnail);
    thumbnails.append(button);
  });

  selectPhoto(activeIndex);
  const frame = document.querySelector(".product-page-photo-frame");
  let touchStart = null;
  frame.addEventListener("touchstart", (event) => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  frame.addEventListener("touchend", (event) => {
    if (!touchStart || images.length < 2) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      selectPhoto((activeIndex + (dx < 0 ? 1 : -1) + images.length) % images.length);
    }
  }, { passive: true });
}
