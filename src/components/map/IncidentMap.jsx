import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Circle, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const createPulsingIcon = () => {
  return L.divIcon({
    className: 'pulsing-marker',
    html: `
      <div class="relative flex justify-center items-center">
        <div class="absolute w-12 h-12 bg-red-500 rounded-full animate-ping-slow opacity-50"></div>
        <div class="relative w-6 h-6 bg-red-600 rounded-full border-2 border-white shadow-lg"></div>
      </div>
      <style>
        @keyframes ping-slow {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
        .animate-ping-slow {
          animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      </style>
    `,
    iconSize: [48, 48],
    iconAnchor: [24, 24]
  });
};

const createBaseIcon = () => {
    return L.divIcon({
        className: 'base-marker',
        html: `<div class="w-5 h-5 bg-blue-600 rounded-full border-2 border-white shadow-md"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });
};

const createVolunteerIcon = () => {
    return L.divIcon({
        className: 'volunteer-marker',
        html: `<div class="w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
    });
};

export default function IncidentMap({ incident, bases, volunteers, radius }) {
  if (!incident?.location) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <p className="text-gray-500">در حال بارگذاری نقشه...</p>
      </div>
    );
  }

  const center = [incident.location.latitude, incident.location.longitude];

  return (
    <MapContainer
      center={center}
      zoom={10}
      className="w-full h-full"
      zoomControl={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      
      <Marker position={center} icon={createPulsingIcon()} />

      <Circle
        center={center}
        radius={radius * 1000}
        pathOptions={{
          color: '#ef4444',
          fillColor: '#ef4444',
          fillOpacity: 0.1,
          weight: 2,
          dashArray: '10, 5'
        }}
      />

      {bases.map((base) => (
        <Marker
          key={base.id}
          position={[base.location.latitude, base.location.longitude]}
          icon={createBaseIcon()}
        >
          <Popup>
            <div dir="rtl" className="p-1 min-w-48 text-right">
              <h4 className="font-bold mb-1">{base.name}</h4>
              <p className="text-xs">وضعیت: {base.status}</p>
              <p className="text-xs">نیرو: {base.personnel_count?.available || 0} نفر</p>
            </div>
          </Popup>
        </Marker>
      ))}

      {volunteers.filter(v => v.status === 'available').map((volunteer) => (
        <Marker
          key={volunteer.id}
          position={[volunteer.location.latitude, volunteer.location.longitude]}
          icon={createVolunteerIcon()}
        >
          <Popup>
             <div dir="rtl" className="p-1 min-w-48 text-right">
              <h4 className="font-bold mb-1">{volunteer.full_name}</h4>
              <p className="text-xs">رتبه: {volunteer.rank}</p>
              <p className="text-xs">تیم: {volunteer.team}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}