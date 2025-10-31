import React, {useState} from 'react';
import './App.css';
import { useDarkMode } from './hooks/useDarkMode';
import { useTemperatureUnit } from './hooks/useTemperatureUnit';

const API_KEY = "6112c3e0959274074fb73b5855cd9fdd"; ///API key

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDark, toggleDarkMode] = useDarkMode();
  const [unit, toggleUnit] = useTemperatureUnit();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (city.trim() === "") return;

    setLoading(true);
    setError("");
    setWeather(null);

    //gọi API
    try {
      const res = await fetch (
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=vi`
      );

      if (!res.ok) {
        throw new Error("Không tìm thấy thành phố");
      }

      const data = await res.json();

      setWeather ({
        name: data.name,
        temp: Math.round(data.main.temp),
        feels_like: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        wind: data.wind.speed,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  //Hàm chuyển đổi °C -> °F
  const displayTemp = weather ? unit === "C" ? weather.temp : (weather.temp * 9) / 5 + 32 : "";

  return (
    <div className='app'>
      <h1>🌤 Weather App</h1>

      <form onSubmit={handleSearch} className='search-box'>
        <input type="text" 
        placeholder='Nhập tên thành phố...' 
        value={city} 
        onChange={(e) => setCity(e.target.value)}/>
        <button type='submit'>Tìm kiếm</button>
      </form>

      <button onClick={toggleUnit}>
        {unit === "C" ? "Hiển thị °F" : "Hiển thị °C"}
      </button>

      <button onClick={toggleDarkMode}>
        {isDark ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>

      {loading && (
        <div className='loader'>
          <div className='spinner'></div>
          <p>Đang tải dữ liệu...</p>
        </div>
      )}

      {error && <p className='error'>{error}</p>}

      {weather && (
        <div className='weather-card'>
          <h2>{weather.name}</h2>
          <div className='main-info'>
            <img src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
            alt={weather.description} />
            <div className='temp'>{displayTemp.toFixed(1)}°{unit}</div>
            <div className='desc'>{weather.description}</div>
          </div>
          
          <div className='details'>
            <div><b>Cảm giác như: </b>{unit === "C" ? weather.feels_like : ((weather.feels_like * 9) / 5 + 32).toFixed(1)}°{unit}</div>
            <div><b>Độ ẩm: </b>{weather.humidity}%</div>
            <div><b>Gió: </b>{weather.wind} m/s</div>
            <div><b>Áp suất: </b>{weather.pressure}</div>
          </div>
        </div>
      )}
      <footer>Create by MTHưng</footer>
    </div>
  );
}

export default App;
