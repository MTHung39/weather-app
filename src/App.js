import React, {useState, useEffect} from 'react';
import './App.css';
import { useDarkMode } from './hooks/useDarkMode';
import { useTemperatureUnit } from './hooks/useTemperatureUnit';
import { WiDaySunny, WiCloud, WiRain, WiThunderstorm, WiSnow, WiFog } from "react-icons/wi";
import { motion } from 'framer-motion';

const API_KEY = "6112c3e0959274074fb73b5855cd9fdd"; ///API key

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDark, toggleDarkMode] = useDarkMode();
  const [unit, toggleUnit] = useTemperatureUnit();
  const [history, setHistory] = useState(JSON.parse(localStorage.getItem("search_history")) || []);
  const [forecast, setForecast] = useState([]);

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
        main: data.weather[0].main,
      });
      //lưu lịch sử tìm kiếm trước đó
      setHistory((prev) => {
        const newHistory = [data.name, ...prev.filter((h) => h !== data.name)].slice(0, 5);
        localStorage.setItem("search_history", JSON.stringify(newHistory));
        return newHistory;
      });

      fetchForecast(data.name);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    
  };

  //lấy vị trí hiện tại khi app load
  useEffect(() => {
    if(navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const {latitude, longitude} = pos.coords;
          fetchWeatherByCoords(latitude, longitude);
        },
        (err) => {
          console.warn("User denied location, use manual search instead.");
        }
      );
    }
  }, []);

  const fetchWeatherByCoords = async (lat, lon) => {
    try {
      setLoading(true);
      const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`);
      const data = await res.json();
      setWeather({
        name: data.name,
        temp: Math.round(data.main.temp),
        feels_like: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        wind: data.wind.speed,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        main: data.weather[0].main,
      });
      fetchForecast(data.name);
      setError(null);
    } catch (e) {
      setError("Không thể lấy dữ liệu thời tiết!");
    } finally {
      setLoading(false);
    }
  };

  //lấy title động
  useEffect(() => {
    if (weather && weather.name) {
      document.title = `${weather.name} - ${weather.temp}°${unit} | Weather App`;
    } else {
      document.title = "🌤 Weather App by MTHưng";
    }
  }, [weather, unit]);

  //Hàm chuyển đổi °C -> °F
  const displayTemp = weather ? unit === "C" ? weather.temp : (weather.temp * 9) / 5 + 32 : "";

  //button lấy vị trí hiện tại
  const handleGetLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const {latitude, longitude} = pos.coords;
          fetchWeatherByCoords(latitude, longitude);
        },
        (err) => {
          setError("Không thể lấy vị trí hiện tại. Vui lòng bật định vị!");
          setLoading(false);
        }
      );
    } else {
      setError("Trình duyệt không hỗ trợ định vị!");
    }
  } 

  //history list
  const handelSelectHistory = (cityName) => {
    setCity(cityName);
    //tự động tìm lại
    setTimeout(() => {
      document.querySelector(".search-box button[type='submit']").click();
    }, 100);
  };

  //dự đoán thời tiết 5 ngày tiếp theo, cập nhật mỗi 3 tiếng
  const fetchForecast = async (cityName) => {
    try {
      const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric&lang=vi`);
      const data = await res.json();

      //gom dữ liệu theo ngày
      const daily = {};
      data.list.forEach((item) => {
        const date = item.dt_txt.split(" ")[0];
        if (!daily[date]) {
          daily[date] = [];
        }
        daily[date].push(item);
      });

      //lấy trung bình hoặc min/max
      const result = Object.keys(daily).map((date) => {
        const temps = daily[date].map((d) => d.main.temp);
        const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
        const desc = daily[date][0].weather[0].description;
        const icon = daily[date][0].weather[0].icon;
        return {date, temp: avgTemp.toFixed(1), desc, icon};
      });

      setForecast(result.slice(0, 5)); //chỉ lấy 5 ngày
    } catch (err) {
      console.error("Forecast error : ", err);
    }
  };

  //thêm icon
  const getWeatherIcon = (main) => {
    switch (main) {
      case "Clear":
        return <WiDaySunny size={60} color='#fcd34d' />;
      case "Clouds":
        return <WiCloud size={60} color='#9ca3af' />;
      case "Rain":
        return <WiRain size={60} color='#60a5fa' />;
      case "Thunderstorm":
        return <WiThunderstorm size={60} color='#f87171' />;
      case "Snow":
        return <WiSnow size={60} color='#e0f2fe' />;
      case "Mist":
      case "Fog":
        return <WiFog size={60} color='#a1a1aa' />;
      default:
        return <WiDaySunny size={60} color='#fde68a' />;
    }
  };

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

      <button onClick={handleGetLocation}>📍 Lấy vị trí hiện tại</button>

      {loading && (
        <div className='loader'>
          <div className='spinner'></div>
          <p>Đang tải dữ liệu...</p>
        </div>
      )}

      {error && <p className='error'>{error}</p>}

      {weather && (
        <motion.div className='weather-card'
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}>
          <h2>{weather.name}</h2>
          <div className='main-info'>
            {getWeatherIcon(weather.main)}
            <div className='temp'>{displayTemp.toFixed(1)}°{unit}</div>
            <div className='desc'>{weather.description}</div>
          </div>
            
          <div className='details'>
            <div><b>Cảm giác như: </b>{unit === "C" ? weather.feels_like : ((weather.feels_like * 9) / 5 + 32).toFixed(1)}°{unit}</div>
            <div><b>Độ ẩm: </b>{weather.humidity}%</div>
            <div><b>Gió: </b>{weather.wind} m/s</div>
            <div><b>Áp suất: </b>{weather.pressure}</div>
          </div>
        </motion.div>
        
      )}

      {forecast.length > 0 && (
        <motion.div className='forecast'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}>
          <h3>Dự báo 5 ngày tới</h3>
          <ul className='forecast-list'>
            {forecast.map((day) => {
              const date = new Date(day.date);
              const weekday = date.toLocaleDateString("vi-VN", {weekday: "short"});
              return (
                <li key={day.date} className='forecast-line'>
                  <span>{weekday}</span>
                  <img src={`https://openweathermap.org/img/wn/${day.icon}.png`}
                  alt={day.desc}/>
                  <span>{day.temp}°C</span>
                  <span className='desc-text'>{day.desc}</span>
                </li>
              );
            })}
          </ul>
        </motion.div>
      )}
      
      {history.length > 0 && (
        <motion.div className='history'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}>
          <h3>Lịch sử tìm kiếm</h3>
          <div className='history-list'>
            {history.map((cityName, index) => (
              <button key={index} onClick={() => handelSelectHistory(cityName)}>
                {cityName}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      <footer>Create by MTHưng</footer>
    </div>
  );
}

export default App;
