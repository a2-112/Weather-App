import { useState, useEffect, useRef } from "react";
import sunIcon from "./assets/weather/sun.svg";
import moonIcon from "./assets/weather/moon.svg";
import cloudIcon from "./assets/weather/cloud.svg";
import rainIcon from "./assets/weather/rain.svg";
import thunderIcon from "./assets/weather/thunder.svg";
import unknownIcon from "./assets/weather/unknown.svg";
import partlyCloudy from "./assets/weather/partlyCloudy.svg";
import overcast from "./assets/weather/overcast.svg";
import axios from "axios";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [location, setLocation] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [timezoneOffset, setTimezoneOffset] = useState(0);
  const controllerRef = useRef(null);
  const requestIdRef = useRef(0);

  const API_URL = "https://api.openweathermap.org/data/2.5/weather";
  const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
  const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

  const handleValue = (e) => {
    setCity(e.target.value);
  };

  const getWeatherData = async (latitude, longitude, signal) => {
    const [weatherResponse, forecastWeather] = await Promise.all([
      axios.get(API_URL, {
        params: {
          lat: latitude,
          lon: longitude,
          appid: API_KEY,
          units: "metric",
        },
        signal: signal,
      }),
      axios.get(FORECAST_URL, {
        params: {
          lat: latitude,
          lon: longitude,
          appid: API_KEY,
          units: "metric",
        },
        signal: signal,
      }),
    ]);
    return {
      weatherData: weatherResponse.data,
      forecastData: forecastWeather.data,
    };
  };

  const fetchWeather = async () => {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    const controller = new AbortController();
    setError("");
    setLoading(true);
    controllerRef.current = controller;

    try {
      const response = await axios.get(GEO_URL, {
        params: {
          name: city,
          count: 5,
          language: "en",
        },
        signal: controller.signal,
      });
      const coordinates = response.data.results;
      if (!coordinates?.length) {
        setError("Location not found. Try another place.");
        return;
      }
      const dataResult = await getWeatherData(
        coordinates[0].latitude,
        coordinates[0].longitude,
        controller.signal,
      );

      setWeather(dataResult.weatherData);
      setTimezoneOffset(dataResult.forecastData.city.timezone);
      const nextForecast = dataResult.forecastData.list
        .filter((item) => item.dt * 1000 > Date.now())
        .slice(0, 8);
      setForecast(nextForecast);
    } catch (error) {
      if (axios.isCancel(error)) return;
      if (error.response?.status === 404) {
        setError("City not found");
      } else if (error.response?.status === 401) {
        setError("Invalid API key");
      } else if (error.response?.status === 429) {
        setError("Too many requests");
      } else if (error.request) {
        setError("Request was sent, but no response was received");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      if (controllerRef.current === controller) setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    requestIdRef.current += 1;
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    if (!city.trim()) {
      setError("Please enter a city name.");
      setLoading(false);
    } else {
      setError("");
      setWeather(null);
      setForecast(null);
      fetchWeather();
    }
  };

  const getUserLocation = () => {
    requestIdRef.current += 1;
    const counter = requestIdRef.current;
    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (counter !== requestIdRef.current) return;
        setLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      (error) => {
        if (counter !== requestIdRef.current) return;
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
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    const controller = new AbortController();
    controllerRef.current = controller;
    try {
      const dataResult = await getWeatherData(
        location.lat,
        location.lon,
        controller.signal,
      );
      setWeather(dataResult.weatherData);
      setTimezoneOffset(dataResult.forecastData.city.timezone);
      const weatherList = dataResult.forecastData.list
        .filter((item) => item.dt * 1000 > Date.now())
        .slice(0, 8);
      setForecast(weatherList);
    } catch (error) {
      if (axios.isCancel(error)) return;
      setError("Unable to fetch weather for your location. Please try again.");
    } finally {
      if (controllerRef.current === controller) setLoading(false);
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

  const weatherIcons = {
    "01": sunIcon,
    "02": partlyCloudy,
    "03": cloudIcon,
    "04": overcast,
    "09": rainIcon,
    10: rainIcon,
    11: thunderIcon,
  };

  const weatherBackgrounds = {
    "01d": "from-[#3b321e] via-[#17263a] to-[#111126]",
    "01n": "from-[#17152e] via-[#10182c] to-[#080e1b]",
    "02d": "from-[#253c50] via-[#17283c] to-[#111827]",
    "04d": "from-[#303b49] via-[#1b2737] to-[#101827]",
    "09d": "from-[#102d46] via-[#102238] to-[#0b1222]",
    "11d": "from-[#292044] via-[#17172f] to-[#080e1b]",
    "02n": "from-[#1b2940] via-[#111c31] to-[#080e1b]",
    "04n": "from-[#202b3a] via-[#141e30] to-[#080e1b]",
    "09n": "from-[#10243a] via-[#101a2c] to-[#080e1b]",
    "11n": "from-[#241b3b] via-[#15152d] to-[#080e1b]",
  };

  const getWeatherIcon = (iconCode) => {
    const conditionCode = iconCode.slice(0, 2);
    const isNight = iconCode.endsWith("n");
    const customIcon =
      conditionCode === "01" && isNight
        ? moonIcon
        : weatherIcons[conditionCode] || unknownIcon;
    return customIcon;
  };

  return (
    <div className="min-h-screen bg-[#080e1b] px-4 py-8 text-white sm:px-6 lg:px-10 lg:py-12 ">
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
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
              <div
                className={`relative isolate overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br ${weatherBackgrounds[weather.weather[0].icon] || "from-[#111d31] via-[#0c1729] to-[#111126]"} p-4 sm:p-6 lg:p-8`}
              >
                {/* Atmospheric glow */}
                <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

                <div className="relative z-10">
                  {/* Location and conditions */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.25em] text-cyan-300/80">
                        CURRENT CONDITIONS
                      </p>

                      <h2 className="mt-3 text-2xl font-semibold text-white sm:text-3xl">
                        {weather.name}
                      </h2>

                      <p className="mt-1 text-sm capitalize text-slate-400">
                        {weather.weather[0].description}
                      </p>
                    </div>

                    <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
                      <span className="text-[10px] font-medium tracking-wider text-slate-300">
                        LIVE WEATHER
                      </span>
                    </div>
                  </div>

                  {/* Main temperature display */}
                  <div className="my-5 flex items-center justify-between gap-2 sm:my-7 sm:gap-4 lg:my-10">
                    <div className="text-6xl sm:text-7xl lg:text-8xl">
                      <p className="text-7xl font-light tracking-tighter text-white sm:text-8xl lg:text-9xl">
                        {Math.round(weather.main.temp)}°
                      </p>

                      <p className="mt-3 text-xs font-medium tracking-[0.18em] text-slate-400">
                        FEELS LIKE{" "}
                        {Math.round(
                          weather.main.feels_like ?? weather.main.temp,
                        )}
                        °C
                      </p>
                    </div>

                    <div className="relative flex items-center justify-center h-24 w-24 sm:h-32 sm:w-32 lg:h-40 lg:w-40">
                      <div className="absolute inset-2 rounded-full bg-white/[0.035] blur-2xl" />

                      <img
                        src={getWeatherIcon(weather.weather[0].icon)}
                        alt={weather.weather[0].description}
                        className="relative h-full w-full object-contain drop-shadow-[0_0_25px_rgba(125,211,252,0.15)]"
                      />
                    </div>
                  </div>

                  {/* Weather metrics */}
                  <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-5 sm:gap-5 lg:pt-6">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Humidity
                      </p>
                      <p className="mt-2 text-lg font-semibold text-white sm:text-2xl">
                        {weather.main.humidity}%
                      </p>
                    </div>

                    <div className="min-w-0 border-x border-white/10 px-3 sm:px-5">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Wind speed
                      </p>
                      <p className="mt-2 text-lg font-semibold text-white sm:text-2xl">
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
                      <p className="mt-2 text-lg font-semibold text-white sm:text-2xl">
                        {weather.main.pressure}
                        <span className="ml-1 text-xs font-normal text-slate-400">
                          hPa
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <section className="relative isolate mt-6 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#111d31] via-[#0c1729] to-[#111126] p-5 shadow-xl sm:p-6 lg:mt-0">
                {/* Atmospheric accent */}
                <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-cyan-400/[0.07] blur-3xl" />

                <div className="relative z-10">
                  {/* Heading */}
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
                  <div className="flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory sm:gap-4 lg:grid lg:grid-cols-2 lg:overflow-visible xl:grid-cols-4">
                    {forecast &&
                      forecast.map((item) => {
                        const iconResult = getWeatherIcon(item.weather[0].icon);

                        const localHour = new Date(
                          (item.dt + timezoneOffset) * 1000,
                        ).getUTCHours();

                        return (
                          <div
                            key={item.dt}
                            className="flex min-w-[115px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.035] px-3 py-4 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/30 hover:bg-cyan-300/[0.06] lg:min-w-0"
                          >
                            <p className="text-xs font-medium text-slate-400">
                              {new Date(
                                Date.UTC(2000, 0, 1, localHour),
                              ).toLocaleTimeString("en-US", {
                                hour: "numeric",
                                hour12: true,
                                timeZone: "UTC",
                              })}
                            </p>

                            <img
                              src={iconResult}
                              alt={item.weather[0].description}
                              className="my-3 h-14 w-14 object-contain sm:h-16 sm:w-16"
                            />

                            <p className="text-xl font-semibold text-white">
                              {Math.round(item.main.temp)}°
                            </p>

                            <p className="mt-1 w-full truncate text-center text-[10px] capitalize text-slate-400">
                              {item.weather[0].description}
                            </p>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </section>
            </div>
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
