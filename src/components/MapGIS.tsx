import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  University, 
  Zone, 
  PickupPoint, 
  Trip, 
  Booking,
  StudentProfile
} from '../types';
import { CircleAlert, Sparkles } from 'lucide-react';

interface MapGISProps {
  universities: University[];
  zones: Zone[];
  pickups: PickupPoint[];
  trips: Trip[];
  activeBookings: Booking[];
  activeStudent: StudentProfile;
  simulationStep: number;
  overlayType: 'active' | 'clustering' | 'heatmap' | 'accessibility';
  obstacleInjected: boolean;
  selectedPickupId: string | null;
  onSelectPickup: (id: string) => void;
}

export default function MapGIS({
  universities,
  zones,
  pickups,
  trips,
  activeBookings,
  activeStudent,
  simulationStep,
  overlayType,
  obstacleInjected,
  selectedPickupId,
  onSelectPickup
}: MapGISProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const routesRef = useRef<L.LayerGroup | null>(null);

  // Damascus coordinates center
  const damascusCenter: [number, number] = [33.5040, 36.2750];

  // Specific student coordinates to simulate assembly density
  const studentDots = [
    { id: '1', lat: 33.4912, lng: 36.3472, zone: 'z4', clusterId: 'A' },
    { id: '2', lat: 33.4905, lng: 36.3458, zone: 'z4', clusterId: 'A' },
    { id: '3', lat: 33.4889, lng: 36.3421, zone: 'z4', clusterId: 'A' },
    { id: '4', lat: 33.4935, lng: 36.3499, zone: 'z4', clusterId: 'A' },
    { id: '5', lat: 33.5090, lng: 36.2540, zone: 'z1', clusterId: 'B' },
    { id: '6', lat: 33.5075, lng: 36.2625, zone: 'z1', clusterId: 'B' },
    { id: '7', lat: 33.5060, lng: 36.2570, zone: 'z1', clusterId: 'B' },
    { id: '8', lat: 33.4960, lng: 36.2730, zone: 'z2', clusterId: 'C' },
    { id: '9', lat: 33.4942, lng: 36.2775, zone: 'z2', clusterId: 'C' },
  ];

  // Calculate dynamic bus interpolation positions based on simulator ticking
  const getInterpolatedTripPos = (trip: Trip) => {
    let startLat = 33.4910;
    let startLng = 36.3470; // Jaramana
    let endLat = 33.4980;
    let endLng = 36.3120; // Al Hammak
    
    if (trip.id === 't2') {
      startLat = 33.4960; startLng = 36.2730; // Kafr Sousa
      endLat = 33.5100; endLng = 36.2550; // Damascus Univ
    }

    let viaLat = (startLat + endLat) / 2;
    let viaLng = (startLng + endLng) / 2;
    if (obstacleInjected) {
      viaLat += 0.015;
      viaLng -= 0.012;
    }

    const t = (simulationStep % 100) / 100;
    let lat, lng;
    
    if (t < 0.5) {
      const segmentT = t * 2;
      lat = startLat + (viaLat - startLat) * segmentT;
      lng = startLng + (viaLng - startLng) * segmentT;
    } else {
      const segmentT = (t - 0.5) * 2;
      lat = viaLat + (endLat - viaLat) * segmentT;
      lng = viaLng + (endLng - viaLng) * segmentT;
    }

    return { lat, lng };
  };

  // Initialize the Leaflet Map
  useEffect(() => {
    if (!containerRef.current) return;

    // Use CartoDB Dark Matter tiles which blends perfectly with Dark futuristic styling
    const map = L.map(containerRef.current, {
      center: damascusCenter,
      zoom: 13,
      minZoom: 11,
      maxZoom: 16,
      zoomControl: false,
      attributionControl: false
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(map);

    // Standard control zoom placement
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Add layers for grouping
    const markersGroup = L.layerGroup().addTo(map);
    const routesGroup = L.layerGroup().addTo(map);

    mapInstance.current = map;
    markersRef.current = markersGroup;
    routesRef.current = routesGroup;

    // Fix leaflet marker popup positions
    L.Marker.prototype.options.icon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
    });

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  // Sync positions, markers, overlays and lines whenever they update
  useEffect(() => {
    const map = mapInstance.current;
    const markersGroup = markersRef.current;
    const routesGroup = routesRef.current;

    if (!map || !markersGroup || !routesGroup) return;

    // Clear existing overlay markers and polylines
    markersGroup.clearLayers();
    routesGroup.clearLayers();

    // 1. Draw Heatmap (Hot-spot demand circles in Damascus)
    if (overlayType === 'heatmap') {
      const heatmapPoints = [
        { lat: 33.4900, lng: 36.3450, radius: 250, label: 'جرمانا - طلب مكثّف' },
        { lat: 33.5040, lng: 36.2420, radius: 210, label: 'مزة 86 - كثافة مرتفعة' },
        { lat: 33.4880, lng: 36.2950, radius: 180, label: 'منطقة الميدان - ذروة طلب' }
      ];

      heatmapPoints.forEach(p => {
        L.circle([p.lat, p.lng], {
          color: '#CE1126',
          fillColor: '#CE1126',
          fillOpacity: 0.18,
          radius: p.radius * 2.5,
          weight: 1.5
        }).addTo(markersGroup)
          .bindPopup(`<strong style="color: #ffffff;">${p.label}</strong>`, { className: 'custom-leaflet-popup' });
      });
    }

    // 2. Draw Obstacle if injected (Bab Musalla junction)
    if (obstacleInjected) {
      const obstaclePos: [number, number] = [33.4980, 36.2950];
      
      // Pulsing threat area
      L.circle(obstaclePos, {
        color: '#ef4444',
        fillColor: '#ef4444',
        fillOpacity: 0.25,
        radius: 350,
        weight: 1
      }).addTo(markersGroup);

      const warningIcon = L.divIcon({
        html: `
          <div class="flex items-center justify-center w-8 h-8 rounded-full bg-red-600 border-2 border-white shadow-lg animate-bounce text-white font-bold text-sm">
            ⚠
          </div>
        `,
        className: 'custom-div-icon',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      L.marker(obstaclePos, { icon: warningIcon })
        .addTo(markersGroup)
        .bindPopup('<strong style="color: #ef4444;">طريق باب مصلى مغلق - جاري تفعيل التفاف ذكي</strong>');
    }

    // 3. Draw Universities Destinations
    universities.forEach(uni => {
      const uniIcon = L.divIcon({
        html: `
          <div class="flex flex-col items-center">
            <div class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white border-2 border-white shadow-md select-none" style="background-color: ${uni.color};">
              ${uni.id === 'u1' ? 'هـ' : uni.id === 'u2' ? 'مـ' : uni.id === 'u3' ? 'إ' : 'خـ'}
            </div>
            <span class="text-[9px] bg-black/90 text-neutral-200 border border-neutral-800 px-1 py-0.2 rounded mt-0.5 whitespace-nowrap font-sans font-semibold">
              ${uni.arabicName.split(' - ')[0]}
            </span>
          </div>
        `,
        className: 'custom-div-icon',
        iconSize: [50, 45],
        iconAnchor: [25, 20]
      });

      L.marker([uni.latitude, uni.longitude], { icon: uniIcon })
        .addTo(markersGroup)
        .bindPopup(`<strong style="color: #ffffff;">${uni.arabicName}</strong>`);
    });

    // 4. Draw Smart Pickups
    pickups.forEach(p => {
      const isSelected = selectedPickupId === p.id;
      const isAccessible = p.isAccessible;

      const pickupIcon = L.divIcon({
        html: `
          <div class="flex flex-col items-center cursor-pointer">
            <div class="w-6 h-6 rounded-full flex items-center justify-center border-2 shadow-md transition-all ${
              isSelected 
                ? 'bg-[#f27d26] border-white scale-110 ring-4 ring-orange-500/30' 
                : 'bg-[#100c0a] border-neutral-700 hover:border-orange-500'
            }">
              <span class="text-[9px] font-bold text-white">${isAccessible ? '♿' : '📍'}</span>
            </div>
          </div>
        `,
        className: 'custom-div-icon',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker([p.latitude, p.longitude], { icon: pickupIcon })
        .addTo(markersGroup)
        .on('click', () => {
          onSelectPickup(p.id);
        });

      marker.bindPopup(`
        <div class="text-[11px] font-sans text-neutral-300">
          <strong style="color: #f27d26;">${p.arabicName}</strong>
          <p>${isAccessible ? '♿ مجهز وصديق لذوي الاحتياجات الخاصة' : 'موقف حافلات عادي'}</p>
        </div>
      `);
    });

    // 5. Draw Student Assembly clusters if tab selected
    if (overlayType === 'clustering') {
      studentDots.forEach(dot => {
        const studentIcon = L.divIcon({
          html: `
            <div class="w-3.5 h-3.5 rounded-full border border-black shadow-inner flex items-center justify-center" style="background-color: ${
              dot.clusterId === 'A' ? '#38bdf8' : dot.clusterId === 'B' ? '#4ade80' : '#fb923c'
            }"></div>
          `,
          className: 'custom-div-icon',
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        });

        L.marker([dot.lat, dot.lng], { icon: studentIcon })
          .addTo(markersGroup)
          .bindPopup(`<strong style="color: #ffffff;">طلب مجمع من الطالب رقم ${dot.id}</strong>`);
      });
    }

    // 6. Draw route lines & Active Buses
    trips.forEach(trip => {
      const start: [number, number] = trip.id === 't1' ? [33.4910, 36.3470] : [33.4960, 36.2730];
      const end: [number, number] = trip.id === 't1' ? [33.4980, 36.3120] : [33.5100, 36.2550];
      
      const currentPos = getInterpolatedTripPos(trip);

      // Interpolated middle nodes representing Damascus streets
      const pathPoints: [number, number][] = [start];
      if (obstacleInjected) {
        pathPoints.push([start[0] + 0.015, start[1] - 0.012]);
      }
      pathPoints.push(end);

      // Plot transit route line
      L.polyline(pathPoints, {
        color: trip.id === 't1' ? '#CE1126' : '#007A3D',
        weight: 3.5,
        opacity: 0.65,
        dashArray: '8, 8'
      }).addTo(routesGroup);

      // Plot Moving Bus
      const busIcon = L.divIcon({
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-8 h-8 rounded-full bg-orange-500 opacity-30 animate-ping"></div>
            <div class="w-8 h-8 rounded-full bg-[#f27d26] border-2 border-white shadow-lg flex items-center justify-center text-sm font-bold text-white z-10">
              🚌
            </div>
            ${trip.accessibilityOptimized ? '<div class="absolute -top-1.5 -right-1.5 bg-emerald-500 w-4 h-4 rounded-full border border-white text-[9px] flex items-center justify-center">♿</div>' : ''}
          </div>
        `,
        className: 'custom-div-icon',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      L.marker([currentPos.lat, currentPos.lng], { icon: busIcon })
        .addTo(routesGroup)
        .bindPopup(`
          <div class="text-[11px] font-sans text-neutral-300">
            <strong>🚍 حافلة رقم: ${trip.id === 't1' ? 'T1 - الهمك' : 'T2 - المزة'}</strong>
            <p>الوصول خلال: <span style="color: #f27d26; font-weight: bold;">${trip.etaMinutes} دقيقة</span></p>
            <p>${trip.accessibilityOptimized ? '♿ مجهزة بمصعد هيدروليكي' : 'توصيل مدرج قياسي'}</p>
          </div>
        `);
    });

  }, [simulationStep, overlayType, obstacleInjected, selectedPickupId, trips]);

  return (
    <div className="relative w-full h-full bg-black border border-neutral-900 rounded-2xl overflow-hidden shadow-2xl">
      {/* Map Control Headers */}
      <div className="absolute top-3 left-3 z-[1000] bg-black/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-neutral-800 text-xs flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-accent-orange animate-pulse" />
        <span className="font-mono text-neutral-200 font-semibold uppercase tracking-wider text-[11px]">
          خريطة دمشق التفاعلية
        </span>
      </div>

      {obstacleInjected && (
        <div className="absolute top-14 left-3 z-[1000] bg-red-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-red-800/60 text-[11px] flex items-center gap-1.5 text-red-300 animate-bounce">
          <CircleAlert className="w-3.5 h-3.5 text-red-500" />
          <span>مغلق (باب مصلى) - تفعيل الالتفاف التلقائي لحركة الحافلات</span>
        </div>
      )}

      {/* Leaflet container */}
      <div ref={containerRef} className="w-full h-full" style={{ zIndex: 1, minHeight: '360px' }} />

      {/* Modern Damascus Map legends */}
      <div className="absolute bottom-3 right-3 left-3 z-[1000] bg-black/95 backdrop-blur-md p-2 rounded-xl border border-neutral-900 text-[10px] flex justify-between items-center text-neutral-400 gap-2 overflow-x-auto select-none">
        <div className="flex items-center gap-1.5 shrink-0 text-[9px] sm:text-[10px]">
          <span className="text-red-500 text-sm">🏫</span>
          <span className="font-sans">الكليات الجامعية</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 text-[9px] sm:text-[10px]">
          <span className="text-orange-500 text-sm">📍</span>
          <span className="font-sans">موقف ذكي للركوب</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 text-[9px] sm:text-[10px]">
          <span className="text-sm">🚌</span>
          <span className="font-sans">حافلة نشطة بموقع حقيقي</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 text-[9px] sm:text-[10px]">
          <span className="text-emerald-400 text-xs">♿</span>
          <span className="font-sans">مسار مهيأ لذوي الاحتيجات</span>
        </div>
      </div>
    </div>
  );
}
