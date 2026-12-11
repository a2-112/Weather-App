import { memo } from "react";

function CurrentWeather ({weather, getIcon,getBg}){
return (
              <div
                className={`relative isolate overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br ${getBg[weather.weather[0].icon] || "from-[#111d31] via-[#0c1729] to-[#111126]"} p-4 sm:p-6 lg:p-8`}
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
                        src={getIcon(weather.weather[0].icon)}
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
)
}
export default memo(CurrentWeather)