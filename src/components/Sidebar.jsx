import { CURRENCY_LIST, COUNTRY_DATA } from "../data/countryData";

export default function Sidebar({ selected, setSelected, theme }) {
  return (
    <div
      className="rounded-3xl p-2.5 sticky top-4 backdrop-blur-xl"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <p className="text-xs tracking-widest uppercase pl-1 mb-2" style={{ color: "rgba(255,255,255,0.3)" }}>
        Currencies
      </p>

      <div className="flex flex-col gap-1 overflow-y-auto" style={{ maxHeight: "82vh" }}>
        {CURRENCY_LIST.map((curr) => {
          const c = COUNTRY_DATA[curr];
          const isActive = selected === curr;
          return (
            <button
              key={curr}
              onClick={() => setSelected(curr)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-none cursor-pointer text-left w-full font-body transition-all duration-200"
              style={{
                background: isActive ? `${theme.accent}16` : "transparent",
                border: isActive ? `1.5px solid ${theme.accent}` : "1.5px solid transparent",
                color: "#fff",
              }}
            >
              <img
                src={`https://flagsapi.com/${c.code}/flat/32.png`}
                alt={c.name}
                className="w-7 rounded flex-shrink-0"
                style={{ height: 18, objectFit: "cover" }}
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-xs m-0">{curr}</p>
                <p
                  className="text-xs m-0 truncate"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  {c.name}
                </p>
              </div>
              <span className="text-base">{c.emoji}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
