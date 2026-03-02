const TMDB_API_KEY = "2418edeabf4f69aed978415757398900";
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w200";

let currentSearch = "";

// 2. Основна логіка після завантаження сторінки
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM завантажено, 2 березня 2026 року");

  const searchForm = document.getElementById("search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const titleInput = document.getElementById("movie-title");
      if (titleInput) {
        currentSearch = titleInput.value;
        searchMovies(1);
      }
    });
  }

  // Завантажуємо відгуки (з нашої домовленості 23 лютого)
  displayReviews();
});

// 3. Функція пошуку фільмів через AJAX
async function searchMovies(page) {
  try {
    const resultsContainer = document.getElementById("results-container");
    if (!resultsContainer) return;

    resultsContainer.innerHTML = "<p>Завантаження...</p>";

    const response = await fetch(
      `${BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(currentSearch)}&page=${page}&language=uk-UA`,
    );
    const data = await response.json();

    resultsContainer.innerHTML = "";

    if (data.results && data.results.length > 0) {
      data.results.forEach((movie) => {
        const movieDiv = document.createElement("div");
        movieDiv.className = "movie-item";
        movieDiv.style.borderBottom = "1px solid #ccc";
        movieDiv.style.padding = "10px 0";

        const poster = movie.poster_path
          ? IMAGE_URL + movie.poster_path
          : "https://via.placeholder.com/50x75";

        movieDiv.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <img src="${poster}" style="width:50px; border-radius: 4px;">
                        <div>
                            <p><strong>${movie.title}</strong> (${movie.release_date ? movie.release_date.split("-")[0] : "Н/Д"})</p>
                            <button onclick="getDetails('${movie.id}')">Details</button>
                        </div>
                    </div>
                `;
        resultsContainer.appendChild(movieDiv);
      });
      renderPagination(data.total_pages, page);
    } else {
      resultsContainer.innerHTML = `<p class="error">Фільмів не знайдено!</p>`;
    }
  } catch (error) {
    console.error("Помилка запиту:", error);
  }
}

// 4. Пагінація
function renderPagination(totalPages, currentPage) {
  const paginationContainer = document.getElementById("pagination-container");
  if (!paginationContainer) return;

  paginationContainer.innerHTML = "";
  const pagesToDisplay = Math.min(totalPages, 10);

  for (let i = 1; i <= pagesToDisplay; i++) {
    const btn = document.createElement("button");
    btn.innerText = i;
    btn.style.margin = "0 3px";
    btn.style.padding = "5px 10px";

    if (i === currentPage) {
      btn.style.backgroundColor = "#8C6A4A";
      btn.style.color = "white";
    }

    btn.onclick = () => searchMovies(i);
    paginationContainer.appendChild(btn);
  }
}

// 5. Деталі фільму
window.getDetails = async function (id) {
  const detailsContainer = document.getElementById("movie-details");
  if (detailsContainer) detailsContainer.innerHTML = "Завантаження деталей...";

  try {
    const response = await fetch(
      `${BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}&language=uk-UA`,
    );
    const movie = await response.json();

    if (detailsContainer) {
      detailsContainer.innerHTML = `
                <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-top: 20px; border: 1px solid #ddd;">
                    <h3>${movie.title}</h3>
                    <p><strong>Рейтинг:</strong> ⭐ ${movie.vote_average}</p>
                    <p><strong>Сюжет:</strong> ${movie.overview || "Опис відсутній."}</p>
                    ${movie.poster_path ? `<img src="${IMAGE_URL + movie.poster_path}" style="width:150px; border-radius: 8px;">` : ""}
                </div>
            `;
      detailsContainer.scrollIntoView({ behavior: "smooth" });
    }
  } catch (e) {
    console.error("Помилка завантаження деталей", e);
  }
};

// 6. Функція відгуків (LocalStorage)
function displayReviews() {
  const reviewsList = document.getElementById("reviews-list");
  if (!reviewsList) return;

  const savedReviews = JSON.parse(localStorage.getItem("user_reviews")) || [];
  reviewsList.innerHTML = "";

  savedReviews.forEach((rev) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${rev.name}:</strong> ${rev.text}`;
    reviewsList.appendChild(li);
  });
}
