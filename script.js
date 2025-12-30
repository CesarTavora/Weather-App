
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const currentWeather = document.getElementById("currentWeather");
const forecastCards = document.getElementById("forecastCards");

const API_KEY = "";

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

searchForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const city = cityInput.value.trim();
  if (!city) return alert("Digite uma cidade!");

  currentWeather.innerHTML = "<p>Carregando previsão...</p>";
  forecastCards.innerHTML = "";

  try {
    const [weatherRes, forecastRes] = await Promise.all([
      fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=pt_br`),
      fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=pt_br`)
    ]);

    const weatherData = await weatherRes.json();
    const forecastData = await forecastRes.json();

    if (Number(weatherData.cod) !== 200) {
      throw new Error("Cidade não encontrada");
    }

    const dailyForecast = forecastData.list
      .filter(item => item.dt_txt.includes("12:00:00"))
      .slice(0, 5);

    await delay(600);

    renderCurrentWeather(weatherData);
    renderForecast(dailyForecast);

  } catch (error) {
    currentWeather.innerHTML = "<p>Cidade não encontrada 😢</p>";
    forecastCards.innerHTML = "";
    console.error(error);
  }
});

function renderCurrentWeather(data) {
  currentWeather.innerHTML = `
    <h2>${Math.round(data.main.temp)}°C</h2>
    <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
    <p>${data.weather[0].description}</p>
    <p><strong>${data.name}</strong></p>

    <div class="details">
      <div class="detail-box">💧 Umidade: ${data.main.humidity}%</div>
      <div class="detail-box">💨 Vento: ${(data.wind.speed * 3.6).toFixed(1)} km/h</div>
    </div>
  `;
}

function renderForecast(days) {
  forecastCards.innerHTML = days.map(day => {
    const date = new Date(day.dt_txt).toLocaleDateString("pt-BR", {
      weekday: "short"
    });

    return `
      <div class="card">
        <p>${date}</p>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">
        <p>${Math.round(day.main.temp)}°C</p>
      </div>
    `;
  }).join("");
}

