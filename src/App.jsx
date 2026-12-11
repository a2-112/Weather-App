import { useState, useEffect, useRef } from "react";
import sunIcon from "./assets/weather/sun.svg";
import moonIcon from "./assets/weather/moon.svg";
import cloudIcon from "./assets/weather/cloud.svg";
import rainIcon from "./assets/weather/rain.svg";
import thunderIcon from "./assets/weather/thunder.svg";
import unknownIcon from "./assets/weather/unknown.svg";
import partlyCloudy from "./assets/weather/partlyCloudy.svg";
import overcast from "./assets/weather/overcast.svg";
import snowIcon from "./assets/weather/snow.svg";
import mistIcon from "./assets/weather/mist.svg";
import axios from "axios";
import SearchBar from "./Search.jsx";
import CurrentWeather from "./Current.jsx";
import CityForecast from "./forecast.jsx";
import { MapPin } from "lucide-react"

const API_URL = "https://api.openweathermap.org/data/2.5/weather";
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

const weatherIcons = {
  "01": sunIcon,
  "02": partlyCloudy,
  "03": cloudIcon,
  "04": overcast,
  "09": rainIcon,
  10: rainIcon,
  11: thunderIcon,
  13:snowIcon,
  50:mistIcon,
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

  // const handleValue = (e) => {
  //   setCity(e.target.value);
  // };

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

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    if (!location) return;

    const controller = new AbortController();
    controllerRef.current = controller;

    const userWeather = async () => {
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
        setError(
          "Unable to fetch weather for your location. Please try again.",
        );
      } finally {
        if (controllerRef.current === controller) setLoading(false);
      }
    };
    setError("");
    setLoading(true);
    userWeather();

    return () => {
      controller.abort();

      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    };
  }, [location]);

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

          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
            REAL-TIME ATMOSPHERIC DATA
          </p>
        </header>

        {/* SEARCH */}
        <SearchBar onCityChange={setCity} search={handleSearch} cityVal={city} />

        {/* WEATHER AREA */}
        <section className="w-full">
          {loading ? (
       
<div
  aria-busy="true"
  className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch"
>
  {/* Current weather skeleton */}
  <div className="animate-pulse rounded-3xl border border-white/10 bg-gradient-to-br from-[#111d31] via-[#0c1729] to-[#111126] p-4 sm:p-6 lg:p-8">
    {/* Location and conditions */}
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-3">
        <div className="h-3 w-36 rounded bg-slate-700" />
        <div className="h-9 w-48 rounded bg-slate-700" />
        <div className="h-4 w-32 rounded bg-slate-700" />
      </div>
      <div className="h-9 w-24 rounded-full bg-slate-700" />
    </div>

    {/* Temperature and icon */}
    <div className="my-5 flex items-center justify-between gap-4 sm:my-7 lg:my-10">
      <div className="space-y-4">
        <div className="h-20 w-36 rounded-xl bg-slate-700 sm:h-24 sm:w-44" />
        <div className="h-3 w-32 rounded bg-slate-700" />
      </div>

      <div className="h-24 w-24 rounded-full bg-slate-700 sm:h-32 sm:w-32 lg:h-40 lg:w-40" />
    </div>

    {/* Weather metrics */}
    <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-5 sm:gap-5 lg:pt-6">
      {[1, 2, 3].map((item) => (
        <div key={item} className="space-y-3">
          <div className="h-3 w-16 rounded bg-slate-700" />
          <div className="h-7 w-14 rounded bg-slate-700" />
        </div>
      ))}
    </div>
  </div>

  {/* Forecast skeleton */}
  <div className="animate-pulse rounded-3xl border border-white/10 bg-gradient-to-br from-[#111d31] via-[#0c1729] to-[#111126] p-5 shadow-xl sm:p-6">
    {/* Forecast heading */}
    <div className="mb-6 space-y-3">
      <div className="h-3 w-36 rounded bg-slate-700" />
      <div className="h-7 w-48 rounded bg-slate-700" />
      <div className="h-3 w-44 rounded bg-slate-700" />
    </div>

    {/* Forecast cards */}
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
        <div
          key={item}
          className="flex min-w-0 flex-col items-center rounded-2xl border border-white/[0.07] bg-white/[0.035] px-3 py-4"
        >
          <div className="h-3 w-12 rounded bg-slate-700" />
          <div className="my-3 h-14 w-14 rounded-full bg-slate-700" />
          <div className="h-6 w-12 rounded bg-slate-700" />
          <div className="mt-2 h-3 w-20 max-w-full rounded bg-slate-700" />
        </div>
      ))}
    </div>
  </div>
</div>

          ) : weather ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
              <CurrentWeather
                weather={weather}
                getIcon={getWeatherIcon}
                getBg={weatherBackgrounds}
              />

              <CityForecast
                forecast={forecast}
                timezone={timezoneOffset}
                getIcon={getWeatherIcon}
              />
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

  {error && (
    <div className="mt-8 flex max-w-lg items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4">
      <div className="mt-0.5 text-amber-400">
        <MapPin size={18} />
      </div>

      <div>
        <p className="text-sm font-medium text-amber-300">
          Location access unavailable
        </p>

        <p className="mt-1 text-xs leading-6 text-slate-400">
          You can still explore the weather by searching for a city.
        </p>
      </div>
    </div>
  )}
  </div>
  )}
        </section>
      </main>
    </div>
  );
}
export default App;
