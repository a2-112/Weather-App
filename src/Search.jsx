function SearchBar({onCityChange, search,cityVal}) {
    
return(
        <section className="w-full max-w-2xl rounded-2xl border border-white/10 bg-white/[0.035] p-3 shadow-xl shadow-black/20 backdrop-blur-xl">
          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={search}
          >
            <input
              type="text"
              aria-label="Search for a city"
              placeholder="Search a city..."
              name="city"
              value={cityVal}
               onChange={(e) => onCityChange(e.target.value)}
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
)
}
export default SearchBar