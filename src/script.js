const API_URL = "https://picsum.photos/v2/list";
const IMAGES_PER_LOAD = 4;

const gallery = document.getElementById("gallery");
const message = document.getElementById("message");
const loadMoreBtn = document.getElementById("loadMore");
const clearBtn = document.getElementById("clearGallery");
const removeLastBtn = document.getElementById("removeLast");
const reverseBtn = document.getElementById("reverseGallery");
const shuffleBtn = document.getElementById("shuffleGallery");

// Номер сторінки API. Кожен запит бере наступну сторінку,
// тому нові картинки завжди відрізняються від попередніх
let currentPage = 1;
let isLoading = false;

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("message--error", isError);
}

function updateEmptyState() {
  if (gallery.children.length === 0 && !isLoading) {
    showMessage("Галерея порожня");
  } else if (!isLoading) {
    showMessage("");
  }
}

function setLoading(state) {
  isLoading = state;
  loadMoreBtn.disabled = state;
  loadMoreBtn.textContent = state
    ? "Завантаження..."
    : "Завантажити ще 4 картинки";
}

function createImageCard(image) {
  const figure = document.createElement("figure");
  figure.className = "gallery__item";

  const img = document.createElement("img");
  img.className = "gallery__img";
  img.src = `https://picsum.photos/id/${image.id}/400/300`;
  img.alt = `Фото від ${image.author}`;
  img.loading = "lazy";

  const caption = document.createElement("figcaption");
  caption.className = "gallery__caption";
  caption.textContent = image.author;

  figure.append(img, caption);
  return figure;
}

async function loadImages() {
  if (isLoading) return;

  setLoading(true);
  showMessage("");

  try {
    const response = await fetch(
      `${API_URL}?page=${currentPage}&limit=${IMAGES_PER_LOAD}`
    );

    if (!response.ok) {
      throw new Error(`Помилка запиту: ${response.status}`);
    }

    const images = await response.json();

    if (images.length === 0) {
      setLoading(false);
      showMessage("Більше картинок немає");
      return;
    }

    images.forEach((image) => {
      gallery.append(createImageCard(image));
    });

    currentPage += 1;
    setLoading(false);
    updateEmptyState();
  } catch (error) {
    setLoading(false);
    showMessage("Не вдалося завантажити картинки. Спробуйте ще раз.", true);
  }
}

function clearGallery() {
  gallery.innerHTML = "";
  updateEmptyState();
}

function removeLastImage() {
  const last = gallery.lastElementChild;

  if (last) {
    last.remove();
  }

  updateEmptyState();
}

function reverseGallery() {
  const items = Array.from(gallery.children).reverse();
  gallery.append(...items);
}

function shuffleGallery() {
  const items = Array.from(gallery.children);

  // Алгоритм Фішера-Єйтса
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }

  gallery.append(...items);
}

loadMoreBtn.addEventListener("click", loadImages);
clearBtn.addEventListener("click", clearGallery);
removeLastBtn.addEventListener("click", removeLastImage);
reverseBtn.addEventListener("click", reverseGallery);
shuffleBtn.addEventListener("click", shuffleGallery);

// Перше завантаження: 4 картинки
loadImages();