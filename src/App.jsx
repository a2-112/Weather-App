import { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [location, setLocation] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [timezoneOffset, setTimezoneOffset] = useState(0);

  const API_URL = "https://api.openweathermap.org/data/2.5/weather";
  const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
  const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

  const handleValue = (e) => {
    setCity(e.target.value);
  };

  const fetchWeather = async () => {
    setError("");
    setLoading(true);
    try {
      const response = await axios.get(GEO_URL, {
        params: {
          name: city,
          count: 5,
          language: "en",
        },
      });
      const coordinates = response.data.results;
      if (!coordinates?.length) {
        setError("Location not found. Try another place.");
        return;
      }
      const weatherResponse = await axios.get(API_URL, {
        params: {
          lat: coordinates[0].latitude,
          lon: coordinates[0].longitude,
          appid: API_KEY,
          units: "metric",
        },
      });
      setWeather(weatherResponse.data);
      const forecastWeather = await axios.get(FORECAST_URL, {
        params: {
          lat: coordinates[0].latitude,
          lon: coordinates[0].longitude,
          appid: API_KEY,
          units: "metric",
        },
      });
      setTimezoneOffset(forecastWeather.data.city.timezone);
      const nextForecast = forecastWeather.data.list.slice(0, 8);
      setForecast(nextForecast);
    } catch (error) {
      if (error.response?.status === 404) {
        setError("City not found");
      } else if (error.response?.status === 401) {
        setError("Invalid API key");
      } else if (error.response?.status === 429) {
        setError("	Too many requests");
      } else if (error.request) {
        setError("Request was sent, but no response was received");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setLocation(null);
    if (!city.trim()) {
      setError("Please enter a city name.");
    } else {
      setError("");
      setWeather(null);
      fetchWeather();
    }
  };
  const getUserLocation = () => {
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      (error) => {
        setLocation(null);
        setLoading(false);
        if (error.code === 1) {
          setError("Location permission denied. Search for a city instead.");
        } else if (error.code === 2) {
          setError("Your location is unavailable. Search for a city instead.");
        } else if (error.code === 3) {
          setError(
            "Location request timed out. Please try again or search for a city.",
          );
        } else {
          setError(
            "Unable to access your location. Search for a city instead.",
          );
        }
      },
    );
  };

  const userWeather = async () => {
    try {
      const response = await axios.get(API_URL, {
        params: {
          lat: location.lat,
          lon: location.lon,
          appid: API_KEY,
          units: "metric",
        },
      });
      setWeather(response.data);
      const yourForecast = await axios.get(FORECAST_URL, {
        params: {
          lat: location.lat,
          lon: location.lon,
          appid: API_KEY,
          units: "metric",
        },
      });
       setTimezoneOffset(yourForecast.data.city.timezone);
      const weatherList = yourForecast.data.list.slice(0, 8);
      setForecast(weatherList);
    } catch (error) {
      if (error) {
        setError(
          "Unable to fetch weather for your location. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUserLocation();
  }, []);

  useEffect(() => {
    if (location) {
      setError("");
      setLoading(true);
      userWeather();
    }
  }, [location]);
  return (
    <div className="min-h-screen bg-[#080e1b] px-4 py-8 text-white sm:px-6 lg:px-10 lg:py-12">
      <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-9">
        {/* HEADER */}
        <header className="flex flex-col gap-5 border-b border-white/10 pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-400">
              Weather intelligence
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Weather<span className="text-cyan-400">.</span>
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-slate-400">
              A clearer view of the sky. Discover current weather conditions
              wherever you are.
            </p>
          </div>

          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
            REAL-TIME ATMOSPHERIC DATA
          </p>
        </header>

        {/* SEARCH */}
        <section className="w-full max-w-2xl rounded-2xl border border-white/10 bg-white/[0.035] p-3 shadow-xl shadow-black/20 backdrop-blur-xl">
          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={handleSearch}
          >
            <input
              type="text"
              placeholder="Search a city..."
              name="city"
              value={city}
              onChange={(e) => handleValue(e)}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition-all duration-300 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
            />

            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-cyan-500 px-8 py-3.5 font-medium text-slate-950 transition-all duration-300 hover:bg-cyan-300 active:scale-[0.98]"
            >
              Search
            </button>
          </form>
        </section>

        {/* WEATHER AREA */}
        <section className="w-full">
          {loading ? (
            <div className="w-full animate-pulse space-y-5 rounded-3xl border border-white/10 bg-slate-900 p-8 lg:p-12">
              <div className="h-5 w-36 rounded bg-slate-700"></div>
              <div className="h-16 w-48 rounded bg-slate-700"></div>
              <div className="h-5 w-40 rounded bg-slate-700"></div>
              <div className="grid grid-cols-2 gap-4 pt-8 md:grid-cols-3">
                <div className="h-24 rounded-2xl bg-slate-800"></div>
                <div className="h-24 rounded-2xl bg-slate-800"></div>
                <div className="col-span-2 h-24 rounded-2xl bg-slate-800 md:col-span-1"></div>
              </div>
            </div>
          ) : weather ? (
            <>
              <div className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#111d31] via-[#0c1729] to-[#111126] p-5 shadow-xl sm:p-7">
                {/* Atmospheric glow */}
                <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl"></div>
                <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl"></div>

                <div className="relative z-10">
                  {/* user */}
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.25em] text-cyan-300/80">
                      CURRENT CONDITIONS
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                      {weather.name}
                    </h2>

                    <p className="mt-1 text-sm capitalize text-slate-400">
                      {weather.weather[0].description}
                    </p>
                  </div>

                  {/* Temperature and icon */}
                  <div className="mt-5 flex items-center justify-between gap-3 sm:mt-3">
                    <div>
                      <p className="text-6xl font-light tracking-tighter text-white sm:text-7xl">
                        {Math.round(weather.main.temp)}°
                      </p>

                      <p className="mt-2 text-xs tracking-wider text-slate-400">
                        FEELS LIKE{" "}
                        {Math.round(
                          weather.main.feels_like ?? weather.main.temp,
                        )}
                        °C
                      </p>
                    </div>

                    <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/[0.07] bg-white/[0.025] sm:h-36 sm:w-36">
                      <img
                        src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
                        alt={weather.weather[0].description}
                        className="h-28 w-28 object-contain sm:h-36 sm:w-36"
                      />
                    </div>
                  </div>

                  {/* Compact metrics */}
                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 sm:mt-6 sm:gap-4">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Humidity
                      </p>
                      <p className="mt-1 text-lg font-semibold text-white sm:text-xl">
                        {weather.main.humidity}%
                      </p>
                    </div>

                    <div className="min-w-0 border-x border-white/10 px-3">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Wind
                      </p>
                      <p className="mt-1 text-lg font-semibold text-white sm:text-xl">
                        {weather.wind.speed}
                        <span className="ml-1 text-xs font-normal text-slate-400">
                          m/s
                        </span>
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Pressure
                      </p>
                      <p className="mt-1 text-lg font-semibold text-white sm:text-xl">
                        {weather.main.pressure}
                        <span className="ml-1 text-xs font-normal text-slate-400">
                          hPa
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <section>
                <section className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#111d31] via-[#0c1729] to-[#111126] p-5 shadow-xl sm:p-7 mt-6">
                  {/* Atmospheric glow */}
                  <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-cyan-400/[0.07] blur-3xl"></div>

                  <div className="relative z-10">
                    {/* Section heading */}
                    <div className="mb-6">
                      <p className="text-[10px] font-semibold tracking-[0.25em] text-cyan-300/80">
                        THE HOURS AHEAD
                      </p>
                      <h2 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                        Next 24 Hours
                      </h2>
                      <p className="mt-1 text-xs text-slate-500">
                        Weather conditions every 3 hours
                      </p>
                    </div>

                    {/* Forecast cards */}
                    <div className="flex gap-3 overflow-x-auto pb-3">
                      {forecast &&
                        forecast.map((item) => {
                         const localHour = new Date(
  (item.dt + timezoneOffset) * 1000
).getUTCHours();
                  
                          return (
                            <div
                              key={item.dt}
                              className="flex min-w-[115px] shrink-0 flex-col items-center rounded-2xl border border-white/[0.07] bg-white/[0.035] px-4 py-4 transition duration-300 hover:border-cyan-300/30 hover:bg-cyan-300/[0.06] sm:min-w-[130px]"
                            >
                              <p className="text-xs font-medium text-slate-400">
                            {new Date(
  Date.UTC(2000, 0, 1, localHour)
).toLocaleTimeString("en-US", {
  hour: "numeric",
  hour12: true,
  timeZone: "UTC",
})}
                              </p>

                              <img
                                src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                                alt={item.weather[0].description}
                                className="my-3 h-16 w-16 object-contain"
                              />

                              <p className="text-xl font-semibold text-white">
                                {Math.round(item.main.temp)}°
                              </p>

                              <p className="mt-1 max-w-full truncate text-center text-[10px] capitalize text-slate-400">
                                {item.weather[0].description}
                              </p>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </section>
              </section>
            </>
          ) : error ? (
            <div className="rounded-3xl border border-red-400/20 bg-red-400/[0.04] p-8">
              <p className="text-sm text-red-300">{error}</p>
            </div>
          ) : (
            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950 px-6 py-16 text-left sm:px-10 lg:py-24">
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-400">
                YOUR WEATHER STARTS HERE
              </p>

              <h2 className="mt-5 max-w-2xl text-3xl font-light leading-tight text-white sm:text-5xl">
                Every sky tells a story.
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-400">
                Search for a city to explore its current atmospheric conditions.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
export default App;
