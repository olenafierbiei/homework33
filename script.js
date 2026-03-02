// 1. Оголошуємо константи
const API_KEY = "YOUR_KEY_HERE"; // ОБОВ'ЯЗКОВО замініть на свій реальний ключ (напр. "5b3a123")
const BASE_URL = `https://www.omdbapi.com/?apikey=${API_KEY}`;

// Глобальні змінні
let currentSearch = "";
let currentType = "";

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM завантажено, 2 березня 2026 року");

  // --- ЛОГІКА ФІЛЬМІВ ---
  const searchForm = document.getElementById("search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const titleInput = document.getElementById("movie-title");
      const typeSelect = document.getElementById("movie-type");

      if (titleInput && typeSelect) {
        currentSearch = titleInput.value;
        currentType = typeSelect.value;
        searchMovies(1);
      }
    });
  }

  // --- ЛОГІКА ВІДГУКІВ (зберігання з 23 лютого) ---
  displayReviews();
});

// --- ФУНКЦІЇ ДЛЯ ФІЛЬМІВ ---
async function searchMovies(page) {
  try {
    const resultsContainer = document.getElementById("results-container");
    if (!resultsContainer) return;

    resultsContainer.innerHTML = "<p>Завантаження...</p>";

    const response = await fetch(
      `${BASE_URL}&s=${encodeURIComponent(currentSearch)}&type=${currentType}&page=${page}`,
    );
    const data = await response.json();

    resultsContainer.innerHTML = "";

    if (data.Response === "True") {
      data.Search.forEach((movie) => {
        const movieDiv = document.createElement("div");
        movieDiv.classList.add("movie-item");
        movieDiv.style.borderBottom = "1px solid #ccc";
        movieDiv.style.margin = "10px 0";
        movieDiv.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <img src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/50x75"}" style="width:50px">
                        <div>
                            <p><strong>${movie.Title}</strong> (${movie.Year})</p>
                            <button onclick="getDetails('${movie.imdbID}')">Details</button>
                        </div>
                    </div>
                `;
        resultsContainer.appendChild(movieDiv);
      });
      renderPagination(data.totalResults, page);
    } else {
      resultsContainer.innerHTML = `<p class="error">Movie not found! (${data.Error})</p>`;
    }
  } catch (error) {
    console.error("Помилка запиту:", error);
  }
}

function renderPagination(totalResults, currentPage) {
  const paginationContainer = document.getElementById("pagination-container");
  if (!paginationContainer) return;

  paginationContainer.innerHTML = "";
  const totalPages = Math.ceil(totalResults / 10);

  // Показуємо перші 10 сторінок для зручності
  for (let i = 1; i <= Math.min(totalPages, 10); i++) {
    const btn = document.createElement("button");
    btn.innerText = i;
    btn.style.margin = "0 3px";
    btn.style.padding = "5px 10px";
    btn.style.cursor = "pointer";

    if (i === currentPage) {
      btn.style.backgroundColor = "#8C6A4A";
      btn.style.color = "white";
    }

    btn.onclick = () => searchMovies(i);
    paginationContainer.appendChild(btn);
  }
}

window.getDetails = async function (id) {
  const detailsContainer = document.getElementById("movie-details");
  if (detailsContainer) detailsContainer.innerHTML = "Завантаження деталей...";

  try {
    const response = await fetch(`${BASE_URL}&i=${id}&plot=full`);
    const movie = await response.json();

    if (detailsContainer) {
      detailsContainer.innerHTML = `
                <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 20px;">
                    <h3>${movie.Title}</h3>
                    <p><strong>Рейтинг:</strong> ${movie.imdbRating}</p>
                    <p><strong>Актори:</strong> ${movie.Actors}</p>
                    <p><strong>Сюжет:</strong> ${movie.Plot}</p>
                    <img src="${movie.Poster !== "N/A" ? movie.Poster : ""}" style="width:150px">
                </div>
            `;
      detailsContainer.scrollIntoView({ behavior: "smooth" });
    }
  } catch (e) {
    console.error("Помилка завантаження деталей", e);
  }
};

// --- ФУНКЦІЯ ВІДГУКІВ (щоб вони не зникали) ---
function displayReviews() {
  const reviewsList = document.getElementById("reviews-list");
  if (!reviewsList) return;

  // Отримуємо з LocalStorage (якщо немає - порожній масив)
  const savedReviews = JSON.parse(localStorage.getItem("user_reviews")) || [];
  reviewsList.innerHTML = "";

  savedReviews.forEach((rev) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${rev.name}:</strong> ${rev.text}`;
    reviewsList.appendChild(li);
  });
}
