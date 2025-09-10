import { useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";

interface ShipmentMapProps {
  origin?: { lat: number; lng: number; name: string };
  destination?: { lat: number; lng: number; name: string };
  currentLocation?: { lat: number; lng: number };
}

export default function ShipmentMap({ origin, destination, currentLocation }: ShipmentMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // For demo purposes, we'll create a simple map visualization
    // In production, you'd integrate with a real mapping library like Mapbox or Google Maps
  }, [origin, destination, currentLocation]);

  return (
    <Card className="bg-[#1a1f2e] border-gray-800 h-[400px] relative overflow-hidden">
      <div ref={mapRef} className="w-full h-full bg-gradient-to-br from-blue-900/20 to-purple-900/20">
        {/* Simple map visualization */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-full h-full">
            {/* Ocean background */}
            <div className="absolute inset-0 bg-gradient-to-b from-blue-900/30 to-blue-800/20"></div>
            
            {/* Route line */}
            {origin && destination && (
              <svg className="absolute inset-0 w-full h-full">
                <defs>
                  <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
                  </linearGradient>
                </defs>
                <path
                  d={`M ${100} ${200} Q ${250} ${150} ${400} ${200}`}
                  stroke="url(#routeGradient)"
                  strokeWidth="2"
                  fill="none"
                  strokeDasharray="5,5"
                  className="animate-pulse"
                />
              </svg>
            )}
            
            {/* Origin port */}
            {origin && (
              <div className="absolute left-[100px] top-[190px] transform -translate-x-1/2">
                <div className="relative">
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-ping absolute"></div>
                  <div className="w-3 h-3 bg-blue-600 rounded-full relative"></div>
                </div>
                <div className="mt-1 text-xs text-blue-400 font-medium whitespace-nowrap">
                  {origin.name}
                </div>
              </div>
            )}
            
            {/* Current location (vessel) */}
            {currentLocation && (
              <div className="absolute left-[250px] top-[140px] transform -translate-x-1/2">
                <div className="text-2xl">🚢</div>
                <div className="mt-1 text-xs text-yellow-400 font-medium">Current</div>
              </div>
            )}
            
            {/* Destination port */}
            {destination && (
              <div className="absolute left-[400px] top-[190px] transform -translate-x-1/2">
                <div className="relative">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-ping absolute"></div>
                  <div className="w-3 h-3 bg-green-600 rounded-full relative"></div>
                </div>
                <div className="mt-1 text-xs text-green-400 font-medium whitespace-nowrap">
                  {destination.name}
                </div>
              </div>
            )}
            
            {/* Map overlay info */}
            <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2">
              <div className="text-xs text-gray-400">Live Tracking</div>
              <div className="text-sm text-white font-medium">Container Route</div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}