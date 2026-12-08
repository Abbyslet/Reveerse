'use strict';



/**
 * add event on element
 */

const addEventOnElem = function (elem, type, callback) {
  if (elem.length > 1) {
    for (let i = 0; i < elem.length; i++) {
      elem[i].addEventListener(type, callback);
    }
  } else {
    elem.addEventListener(type, callback);
  }
}



/**
 * navbar toggle
 */

const navbar = document.querySelector("[data-navbar]");
const navbarLinks = document.querySelectorAll("[data-nav-link]");
const navTogglers = document.querySelectorAll("[data-nav-toggler]");
const overlay = document.querySelector("[data-overlay]");

const toggleNavbar = function () {
  navbar.classList.toggle("active");
  overlay.classList.toggle("active");
  document.body.classList.toggle("active");
}

addEventOnElem(navTogglers, "click", toggleNavbar);

const closeNavbar = function () {
  navbar.classList.remove("active");
  overlay.classList.remove("active");
  document.body.classList.remove("active");
}

addEventOnElem(navbarLinks, "click", closeNavbar);



/**
 * header & back top btn active when window scroll down to 100px
 */

const header = document.querySelector("[data-header]");
const backTopBtn = document.querySelector("[data-back-top-btn]");

const showElemOnScroll = function () {
  if (window.scrollY > 100) {
    header.classList.add("active");
    backTopBtn.classList.add("active");
  } else {
    header.classList.remove("active");
    backTopBtn.classList.remove("active");
  }
}

addEventOnElem(window, "scroll", showElemOnScroll);



/**
 * product filter
 */

const filterBtns = document.querySelectorAll("[data-filter-btn]");
const filterBoxes = document.querySelectorAll("[data-filter]");
const productSection = document.querySelector("#product");
const primaryProductList = document.querySelector("#product .product-list");
const moreProductList = document.querySelector(".product-more .product-list");

if (primaryProductList && moreProductList) {
  const products = [...primaryProductList.children, ...moreProductList.children];
  products.forEach((product) => {
    const title = product.querySelector('.card-title')?.textContent.trim();
    const tag = product.querySelector('.product-vintage-tag')?.textContent.trim().toLowerCase();
    if (tag === 'colección') product.classList.add('filter-coleccion');
    if (tag === 'vintage') product.classList.add('filter-vintage');
    if (tag === 'raro') product.classList.add('filter-raros');
    if (product.dataset.productCategory === 'Dispositivos electrónicos') product.classList.add('filter-tecnologia');
    if (title === 'Cámara Canon' || title === 'Lentes Ray-Ban' || title === 'Colección Super Campeones Vol. 8' || title === 'Colección cómics DC' || title === 'Tableta gráfica Genius' || title === 'Gafas Sony' || title === 'iPhone 11' || title === 'Azucarera') {
      primaryProductList.appendChild(product);
    } else {
      product.remove();
    }
  });
  document.querySelector('.product-more').hidden = true;
}

let lastClickedFilterBtn = filterBtns[0];

const filter = function () {
  lastClickedFilterBtn.classList.remove("active");
  this.classList.add("active");
  lastClickedFilterBtn = this;

  filterBoxes.forEach((box) => box.setAttribute("data-filter", this.dataset.filterBtn));

  if (this.hasAttribute("data-category-btn") && productSection) {
    productSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

addEventOnElem(filterBtns, "click", filter);


/**
 * Navigate to the full product page
 */

const getProductInfo = function (card) {
  const title = card.querySelector(".card-title")?.textContent.trim() || "Producto Reverse";
  const image = card.querySelector(".img-cover");
  const price = card.querySelector(".card-price .price, .hero-price")?.textContent.trim() || "Precio por consultar";
  const listing = card.closest("li");
  const relatedCard = [...document.querySelectorAll(".hero-list .hero-card, .product-list .product-card")]
    .find((candidate) => candidate !== card && candidate.querySelector(".card-title")?.textContent.trim() === title);
  const relatedImage = relatedCard?.querySelector(".img-cover");
  let images = [];
  try {
    const gallerySources = listing?.dataset.productImages;
    images = gallerySources
      ? JSON.parse(gallerySources).map((src) => ({
        src: new URL(src, document.baseURI).href,
        alt: title
      }))
      : [image, relatedImage]
        .filter((candidate, index, candidates) => candidate && candidates.findIndex((item) => item.src === candidate.src) === index)
        .map((candidate) => ({ src: candidate.src, alt: candidate.alt || title }));
  } catch {
    images = [];
  }
  if (image?.src && !images.some((item) => item.src === image.src)) {
    images.unshift({ src: image.src, alt: image.alt || title });
  }

  const categoryMap = { decoration: "Decoración", accessory: "Accesorios", furniture: "Muebles" };

  return {
    title,
    price,
    description: card.querySelector(".card-description")?.textContent.trim() || "",
    category: listing?.dataset.productCategory
      || card.querySelector(".card-text")?.textContent.trim()
      || relatedCard?.querySelector(".card-text")?.textContent.trim()
      || categoryMap[listing?.classList[0]]
      || "Colección",
    images,
    year: listing?.dataset.year || "2022",
    condition: listing?.dataset.condition || "Seminuevo",
    story: listing?.dataset.story || "El vendedor todavía no ha añadido la historia de esta pieza. Pregúntale por su año, tiempo de uso y estado antes de ofertar."
  };
};

document.addEventListener("click", (event) => {
  if (event.target.closest(".card-action-btn")) return;

  const selectedCard = event.target.closest(".product-list .product-card, .hero-list .hero-card");

  if (!selectedCard) return;

  const details = getProductInfo(selectedCard);
  if (!details.images.length) return;

  event.preventDefault();
  const productUrl = new URL("./producto.html", window.location.href);
  Object.entries(details).forEach(([key, value]) => {
    productUrl.searchParams.set(key, typeof value === "string" ? value : JSON.stringify(value));
  });
  const loading = document.createElement("div");
  loading.className = "product-opening";
  loading.setAttribute("role", "status");
  loading.innerHTML = '<span class="product-opening-spinner"></span><span>Preparando tu descubrimiento...</span>';
  document.body.append(loading);
  requestAnimationFrame(() => loading.classList.add("visible"));
  window.setTimeout(() => window.location.assign(productUrl.href), 250);
});
