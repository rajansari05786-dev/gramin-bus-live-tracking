import React, { useState, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { Bus, Stop } from '../lib/types';
import { Bus as BusIcon, Clock, MapPin, Navigation } from 'lucide-react';
import { cn } from '../lib/utils';

import { GOOGLE_MAPS_API_KEY, hasValidMapsKey } from '../lib/config';

interface PolylineProps {
  path: google.maps.LatLngLiteral[];
}

const Polyline = ({ path }: PolylineProps) => {
  const map = useMap();
  const maps = useMapsLibrary('maps');

  useEffect(() => {
    if (!map || !maps || !path.length) return;

    const polyline = new maps.Polyline({
      path,
      geodesic: true,
      strokeColor: '#22c55e',
      strokeOpacity: 0.6,
      strokeWeight: 6,
    });

    polyline.setMap(map);

    return () => {
      polyline.setMap(null);
    };
  }, [map, maps, path]);

  return null;
};

interface TrackingMapProps {
  bus: Bus;
  stops?: Stop[];
}

export const TrackingMap = React.memo(({ bus, stops = [] }: TrackingMapProps) => {
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);

  if (!hasValidMapsKey) {
    return (
      <div className="w-full h-full min-h-[300px] bg-slate-50 rounded-[2.5rem] flex items-center justify-center p-8 text-center border-2 border-dashed border-slate-200">
        <div className="space-y-4 max-w-sm">
          <div className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center mx-auto text-slate-300">
            <MapPin size={32} />
          </div>
          <h3 className="text-xl font-black text-slate-800 italic uppercase tracking-tighter">Maps API Required</h3>
          <div className="space-y-3">
             <p className="text-xs text-slate-500 font-medium leading-relaxed">
               Step 1: Get an API Key from Google Cloud Console.<br/>
               Step 2: Add <strong>GOOGLE_MAPS_PLATFORM_KEY</strong> to Secrets in Settings (Gear Icon).
             </p>
          </div>
        </div>
      </div>
    );
  }

  const routePath = stops.map(s => s.location);

  return (
    <div className="w-full h-full min-h-[400px] rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-sm relative group">
      {!mapLoaded && (
        <div className="absolute inset-0 bg-slate-50 animate-pulse flex flex-col items-center justify-center z-10">
           <BusIcon size={32} className="text-slate-200 animate-bounce" />
           <p className="text-[10px] font-black uppercase text-slate-300 tracking-[0.2em] mt-2">Loading Map Canvas...</p>
        </div>
      )}

      {/* Map Control - Follow Toggle */}
      <div className="absolute top-6 right-6 z-20">
         <button 
           onClick={() => setAutoFollow(!autoFollow)}
           className={cn(
             "h-10 px-4 rounded-xl flex items-center gap-2 font-black uppercase text-[9px] tracking-widest shadow-xl border-2 transition-all",
             autoFollow 
               ? "bg-green-600 border-green-400 text-white" 
               : "bg-white border-slate-100 text-slate-400"
           )}
         >
           <Navigation size={14} className={cn(autoFollow && "animate-pulse")} />
           {autoFollow ? "Following Bus" : "Static Mode"}
         </button>
      </div>
      
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY} version="weekly">
        <Map
          center={autoFollow ? bus.currentLocation : undefined}
          defaultCenter={bus.currentLocation}
          defaultZoom={14}
          mapId="BUS_TRACKER_MAP_V2"
          onIdle={() => setMapLoaded(true)}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          gestureHandling={'greedy'}
          disableDefaultUI={true}
          style={{ width: '100%', height: '100%' }}
          onDragstart={() => setAutoFollow(false)}
        >
          <Polyline path={routePath} />

          {/* Animated Bus Marker */}
          <AdvancedMarker position={bus.currentLocation} title={`Bus ${bus.busNumber}`}>
            <div className="relative group/bus transition-all duration-1000 ease-in-out">
               <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white border-4 border-white shadow-xl group-hover/bus:scale-110 transition-transform">
                <BusIcon size={24} />
              </div>
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full whitespace-nowrap shadow-lg opacity-0 group-hover/bus:opacity-100 transition-opacity flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></div>
                Bus {bus.busNumber} • Live
              </div>
            </div>
          </AdvancedMarker>

          {/* Intelligent Stop Markers */}
          {stops.map((stop) => (
            <AdvancedMarker 
              key={stop.id} 
              position={stop.location} 
              title={stop.name}
              onClick={() => setSelectedStop(stop)}
            >
              <div className="relative cursor-pointer hover:scale-125 transition-transform duration-300">
                <Pin 
                  background={selectedStop?.id === stop.id ? "#22c55e" : "#94a3b8"} 
                  borderColor="#fff" 
                  glyphColor="#fff" 
                  scale={0.7} 
                />
              </div>
            </AdvancedMarker>
          ))}

          {selectedStop && (
            <InfoWindow
              position={selectedStop.location}
              onCloseClick={() => setSelectedStop(null)}
              headerDisabled
            >
              <div className="p-3 min-w-[180px] bg-white rounded-2xl">
                <p className="font-black text-slate-900 text-xs mb-3 italic uppercase tracking-tight">{selectedStop.name}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1 text-[9px] font-black uppercase bg-green-50 p-2 rounded-xl text-green-700">
                    <span className="opacity-50">ETA</span>
                    <span>{selectedStop.estimatedTimeOffset} MINS</span>
                  </div>
                  <div className="flex flex-col gap-1 text-[9px] font-black uppercase bg-blue-50 p-2 rounded-xl text-blue-700">
                    <span className="opacity-50">DIST</span>
                    <span>{selectedStop.distanceFromStart} KM</span>
                  </div>
                </div>
              </div>
            </InfoWindow>
          )}
        </Map>
      </APIProvider>
    </div>
  );
});

