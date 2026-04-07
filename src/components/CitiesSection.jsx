import { useState } from "react";
import { cityImg } from "../data/countryData";
import CityGlobeModal from "./CityGlobeModal";

export default function CitiesSection({ cities, theme, countryName }) {
  const [selected, setSelected] = useState(null);

  return (
    <div>
      <p className="text-xs tracking-widest uppercase mb-3" style={{ color: "rgba(255,255,255,0.45)" }}>
        🏙️ Cities — click for globe view
      </p>

      <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(145px, 1fr))" }}>
        {cities.map((city, i) => (
          <div
            key={i}
            className="city-tile rounded-2xl overflow-hidden h-28 border"
            onClick={() => setSelected(city)}
            style={{ borderColor: `${theme.accent}25`, background: "#111" }}
          >
            <img
              src={cityImg(city.q)}
              alt={city.name}
              loading="lazy"
              className="w-full h-full object-cover block"
              onError={(e) => { e.target.style.opacity = 0; }}
            />
            {/* Gradient overlay */}
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 55%)" }}
            />
            {/* Globe hint on hover */}
            <div
              className="globe-hint absolute inset-0 flex items-center justify-center transition-opacity duration-200"
              style={{ opacity: 0, background: `${theme.accent}22` }}
            >
              <span className="text-3xl">🌐</span>
            </div>
            {/* City label */}
            <div className="absolute bottom-0 left-0 right-0 p-2">
              <p className="text-sm font-bold text-white leading-tight">{city.name}</p>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <CityGlobeModal
          city={selected}
          theme={theme}
          countryName={countryName}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
