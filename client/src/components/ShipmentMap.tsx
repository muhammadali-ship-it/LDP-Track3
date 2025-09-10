import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '@maplibre/maplibre-gl-leaflet';
import 'maplibre-gl/dist/maplibre-gl.css';

// Port coordinates database for real locations
const PORT_COORDINATES: { [key: string]: [number, number] } = {
  // Major Asian Ports
  'shanghai': [31.2304, 121.4737],
  'karachi': [24.8607, 67.0011],
  'singapore': [1.3521, 103.8198],
  'hong kong': [22.3193, 114.1694],
  'mumbai': [19.0960, 72.8777],
  'dubai': [25.2697, 55.3094],
  'qingdao': [36.0986, 120.3719],
  'ningbo': [29.8683, 121.5440],
  'busan': [35.1796, 129.0756],
  'tianjin': [39.0842, 117.2008],
  'colombo': [6.9271, 79.8612],
  'jebel ali': [25.0072, 55.0830],
  'nhava sheva': [18.9523, 72.9541],
  'salalah': [16.9892, 54.0200],
  'jeddah': [21.4858, 39.1925],
  'port klang': [3.0000, 101.4000],
  'laem chabang': [13.0833, 100.8833],
  'tanjung pelepas': [1.3667, 103.5500],
  'dalian': [38.9140, 121.6147],
  'xiamen': [24.4798, 118.0819],
  'kaohsiung': [22.6139, 120.2658],
  
  // US Ports
  'charleston': [32.7767, -79.9311],
  'los angeles': [33.7537, -118.2427],
  'long beach': [33.7701, -118.1937],
  'new york': [40.6782, -74.0442],
  'new jersey': [40.6895, -74.0447],
  'savannah': [32.1340, -81.1520],
  'houston': [29.7604, -95.3698],
  'seattle': [47.6097, -122.3331],
  'oakland': [37.7956, -122.2798],
  'norfolk': [36.8508, -76.2859],
  'baltimore': [39.2904, -76.6122],
  'miami': [25.7739, -80.1710],
  'tacoma': [47.2569, -122.4639],
  'port everglades': [26.0933, -80.1200],
  'jacksonville': [30.4014, -81.4193],
  'boston': [42.3601, -71.0589],
  'philadelphia': [39.9526, -75.1652],
  'new orleans': [29.9431, -90.0550],
  'portland': [45.5152, -122.6784],
  
  // European Ports
  'rotterdam': [51.9244, 4.4777],
  'hamburg': [53.5511, 9.9937],
  'antwerp': [51.2211, 4.4051],
  'felixstowe': [51.9426, 1.3482],
  'valencia': [39.4699, -0.3763],
  'bremen': [53.0793, 8.8017],
  'bremerhaven': [53.5396, 8.5809],
  'algeciras': [36.1408, -5.4540],
  'barcelona': [41.3851, 2.1734],
  'le havre': [49.4944, 0.1079],
  'genoa': [44.4056, 8.9463],
  'southampton': [50.9097, -1.4044],
  'liverpool': [53.4084, -2.9916],
  'marseille': [43.2965, 5.3698],
  'london gateway': [51.5042, 0.5089],
  
  // Other Major Ports
  'santos': [-23.9608, -46.3339],
  'cape town': [-33.9249, 18.4241],
  'durban': [-29.8587, 31.0218],
  'melbourne': [-37.8136, 144.9631],
  'sydney': [-33.8688, 151.2093],
  'auckland': [-36.8485, 174.7633],
  'montreal': [45.5017, -73.5673],
  'vancouver': [49.2827, -123.1207],
  'halifax': [44.6488, -63.5752],
  'callao': [-12.0464, -77.0428],
  'cartagena': [10.3910, -75.4794],
  'kingston': [17.9714, -76.7920],
  'veracruz': [19.1738, -96.1342],
  'manzanillo': [19.0540, -104.3189],
  'balboa': [8.9580, -79.5660],
  'colon': [9.3590, -79.9000],
  'freeport': [26.5333, -78.6963],
  'buenos aires': [-34.6037, -58.3816],
  'rio de janeiro': [-22.9068, -43.1729],
  'paranagua': [-25.5200, -48.5200],
  'montevideo': [-34.9011, -56.1645],
  
  // Middle East & Africa Ports
  'port said': [31.2565, 32.2841],
  'alexandria': [31.2001, 29.9187],
  'suez': [29.9668, 32.5498],
  'aden': [12.7855, 45.0187],
  'djibouti': [11.5806, 43.1425],
  'mombasa': [4.0435, 39.6682],
  'dar es salaam': [-6.8235, 39.2695],
  'lagos': [6.4531, 3.3958],
  'tangier': [35.7595, -5.8340],
  'casablanca': [33.5928, -7.6192],
  'abidjan': [5.3097, -4.0127],
  'tema': [5.6170, -0.0170],
  'luanda': [-8.8390, 13.2894],
  'maputo': [-25.9692, 32.5732],
  'port elizabeth': [-33.9608, 25.6022],
  'walvis bay': [-22.9575, 14.5053],
  'dammam': [26.4367, 50.1033],
  'sohar': [24.3643, 56.7451],
  'kuwait': [29.3759, 47.9774],
  'bahrain': [26.2235, 50.5830],
  'doha': [25.2854, 51.5310],
  'abu dhabi': [24.4539, 54.3773],
  'sharjah': [25.3463, 55.4209],
  'port sudan': [19.6170, 37.2164],
  
  // Additional Ports
  'port qasim': [24.7667, 67.3333],
  'bremen express': [53.0793, 8.8017],
  'hansa africa': [-6.8235, 39.2695],
  'lahore cantt': [31.5204, 74.3587]
};

