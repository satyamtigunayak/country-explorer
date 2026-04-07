import { cityImg } from "../data/countryData";

export default function CityGlobeModal({ city, theme, countryName, onClose }) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-5"
      style={{ background: "rgba(0,0,0,0.88)", backdropFilter: "blur(14px)" }}
    >
      <div
        className="animate-globe-pop w-full max-w-xl rounded-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{
          border: `2px solid ${theme.accent}70`,
          boxShadow: `0 0 0 1px ${theme.accent}20, 0 0 60px ${theme.accent}35, 0 40px 80px rgba(0,0,0,0.9)`,
        }}
      >
        {/* Radial glow background */}
        <div
          style={{
            background: `radial-gradient(circle at 50% 0%, ${theme.accent}25 0%, #0a0a0a 65%)`,
            paddingBottom: "24px",
          }}
        >
          {/* Image with overlays */}
          <div className="animate-float relative h-72">
            <img
              src={cityImg(city.q)}
              alt={city.name}
              className="w-full h-full object-cover block"
            />
            {/* Bottom gradient */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.1) 50%, transparent 100%)",
              }}
            />
            {/* Globe SVG Meridians */}
            <svg
              viewBox="0 0 540 300"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ opacity: 0.18 }}
            >
              <ellipse cx="270" cy="150" rx="80"  ry="145" fill="none" stroke={theme.accent} strokeWidth="1.5" />
              <ellipse cx="270" cy="150" rx="160" ry="145" fill="none" stroke={theme.accent} strokeWidth="1" />
              <ellipse cx="270" cy="150" rx="240" ry="145" fill="none" stroke={theme.accent} strokeWidth="0.8" />
              <line x1="0" y1="75"  x2="540" y2="75"  stroke={theme.accent} strokeWidth="0.8" />
              <line x1="0" y1="150" x2="540" y2="150" stroke={theme.accent} strokeWidth="1.2" />
              <line x1="0" y1="225" x2="540" y2="225" stroke={theme.accent} strokeWidth="0.8" />
            </svg>

            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center text-white text-lg cursor-pointer border-none"
              style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }}
            >
              ✕
            </button>

            {/* Country badge */}
            <div
              className="absolute top-3.5 left-3.5 px-3 py-1.5 rounded-full text-xs text-white font-bold tracking-wide"
              style={{ background: `${theme.accent}cc` }}
            >
              {countryName}
            </div>

            {/* City name */}
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="flex items-center gap-2.5 mb-1">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: theme.accent,
                    boxShadow: `0 0 10px ${theme.accent}`,
                  }}
                />
                <span className="text-xs tracking-widest uppercase text-white/55">City Explorer</span>
              </div>
              <div
                className="font-display text-4xl font-extrabold text-white leading-tight"
                style={{ textShadow: `0 0 40px ${theme.accent}60` }}
              >
                {city.name}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2.5 px-6 pt-4 flex-wrap">
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(city.name + " " + countryName + " travel guide tourism")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-bold text-white no-underline"
              style={{ background: theme.accent }}
            >
              🌐 Explore City
            </a>
            <a
              href={`https://www.google.com/maps/search/${encodeURIComponent(city.name + " " + countryName)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm text-white no-underline border border-white/20"
              style={{ background: "rgba(255,255,255,0.08)" }}
            >
              📍 Google Maps
            </a>
            <a
              href={`https://en.wikipedia.org/wiki/${encodeURIComponent(city.name)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm text-white no-underline border border-white/20"
              style={{ background: "rgba(255,255,255,0.08)" }}
            >
              📖 Wikipedia
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
