"use client";

import { useState } from "react";
import Map, { Marker, NavigationControl } from "react-map-gl/mapbox";
import type { MapLayerMouseEvent, ViewStateChangeEvent } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";

type Props = {
  latitude: string;
  longitude: string;
  onChange: (lat: string, lng: string, address?: string) => void;
};

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

export default function MosqueMapPicker({
  latitude,
  longitude,
  onChange,
}: Props) {
  const [viewState, setViewState] = useState({
    latitude: latitude ? Number(latitude) : 3.139,
    longitude: longitude ? Number(longitude) : 101.6869,
    zoom: 10,
  });

  const markerLat = latitude ? Number(latitude) : null;
  const markerLng = longitude ? Number(longitude) : null;

  const handleMapClick = async (event: MapLayerMouseEvent) => {
    const lat = event.lngLat.lat;
    const lng = event.lngLat.lng;

    let resolvedAddress = "";

    try {
      const res = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}`
      );
      const data = await res.json();
      resolvedAddress = data?.features?.[0]?.place_name || "";
    } catch (error) {
      console.error("Reverse geocoding failed:", error);
    }

    onChange(String(lat), String(lng), resolvedAddress);
  };

  return (
    <div className="space-y-3">
      <div className="h-[350px] overflow-hidden rounded-2xl border border-slate-300">
        <Map
          {...viewState}
          onMove={(evt: ViewStateChangeEvent) => setViewState(evt.viewState)}
          onClick={handleMapClick}
          mapStyle="mapbox://styles/mapbox/streets-v12"
          mapboxAccessToken={MAPBOX_TOKEN}
        >
          <NavigationControl position="top-right" />

          {markerLat !== null && markerLng !== null && (
            <Marker latitude={markerLat} longitude={markerLng} color="red" />
          )}
        </Map>
      </div>

      <p className="text-sm text-slate-500">
        Click anywhere on the map to set latitude, longitude, and address.
      </p>
    </div>
  );
}