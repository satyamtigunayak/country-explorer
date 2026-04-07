import { useState } from "react";
import { COUNTRY_DATA } from "../data/countryData";
import CitiesSection from "./CitiesSection";
import { PlacesSection, HistorySection, FoodSection, CultureSection, FlightsSection } from "./InfoSections";

const TABS = [
  { k: "cities",  l: "🏙️ Cities"  },
  { k: "places",  l: "🏛️ Places"  },
  { k: "history", l: "📜 History" },
  { k: "food",    l: "🍽️ Food"    },
  { k: "culture", l: "🎭 Culture" },
  { k: "flights", l: "✈️ Flights" },
];

function Tab({ label, active, onClick, accent }) {
  return (
    <button
      onClick={onClick}
      className="px-4 py-1.5 rounded-full border-none cursor-pointer font-body text-sm transition-all duration-200"
      style={{
        fontWeight: active ? 700 : 400,
        background: active ? accent : "rgba(255,255,255,0.07)",
        color: active ? "#fff" : "rgba(255,255,255,0.55)",
      }}
    >
      {label}
    </button>
  );
}

export default function CountryPanel({ curr, theme }) {
  const [tab, setTab] = useState("cities");
  const d = COUNTRY_DATA[curr];

  return (
    <div
      className="rounded-3xl overflow-hidden mt-4"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      {/* Panel header */}
      <div
        className="px-6 pt-5 pb-4 border-b"
        style={{
          background: `linear-gradient(135deg, ${theme.accent}18, ${theme.secondary}0e)`,
          borderColor: "rgba(255,255,255,0.07)",
        }}
      >
        <div className="flex items-center gap-4 mb-4">
          <img
            src={`https://flagsapi.com/${d.code}/flat/64.png`}
            alt={d.name}
            className="w-14 rounded-md object-cover"
            style={{ height: 40, boxShadow: `0 4px 20px ${theme.accent}45` }}
          />
          <div>
            <h2 className="font-display text-2xl font-extrabold text-white m-0">
              {d.name} {d.emoji}
            </h2>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>
              Capital: {d.capital} · {curr}
            </p>
          </div>
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {TABS.map((t) => (
            <Tab
              key={t.k}
              label={t.l}
              active={tab === t.k}
              onClick={() => setTab(t.k)}
              accent={theme.accent}
            />
          ))}
        </div>
      </div>

      {/* Panel content */}
      <div className="p-6">
        {tab === "cities"  && <CitiesSection  cities={d.cities}   theme={theme} countryName={d.name} />}
        {tab === "places"  && <PlacesSection  places={d.places}   theme={theme} />}
        {tab === "history" && <HistorySection history={d.history} theme={theme} />}
        {tab === "food"    && <FoodSection    food={d.food}       theme={theme} />}
        {tab === "culture" && <CultureSection culture={d.culture} theme={theme} />}
        {tab === "flights" && <FlightsSection flights={d.flights} theme={theme} countryName={d.name} />}
      </div>
    </div>
  );
}
