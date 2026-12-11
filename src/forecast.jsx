import { memo } from "react";
function CityForecast({forecast, timezone, getIcon}) {
return (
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
                        const iconResult = getIcon(item.weather[0].icon);

                        const localHour = new Date(
                          (item.dt + timezone) * 1000,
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
)
}
export default memo(CityForecast)