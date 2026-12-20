import { useState } from "react";
import axios from "axios";

function Weather() {
    const [city, setCity] = useState("");
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

    async function getWeather(e) {
        e.preventDefault();

        if (!city.trim()) {
            setError("Please enter a city name.");
            setWeather(null);
            return;
        }

        if (!API_KEY) {
            setError("API key is missing. Please check your .env file.");
            setWeather(null);
            return;
        }

        setLoading(true);
        setError("");
        setWeather(null);

        try {
            const API_URL = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city.trim())}&appid=${API_KEY}&units=metric`;

            const response = await axios.get(API_URL);

            setWeather(response.data);
            setCity(response.data.name);
        } catch (err) {
            if (err.response?.status === 404) {
                setError("City not found. Please enter a valid city name.");
            } else if (err.response?.status === 401) {
                setError("Invalid API key. Please check your API key.");
            } else if (err.response) {
                setError("Unable to get weather data. Please try again.");
            } else {
                setError("Network error. Please check your internet connection.");
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="weather-container">
            <header className="app-header">
                <h1>Weather Report</h1>
                <p>Check the current weather in any city</p>
            </header>

            <form className="search-form" onSubmit={getWeather}>
                <input
                    type="text"
                    placeholder="Enter city name..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Searching..." : "Search"}
                </button>
            </form>

            {loading && (
                <p className="loading-message">
                    Getting weather information...
                </p>
            )}

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            {weather && !loading && (
                <article className="weather-card">
                    <div className="location">
                        <h2>
                            {weather.name}, {weather.sys.country}
                        </h2>
                        <p>
                            {new Date(weather.dt * 1000).toLocaleDateString(
                                "en-IN",
                                {
                                    weekday: "long",
                                    day: "numeric",
                                    month: "long"
                                }
                            )}
                        </p>
                    </div>

                    <div className="weather-main">
                        <img
                            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                            alt={weather.weather[0].description}
                        />

                        <div>
                            <h3>{Math.round(weather.main.temp)}°C</h3>
                            <p className="weather-description">
                                {weather.weather[0].description}
                            </p>
                        </div>
                    </div>

                    <div className="weather-details">
                        <div className="detail-box">
                            <span>Feels Like</span>
                            <h3>{Math.round(weather.main.feels_like)}°C</h3>
                        </div>

                        <div className="detail-box">
                            <span>Humidity</span>
                            <h3>{weather.main.humidity}%</h3>
                        </div>

                        <div className="detail-box">
                            <span>Wind Speed</span>
                            <h3>{weather.wind.speed} m/s</h3>
                        </div>

                        <div className="detail-box">
                            <span>Pressure</span>
                            <h3>{weather.main.pressure} hPa</h3>
                        </div>
                    </div>
                </article>
            )}

            {!weather && !loading && !error && (
                <div className="welcome-message">
                    <div className="welcome-icon">🌤️</div>
                    <h2>Search for a City</h2>
                    <p>Enter a city name to see its current weather report.</p>
                </div>
            )}

            <footer>
                <p>Weather data powered by OpenWeatherMap</p>
            </footer>
        </section>
    );
}

export default Weather;