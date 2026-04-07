// ─── PlacesSection ───────────────────────────────────────────────────────────
export function PlacesSection({ places, theme }) {
  return (
    <div>
      <p className="text-xs tracking-widest uppercase mb-3" style={{ color: "rgba(255,255,255,0.45)" }}>
        🏛️ Famous Places
      </p>
      <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))" }}>
        {places.map((p, i) => (
          <div
            key={i}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm text-white border"
            style={{ background: `${theme.accent}10`, borderColor: `${theme.accent}25` }}
          >
            <span className="text-xs flex-shrink-0" style={{ color: theme.accent }}>◆</span>
            {p}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── HistorySection ───────────────────────────────────────────────────────────
export function HistorySection({ history, theme }) {
  return (
    <div>
      <p className="text-xs tracking-widest uppercase mb-3" style={{ color: "rgba(255,255,255,0.45)" }}>
        📜 Country History
      </p>
      <div
        className="px-6 py-5 rounded-2xl text-sm leading-relaxed border-l-4"
        style={{
          background: `${theme.accent}0e`,
          borderColor: theme.accent,
          border: `1px solid ${theme.accent}28`,
          borderLeft: `4px solid ${theme.accent}`,
          color: "rgba(255,255,255,0.87)",
          lineHeight: 1.9,
          fontSize: 15,
        }}
      >
        {history}
      </div>
    </div>
  );
}

// ─── FoodSection ─────────────────────────────────────────────────────────────
export function FoodSection({ food, theme }) {
  return (
    <div>
      <p className="text-xs tracking-widest uppercase mb-3" style={{ color: "rgba(255,255,255,0.45)" }}>
        🍽️ Iconic Dishes
      </p>
      <div className="flex flex-wrap gap-2.5">
        {food.map((d, i) => (
          <div
            key={i}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white border"
            style={{ background: `${theme.accent}18`, borderColor: `${theme.accent}38` }}
          >
            {d}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── CultureSection ───────────────────────────────────────────────────────────
export function CultureSection({ culture, theme }) {
  return (
    <div>
      <p className="text-xs tracking-widest uppercase mb-3" style={{ color: "rgba(255,255,255,0.45)" }}>
        🎭 Culture & Heritage
      </p>
      <div
        className="px-6 py-5 rounded-2xl border-l-4"
        style={{
          background: `${theme.secondary}10`,
          border: `1px solid ${theme.secondary}30`,
          borderLeft: `4px solid ${theme.secondary}`,
          color: "rgba(255,255,255,0.87)",
          lineHeight: 1.9,
          fontSize: 15,
        }}
      >
        {culture}
      </div>
    </div>
  );
}

// ─── FlightsSection ───────────────────────────────────────────────────────────
export function FlightsSection({ flights, theme, countryName }) {
  return (
    <div>
      <p className="text-xs tracking-widest uppercase mb-3" style={{ color: "rgba(255,255,255,0.45)" }}>
        ✈️ Airports & Airlines — {countryName}
      </p>
      <div className="flex flex-col gap-3">
        {flights.map((f, i) => (
          <div
            key={i}
            className="px-5 py-4 rounded-2xl border"
            style={{ background: "rgba(255,255,255,0.04)", borderColor: `${theme.accent}30` }}
          >
            <div className="flex items-center gap-2 font-bold text-sm text-white mb-2.5">
              <span>🛫</span>
              {f.hub}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {f.airlines.map((a, j) => (
                <span
                  key={j}
                  className="px-3.5 py-1 rounded-full text-sm text-white border"
                  style={{ background: `${theme.accent}18`, borderColor: `${theme.accent}35` }}
                >
                  {a}
                </span>
              ))}
            </div>
          </div>
        ))}
        <div
          className="px-4 py-3 rounded-xl text-sm border"
          style={{
            background: "rgba(255,255,255,0.04)",
            borderColor: "rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.5)",
            lineHeight: 1.7,
          }}
        >
          💡 From India: Search on Google Flights, Skyscanner, or MakeMyTrip. Best hubs: DEL, BOM, BLR. Book 6–8 weeks ahead.
        </div>
      </div>
    </div>
  );
}
