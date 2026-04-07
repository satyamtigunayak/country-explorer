import { useState, useEffect, useCallback } from "react";
import { CURRENCY_LIST, COUNTRY_DATA, BASE_URL } from "../data/countryData";

function FlagSelect({ label, val, onChange, theme }) {
  return (
    <div className="flex-1" style={{ minWidth: 160 }}>
      <p className="text-xs tracking-widest uppercase mb-1.5" style={{ color: "rgba(255,255,255,0.4)" }}>
        {label}
      </p>
      <div className="relative">
        <img
          src={`https://flagsapi.com/${COUNTRY_DATA[val].code}/flat/32.png`}
          alt=""
          className="absolute left-3 top-1/2 -translate-y-1/2 w-6 rounded z-10"
          style={{ height: 15, objectFit: "cover" }}
        />
        <select
          value={val}
          onChange={(e) => onChange(e.target.value)}
          className="w-full py-3 pr-3 rounded-xl text-white text-sm cursor-pointer font-body appearance-none"
          style={{
            paddingLeft: 44,
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.13)",
            boxSizing: "border-box",
          }}
        >
          {CURRENCY_LIST.map((c) => (
            <option key={c} value={c}>
              {c} — {COUNTRY_DATA[c].name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default function CurrencyConverter({ theme }) {
  const [fromCurr, setFromCurr] = useState("USD");
  const [toCurr, setToCurr]     = useState("INR");
  const [amount, setAmount]     = useState("1");
  const [rate, setRate]         = useState(null);
  const [loading, setLoading]   = useState(false);

  const fetchRate = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(`${BASE_URL}/${fromCurr.toLowerCase()}.json`);
      const data = await res.json();
      setRate(data[fromCurr.toLowerCase()][toCurr.toLowerCase()]);
    } catch {
      setRate(null);
    } finally {
      setLoading(false);
    }
  }, [fromCurr, toCurr]);

  useEffect(() => { fetchRate(); }, [fetchRate]);

  const converted = rate
    ? (parseFloat(amount || 1) * rate).toFixed(2)
    : null;

  return (
    <div
      className="rounded-2xl p-6 backdrop-blur-xl"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.09)",
      }}
    >
      {/* Currency selects */}
      <div className="flex gap-3 mb-3.5 flex-wrap items-end">
        <FlagSelect label="From" val={fromCurr} onChange={setFromCurr} theme={theme} />
        <div className="text-xl pb-2.5" style={{ color: theme.accent }}>⇄</div>
        <FlagSelect label="To"   val={toCurr}   onChange={setToCurr}   theme={theme} />
      </div>

      {/* Amount input + convert button */}
      <div className="flex gap-2.5">
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="flex-1 px-4 py-3 rounded-xl text-white text-lg font-bold font-body"
          style={{
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.13)",
          }}
        />
        <button
          onClick={fetchRate}
          className="px-5 py-3 rounded-xl text-white font-extrabold text-sm cursor-pointer border-none font-body"
          style={{ background: theme.accent }}
        >
          Convert
        </button>
      </div>

      {/* Result */}
      <div
        className="mt-3 px-4 py-3 rounded-xl text-xl font-extrabold border"
        style={{
          background: `${theme.accent}16`,
          borderColor: `${theme.accent}38`,
          color: theme.accent,
        }}
      >
        {loading
          ? "Fetching…"
          : converted
          ? `${parseFloat(amount || 1).toLocaleString()} ${fromCurr} = ${converted} ${toCurr}`
          : "Rate unavailable"}
      </div>

      {/* Small rate label */}
      {rate && !loading && (
        <p className="text-xs text-right mt-1.5" style={{ color: "rgba(255,255,255,0.3)" }}>
          1 {fromCurr} = {rate.toFixed(6)} {toCurr}
        </p>
      )}
    </div>
  );
}