// Get coordinates for a port by name
function getPortCoordinates(portName: string): [number, number] {
  const normalizedName = portName?.toLowerCase() || '';
  
  // First try exact match
  for (const [port, coords] of Object.entries(PORT_COORDINATES)) {
    if (normalizedName === port) {
      return coords;
    }
  }
  
  // Then try partial match
  for (const [port, coords] of Object.entries(PORT_COORDINATES)) {
    if (normalizedName.includes(port) || port.includes(normalizedName)) {
      return coords;
    }
  }
  
  // Check for specific patterns
  if (normalizedName.includes('new york') || normalizedName.includes('usnyc')) {
    return PORT_COORDINATES['new york'];
  }
  if (normalizedName.includes('salalah') || normalizedName.includes('omsll')) {
    return PORT_COORDINATES['salalah'];
  }
  if (normalizedName.includes('port qasim') || normalizedName.includes('pkbqm')) {
    return PORT_COORDINATES['port qasim'];
  }
  if (normalizedName.includes('karachi')) {
    return PORT_COORDINATES['karachi'];
  }
  
  // Default to middle of Atlantic if port not found
  return [25.0, -30.0];
}

interface ShipmentMapProps {
  shipment: any;
}

export default function ShipmentMap({ shipment }: ShipmentMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || !shipment) return;

    // Clean up previous map instance
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Get coordinates for origin and destination
    const originCoords = getPortCoordinates(shipment.pol_port_name || shipment.pol || '');
    const destCoords = getPortCoordinates(shipment.pod_port_name || shipment.pod || '');

    // Create map
    const map = L.map(mapRef.current, {
      center: [(originCoords[0] + destCoords[0]) / 2, (originCoords[1] + destCoords[1]) / 2],
      zoom: 3,
      zoomControl: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      dragging: true
    });

    mapInstanceRef.current = map;

    // Add MapLibre GL layer with better tiles
    const gl = (L as any).maplibreGL({
      style: {
        version: 8,
        sources: {
          'carto-light': {
            type: 'raster',
            tiles: [
              'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
              'https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
              'https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png'
            ],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors © CARTO'
          }
        },
        layers: [
          {
            id: 'carto-light-layer',
            type: 'raster',
            source: 'carto-light',
            minzoom: 0,
            maxzoom: 20
          }
        ]
      },
      attribution: '© OpenStreetMap contributors © CARTO'
    });
    
    gl.addTo(map);

    // Custom icons for markers
    const originIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        transform: translate(-16px, -16px);
      ">🏭</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const destIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
        transform: translate(-16px, -16px);
      ">🏙️</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    // Add markers
    const originMarker = L.marker(originCoords, { icon: originIcon })
      .addTo(map)
      .bindPopup(`<strong>Origin:</strong><br>${shipment.pol_port_name || shipment.pol || 'Unknown'}`);

    const destMarker = L.marker(destCoords, { icon: destIcon })
      .addTo(map)
      .bindPopup(`<strong>Destination:</strong><br>${shipment.pod_port_name || shipment.pod || 'Unknown'}`);

    // Draw route line with animation
    const routeLine = L.polyline([originCoords, destCoords], {
      color: '#3b82f6',
      weight: 3,
      opacity: 0.7,
      dashArray: '10, 10',
      className: 'animated-route'
    }).addTo(map);

    // Add ship icon moving along the route
    const shipProgress = shipment.pod_ata_at ? 1.0 : 
                        shipment.pod_eta_at ? 0.7 : 0.5;
    
    const lat = originCoords[0] + (destCoords[0] - originCoords[0]) * shipProgress;
    const lng = originCoords[1] + (destCoords[1] - originCoords[1]) * shipProgress;
    
    const shipIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="
        background: linear-gradient(135deg, #3b82f6, #2563eb);
        color: white;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        border: 2px solid white;
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.5);
        transform: translate(-14px, -14px);
      ">🚢</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    L.marker([lat, lng], { icon: shipIcon })
      .addTo(map)
      .bindPopup(`<strong>Current Location</strong><br>Progress: ${Math.round(shipProgress * 100)}%`);

    // Fit bounds to show both markers
    const bounds = L.latLngBounds([originCoords, destCoords]);
    map.fitBounds(bounds, { padding: [50, 50] });

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [shipment]);

  return <div ref={mapRef} className="w-full h-full" />;
}