
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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
  route?: {
    ports: Array<{
      name: string;
      type: 'origin' | 'transshipment' | 'destination';
      locode?: string;
    }>;
  };
}

export default function ShipmentMap({ shipment, route }: ShipmentMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || !shipment) return;

    // Clean up previous map instance
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Determine if we have route data to use multi-leg routing
    const useMultiLegRoute = route && route.ports && route.ports.length > 1;
    
    let allCoordinates: [number, number][] = [];
    
    if (useMultiLegRoute) {
      // Use route data for multi-leg routing
      allCoordinates = route.ports.map(port => getPortCoordinates(port.name));
    } else {
      // Fallback to simple origin-destination routing
      const originCoords = getPortCoordinates(shipment.pol_port_name || shipment.pol || '');
      const destCoords = getPortCoordinates(shipment.pod_port_name || shipment.pod || '');
      allCoordinates = [originCoords, destCoords];
    }

    // Calculate map center from all coordinates
    const centerLat = allCoordinates.reduce((sum, coord) => sum + coord[0], 0) / allCoordinates.length;
    const centerLng = allCoordinates.reduce((sum, coord) => sum + coord[1], 0) / allCoordinates.length;

    // Create map
    const map = L.map(mapRef.current, {
      center: [centerLat, centerLng],
      zoom: 3,
      zoomControl: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      dragging: true
    });

    mapInstanceRef.current = map;

    // Use CartoDB Positron tiles - clean, English labels, great for shipping
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors © CARTO',
      maxZoom: 19,
      className: 'shipping-map-tiles'
    }).addTo(map);

    // Alternative: Use ESRI World Street Map (also has consistent English labels)
    // L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    //   attribution: 'Tiles © Esri',
    //   maxZoom: 19
    // }).addTo(map);

    // Function to calculate great circle curve points - realistic shipping routes
    const generateCurvePoints = (start: [number, number], end: [number, number], numPoints: number = 100) => {
      const points: [number, number][] = [];
      
      // Convert to radians
      const lat1 = (start[0] * Math.PI) / 180;
      let lon1 = (start[1] * Math.PI) / 180;
      const lat2 = (end[0] * Math.PI) / 180;
      let lon2 = (end[1] * Math.PI) / 180;
      
      // Handle longitude crossing (e.g., Pacific routes crossing 180°/-180°)
      const lonDiff = Math.abs(lon2 - lon1);
      if (lonDiff > Math.PI) {
        if (lon1 > 0) {
          lon1 -= 2 * Math.PI;
        } else {
          lon2 -= 2 * Math.PI;
        }
      }
      
      // Calculate great circle distance with safety check
      const deltaLon = lon2 - lon1;
      const cosineDistance = Math.sin(lat1) * Math.sin(lat2) + 
                             Math.cos(lat1) * Math.cos(lat2) * Math.cos(deltaLon);
      
      // Clamp to avoid numerical errors with acos
      const clampedCosine = Math.max(-1, Math.min(1, cosineDistance));
      const greatCircleDistance = Math.acos(clampedCosine);
      
      // If the points are very close, use a simple curved path
      if (greatCircleDistance < 0.01 || isNaN(greatCircleDistance)) {
        for (let i = 0; i <= numPoints; i++) {
          const t = i / numPoints;
          const lat = start[0] + (end[0] - start[0]) * t;
          let lng = start[1] + (end[1] - start[1]) * t;
          
          // Add slight curve for short distances
          const curveOffset = Math.sin(t * Math.PI) * 1;
          points.push([lat + curveOffset, lng]);
        }
        return points;
      }
      
      // Generate points along the great circle
      for (let i = 0; i <= numPoints; i++) {
        const fraction = i / numPoints;
        
        // Spherical interpolation
        const a = Math.sin((1 - fraction) * greatCircleDistance) / Math.sin(greatCircleDistance);
        const b = Math.sin(fraction * greatCircleDistance) / Math.sin(greatCircleDistance);
        
        const x = a * Math.cos(lat1) * Math.cos(lon1) + b * Math.cos(lat2) * Math.cos(lon2);
        const y = a * Math.cos(lat1) * Math.sin(lon1) + b * Math.cos(lat2) * Math.sin(lon2);
        const z = a * Math.sin(lat1) + b * Math.sin(lat2);
        
        const lat = Math.atan2(z, Math.sqrt(x * x + y * y));
        let lon = Math.atan2(y, x);
        
        // Convert back to degrees
        const latDeg = (lat * 180) / Math.PI;
        let lonDeg = (lon * 180) / Math.PI;
        
        // Ensure longitude is in proper range
        if (lonDeg < -180) lonDeg += 360;
        if (lonDeg > 180) lonDeg -= 360;
        
        points.push([latDeg, lonDeg]);
      }
      
      return points;
    };

    // Helper function to create port icons
    function createPortIcon(color: string, text: string): L.DivIcon {
      return L.divIcon({
        className: 'custom-port-icon',
        html: `
          <div style="
            background: ${color};
            color: white;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            border: 2px solid white;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 8px;
            font-weight: bold;
            font-family: Arial, sans-serif;
            transform: translate(-12px, -12px);
          ">${text}</div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });
    }

    // Create port markers and route segments
    const markers: L.Marker[] = [];
    const routeSegments: L.Polyline[] = [];
    
    if (useMultiLegRoute && route.ports.length > 1) {
      // Multi-leg route with transshipment ports
      route.ports.forEach((port, index) => {
        const coords = getPortCoordinates(port.name);
        let icon: L.DivIcon;
        let label = '';
        
        if (port.type === 'origin') {
          icon = createPortIcon('#10b981', 'POL');
          label = `<strong>Origin (POL):</strong><br>${port.name}`;
        } else if (port.type === 'destination') {
          icon = createPortIcon('#ef4444', 'POD');
          label = `<strong>Destination (POD):</strong><br>${port.name}`;
        } else {
          // Transshipment port
          const tsNumber = index; // Will be 1, 2, 3, etc for intermediate ports
          icon = createPortIcon('#f59e0b', `TS${tsNumber}`);
          label = `<strong>Transshipment Port (TS${tsNumber}):</strong><br>${port.name}`;
        }
        
        const marker = L.marker(coords, { icon })
          .addTo(map)
          .bindPopup(label);
        markers.push(marker);
        
        // Create route segment to next port
        if (index < route.ports.length - 1) {
          const nextCoords = getPortCoordinates(route.ports[index + 1].name);
          const segmentPoints = generateCurvePoints(coords, nextCoords);
          const segment = L.polyline(segmentPoints, {
            color: '#10b981',
            weight: 3,
            opacity: 0.9,
            smoothFactor: 1,
            className: 'shipping-route-segment',
            lineCap: 'round',
            lineJoin: 'round'
          }).addTo(map);
          routeSegments.push(segment);
        }
      });
    } else {
      // Fallback to simple origin-destination routing
      const originCoords = getPortCoordinates(shipment.pol_port_name || shipment.pol || '');
      const destCoords = getPortCoordinates(shipment.pod_port_name || shipment.pod || '');
      
      const originIcon = createPortIcon('#10b981', 'POL');
      const destIcon = createPortIcon('#ef4444', 'POD');
      
      const originMarker = L.marker(originCoords, { icon: originIcon })
        .addTo(map)
        .bindPopup(`<strong>Origin (POL):</strong><br>${shipment.pol_port_name || shipment.pol || 'Unknown'}`);
      
      const destMarker = L.marker(destCoords, { icon: destIcon })
        .addTo(map)
        .bindPopup(`<strong>Destination (POD):</strong><br>${shipment.pod_port_name || shipment.pod || 'Unknown'}`);
      
      markers.push(originMarker, destMarker);
      
      // Create single route segment
      const routePoints = generateCurvePoints(originCoords, destCoords);
      const routeLine = L.polyline(routePoints, {
        color: '#10b981',
        weight: 3,
        opacity: 0.9,
        smoothFactor: 1,
        className: 'shipping-route',
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);
      routeSegments.push(routeLine);
    }
    // Add ship icon moving along the route
    const shipProgress = shipment.pod_ata_at ? 1.0 : 
                        shipment.pod_eta_at ? 0.7 : 0.5;
    
    // Calculate ship position across all route segments
    let shipPosition: [number, number] = [0, 0];
    if (routeSegments.length > 0) {
      if (useMultiLegRoute) {
        // For multi-leg routes, calculate position across all segments
        const totalSegments = routeSegments.length;
        const segmentProgress = shipProgress * totalSegments;
        const currentSegmentIndex = Math.floor(segmentProgress);
        const segmentLocalProgress = segmentProgress - currentSegmentIndex;
        
        if (currentSegmentIndex < routeSegments.length) {
          const currentSegment = routeSegments[currentSegmentIndex];
          const segmentPoints = currentSegment.getLatLngs() as L.LatLng[];
          const pointIndex = Math.floor(segmentLocalProgress * (segmentPoints.length - 1));
          const point = segmentPoints[pointIndex] || segmentPoints[0];
          shipPosition = [point.lat, point.lng];
        } else {
          // Ship has arrived - use last point of last segment
          const lastSegment = routeSegments[routeSegments.length - 1];
          const lastPoints = lastSegment.getLatLngs() as L.LatLng[];
          const lastPoint = lastPoints[lastPoints.length - 1];
          shipPosition = [lastPoint.lat, lastPoint.lng];
        }
      } else {
        // For simple routes, use the existing logic
        const routePoints = routeSegments[0].getLatLngs() as L.LatLng[];
        const pointIndex = Math.floor(shipProgress * (routePoints.length - 1));
        const point = routePoints[pointIndex] || routePoints[Math.floor(routePoints.length / 2)];
        shipPosition = [point.lat, point.lng];
      }
    }
    
    const [lat, lng] = shipPosition;
    
    const shipIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="
        background: #3b82f6;
        color: white;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 2px 6px rgba(59, 130, 246, 0.6);
        transform: translate(-6px, -6px);
      "></div>`,
      iconSize: [12, 12],
      iconAnchor: [6, 6]
    });

    L.marker([lat, lng], { icon: shipIcon })
      .addTo(map)
      .bindPopup(`<strong>Vessel Location</strong><br>Progress: ${Math.round(shipProgress * 100)}%`);

    // Fit map to show all markers and route
    if (allCoordinates.length > 0) {
      const bounds = L.latLngBounds(allCoordinates);
      map.fitBounds(bounds, { padding: [50, 50] });
    }

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [shipment, route]);

  return <div ref={mapRef} className="w-full h-full" />;
}
