import { useState } from "react";
import { COUNTRY_DATA } from "./data/countryData";
import Sidebar from "./components/Sidebar";
import CurrencyConverter from "./components/CurrencyConverter";
import CountryPanel from "./components/CountryPanel";

export default function App() {
  const [selected, setSelected] = useState("USD");
  const theme = COUNTRY_DATA[selected].theme;

  return (
    <div
      className="min-h-screen text-white font-body"
      style={{
        background: theme.bg,
        transition: "background 0.9s ease",
      }}
    >
      <div className="max-w-screen-xl mx-auto px-4">

        {/* ── Header ── */}
        <header className="text-center py-9">
          <div
            className="inline-block px-4 py-1 rounded-full mb-3 text-xs tracking-widest uppercase border"
            style={{
              background: `${theme.accent}1e`,
              borderColor: `${theme.accent}45`,
              color: theme.accent,
            }}
          >
            World Currency & Culture Explorer
          </div>

          <h1
            className="font-display font-extrabold m-0 leading-tight"
            style={{
              fontSize: "clamp(24px, 4vw, 48px)",
              background: `linear-gradient(135deg, #fff 40%, ${theme.accent})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              transition: "all 0.6s",
            }}
          >
            Discover the World
          </h1>

          <p className="mt-2 text-sm" style={{ color: "rgba(255,255,255,0.38)" }}>
            Live exchange rates · Country history · 20 cities with photos · Culture · Flights
          </p>
        </header>

        {/* ── Main Layout ── */}
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: "250px 1fr", alignItems: "start" }}
        >
          {/* Sidebar */}
          <Sidebar selected={selected} setSelected={setSelected} theme={theme} />

          {/* Right Column */}
          <div>
            <CurrencyConverter theme={theme} />
            <CountryPanel curr={selected} theme={theme} />
          </div>
        </div>

        {/* ── Footer ── */}
        <footer
          className="text-center py-8 text-xs mt-9 border-t"
          style={{
            color: "rgba(139, 219, 34, 0.18)",
            borderColor: "rgba(230, 213, 213, 0.06)",
          }}
        >
        THANK YOU COME AGAIN 
        </footer>

      </div>
    </div>
  );
}
