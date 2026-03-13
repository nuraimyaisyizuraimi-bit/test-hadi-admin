"use client";

import { useState } from "react";

type Props = {
  onSelect: (lat: string, lng: string, address: string) => void;
};

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

type SearchResult = {
  id: string;
  place_name: string;
  center: [number, number];
};

export default function MosqueLocationSearch({ onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;

    try {
      setLoading(true);

      const res = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
          query
        )}.json?access_token=${MAPBOX_TOKEN}&limit=5&country=MY`
      );

      const data = await res.json();
      setResults(data?.features || []);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search mosque location or address"
          className="w-full rounded-lg border border-slate-300 px-4 py-3"
        />
        <button
          type="button"
          onClick={handleSearch}
          className="rounded-lg bg-slate-900 px-4 py-3 text-white"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {results.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white">
          {results.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                onSelect(
                  String(item.center[1]),
                  String(item.center[0]),
                  item.place_name
                )
              }
              className="block w-full border-b px-4 py-3 text-left text-sm hover:bg-slate-50"
            >
              {item.place_name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}