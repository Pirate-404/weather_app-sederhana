// Menambahkan weather_code pada interface
interface HourlyData {
  time: string[];
  temperature_2m: number[];
  weather_code: number[];
}

interface WeatherResponse {
  latitude: number;
  longitude: number;
  hourly: HourlyData;
}

// URL API untuk meminta hourly=temperature_2m,weather_code
const API_URL = "https://api.open-meteo.com/v1/forecast?latitude=-6.2&longitude=106.8&hourly=temperature_2m,weather_code";

// Variabel global untuk menyimpan data setelah di-fetch
let weatherData: WeatherResponse | null = null;

// Fungsi untuk mengubah WMO weather code menjadi Emoji
function getWeatherEmoji(code: number): string {
  if (code === 0) return "☀️ Cerah";
  if (code === 1 || code === 2 || code === 3) return "⛅ Berawan";
  if (code === 45 || code === 48) return "🌫️ Kabut";
  if (code >= 51 && code <= 57) return "🌧️ Gerimis";
  if (code >= 61 && code <= 67) return "🌧️ Hujan";
  if (code >= 71 && code <= 77) return "❄️ Salju"; // Standar WMO, walaupun di jakarta ga ada hehe
  if (code >= 80 && code <= 82) return "🌦️ Hujan Lebat";
  if (code >= 95 && code <= 99) return "⛈️ Badai Petir";
  return "❓ Tidak diketahui";
}

async function initWeatherApp(): Promise<void> {
  const tableBody = document.getElementById("weather-body");
  const dayFilter = document.getElementById("day-filter") as HTMLSelectElement;

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Gagal mengambil data dari API");

    weatherData = await response.json();

    // daftar tanggal unik untuk filter
    if (weatherData) {
      const times = weatherData.hourly.time;
      const uniqueDates = Array.from(new Set(times.map(t => t.split("T")[0])));

      // Bersihkan dan isi dropdown
      dayFilter.innerHTML = "";
      dayFilter.disabled = false;

      uniqueDates.forEach(date => {
        const option = document.createElement("option");
        option.value = date;
        // Format label dropdown (misal: "Sen, 17 Mei")
        option.textContent = new Date(date).toLocaleDateString("id-ID", {
          weekday: "short",
          day: "numeric",
          month: "short"
        });
        dayFilter.appendChild(option);
      });

      // Render tabel untuk hari pertama sebagai default
      renderTableByDate(uniqueDates[0]);

      // Menambahkan event listener saat user mengganti hari
      dayFilter.addEventListener("change", (e) => {
        const selectedDate = (e.target as HTMLSelectElement).value;
        renderTableByDate(selectedDate);
      });
    }
  } catch (error) {
    console.error(error);
    if (tableBody) {
      tableBody.innerHTML = `<tr><td colspan="3" style="color: red; text-align: center;">Terjadi kesalahan saat memuat data.</td></tr>`;
    }
  }
}

function renderTableByDate(selectedDate: string): void {
  const tableBody = document.getElementById("weather-body");
  if (!tableBody || !weatherData) return;

  tableBody.innerHTML = ""; 

  const { time, temperature_2m, weather_code } = weatherData.hourly;

  // Filter indeks array yang cocok dengan tanggal yang dipilih
  const filteredIndices = time
    .map((t, index) => (t.startsWith(selectedDate) ? index : -1))
    .filter(index => index !== -1);

  filteredIndices.forEach(i => {
    // Format jam (HH:MM)
    const timeObj = new Date(time[i]);
    const formattedTime = timeObj.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const row = document.createElement("tr");

    // Kolom Waktu
    const timeCell = document.createElement("td");
    timeCell.textContent = formattedTime;

    // Kolom Suhu
    const tempCell = document.createElement("td");
    tempCell.textContent = `${temperature_2m[i]} °C`;

    // Kolom Cuaca (Ikon + Teks)
    const weatherCell = document.createElement("td");
    weatherCell.textContent = getWeatherEmoji(weather_code[i]);

    row.appendChild(timeCell);
    row.appendChild(tempCell);
    row.appendChild(weatherCell);

    tableBody.appendChild(row);
  });
}

// Jalankan inisialisasi saat skrip dimuat
initWeatherApp();