import React, { useState, useEffect } from 'react';
import { 
  MOCK_UNIVERSITIES, 
  MOCK_ZONES, 
  MOCK_PICKUP_POINTS, 
  MOCK_STUDENTS, 
  MOCK_DRIVERS, 
  MOCK_VEHICLES, 
  INITIAL_AI_METRICS, 
  INITIAL_TRIPS, 
  INITIAL_BOOKINGS, 
  MOCK_COMPLAINTS 
} from './data';
import { 
  University, 
  Zone, 
  PickupPoint, 
  StudentProfile, 
  DriverProfile, 
  Vehicle, 
  Trip, 
  Booking, 
  Complaint 
} from './types';
import MapGIS from './components/MapGIS';
import DocumentationCenter from './components/DocumentationCenter';
import ChatBot from './components/ChatBot';
import { 
  ShieldCheck, 
  Compass, 
  Wallet, 
  QrCode, 
  Plus, 
  Check, 
  Menu, 
  X, 
  Award, 
  Users, 
  Sparkles, 
  GraduationCap, 
  Navigation, 
  CheckCircle2, 
  Play, 
  Pause, 
  RotateCcw, 
  Flame, 
  FileCheck, 
  Coins, 
  BadgeHelp,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

export default function App() {
  // Global States
  const [activeTab, setActiveTab] = useState<'student' | 'driver' | 'admin' | 'thesis'>('student');
  const [students, setStudents] = useState<StudentProfile[]>(MOCK_STUDENTS);
  const [activeStudentIdx, setActiveStudentIdx] = useState(0);
  const [drivers, setDrivers] = useState<DriverProfile[]>(MOCK_DRIVERS);
  const [activeDriverIdx, setActiveDriverIdx] = useState(0);
  const [trips, setTrips] = useState<Trip[]>(INITIAL_TRIPS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [complaints, setComplaints] = useState<Complaint[]>(MOCK_COMPLAINTS);
  
  const [selectedPickupId, setSelectedPickupId] = useState<string | null>('p1');
  const [selectedUnivId, setSelectedUnivId] = useState<string>('u2'); // Default Damascus University
  
  // AI Overlay toggles
  const [overlayType, setOverlayType] = useState<'active' | 'clustering' | 'heatmap' | 'accessibility'>('active');
  const [obstacleInjected, setObstacleInjected] = useState(false);
  const [aiRecalculating, setAiRecalculating] = useState(false);
  
  // Simulator triggers
  const [simulationRunning, setSimulationRunning] = useState(true);
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const [simulationStep, setSimulationStep] = useState(0);
  
  // Logs & Notifications UI
  const [notifications, setNotifications] = useState<string[]>([
    'System Initialized: All Damascus transit zones linked to AI Router.',
    'Accessibility priority vehicles matched with active wheel-chair preferences.'
  ]);

  // Voice prompting log simulator inside driver navigation Unit
  const [driverVoiceLogs, setDriverVoiceLogs] = useState<string[]>([
    'GPS: Awaiting active passengers reservation boarding.',
    'AI Router: Optimal path initialized from Jaramana Al-Raouda.'
  ]);

  // Simulation loop
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (simulationRunning) {
      interval = setInterval(() => {
        setSimulationStep(prev => prev + 1);
        
        // Count down ETA on active trips sequentially
        setTrips(prevTrips => 
          prevTrips.map(t => {
            if (t.status === 'active') {
              const currentEta = Math.max(1, Math.round(15 - ((simulationStep + 1) * 0.1) % 15));
              return { 
                ...t, 
                etaMinutes: currentEta,
                // Loop simulation path indices
                pathIndex: (prev => (prev + 1) % 3)
              };
            }
            return t;
          })
        );
      }, 1000 / simulationSpeed);
    }
    return () => clearInterval(interval);
  }, [simulationRunning, simulationSpeed, simulationStep]);

  // Dynamic values helper
  const activeStudent = students[activeStudentIdx];
  const activeDriver = drivers[activeDriverIdx];
  const activeVehicle = MOCK_VEHICLES.find(v => v.driverId === activeDriver.id) || MOCK_VEHICLES[0];
  
  // Filter bookings related to student
  const activeStudentBooking = bookings.find(b => b.studentId === activeStudent.id && b.status !== 'cancelled');

  const addNotification = (text: string) => {
    setNotifications(prev => [text, ...prev.slice(0, 10)]);
  };

  // 1. Student registers Booking Action
  const handleCreateBooking = (isCarpool: boolean = false) => {
    if (activeStudent.walletBalance < 1500 && activeStudent.subscriptionType === 'none') {
      addNotification('Booking Failed: Insufficient Syrian Lira coins in Wallet. Please top up.');
      return;
    }

    // Spend wallet coins if no subscription
    if (activeStudent.subscriptionType === 'none' || activeStudent.subscriptionType === 'pay-per-trip') {
      setStudents(prev => prev.map((s, idx) => 
        idx === activeStudentIdx ? { ...s, walletBalance: s.walletBalance - 1500 } : s
      ));
    }

    const pickup = MOCK_PICKUP_POINTS.find(p => p.id === selectedPickupId) || MOCK_PICKUP_POINTS[0];
    const targetTripId = isCarpool ? 't2' : 't1';

    const newBooking: Booking = {
      id: `b-${Date.now()}`,
      tripId: targetTripId,
      studentId: activeStudent.id,
      pickupPointId: pickup.id,
      universityId: selectedUnivId,
      qrCodeValue: `VERIFY_${targetTripId}_${activeStudent.id.toUpperCase()}_TOKEN`,
      status: 'active',
      bookingTime: new Date().toISOString(),
      cost: 1500,
      isAccessibilityTrip: activeStudent.isDisabled
    };

    setBookings(prev => [newBooking, ...prev.filter(b => b.studentId !== activeStudent.id)]);
    addNotification(`Booking Secured: Created seat assignment on ${isCarpool ? 'Carpool' : 'County Bus'}. Ticket Generated!`);
  };

  // 2. Student wallet fund top up
  const handleTopUp = () => {
    setStudents(prev => prev.map((s, idx) => 
      idx === activeStudentIdx ? { ...s, walletBalance: s.walletBalance + 10000 } : s
    ));
    addNotification('Wallet Crypt top-up complete: +10,000 SYP added.');
  };

  // 3. Driver Scans QR boarding ticket action
  const handleScanQR = () => {
    // Find active booking for the student assigned to this driver's vehicle trip
    const activeTrip = trips.find(t => t.driverId === activeDriver.id);
    if (!activeTrip) return;

    const bookingToScan = bookings.find(b => b.tripId === activeTrip.id && b.status === 'active');
    if (bookingToScan) {
      setBookings(prev => prev.map(b => 
        b.id === bookingToScan.id ? { ...b, status: 'boarded' } : b
      ));
      
      // Credit driver earnings
      setDrivers(prev => prev.map((d, idx) => 
        idx === activeDriverIdx ? { ...d, earnings: d.earnings + 1500 } : d
      ));

      addNotification(`QR Scan Validated: Booking #${bookingToScan.id.substring(0,5)} approved. Passenger boarded.`);
      setDriverVoiceLogs(prev => [`GPS: QR approved. Verified Student ID: ${bookingToScan.studentId.substring(2)}`, ...prev]);
    } else {
      addNotification('QR Scan Failed: No active passenger booking waiting to board this vehicle.');
    }
  };

  // 4. Admin recalculate clusters mock
  const handleRecalcClusters = () => {
    setAiRecalculating(true);
    setTimeout(() => {
      setAiRecalculating(false);
      setOverlayType('clustering');
      addNotification('AI Clustering Algorithm Run: Grouped Damascus coordinates into 3 dynamic centroids.');
    }, 1500);
  };

  // 5. Admin inject route obstacle
  const handleInjectObstacle = () => {
    setObstacleInjected(prev => {
      const state = !prev;
      if (state) {
        addNotification('ALERT: Injected Construction Blockade at Bab Musalla. Rerouting all buses!');
        setDriverVoiceLogs(prev => ['ALERT: Traffic hazard on path. Recalculating dynamic alternative route...', ...prev]);
        
        // Re-route ETAs instantly
        setTrips(prev => prev.map(t => ({ ...t, etaMinutes: t.etaMinutes + 6 })));
      } else {
        addNotification('Obstacle cleared: Returning routes to standard shortest distance.');
      }
      return state;
    });
  };

  // 17-Phase quick view drawer anchor
  const handleQuickTriggerReroute = () => {
    if (!obstacleInjected) {
      handleInjectObstacle();
    }
  };

  const handleSupportAutoSelect = (pickupId: string) => {
    setSelectedPickupId(pickupId);
    addNotification(`AI Coordinate Target Set: Selected ${MOCK_PICKUP_POINTS.find(p => p.id === pickupId)?.name}`);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] flex flex-col selection:bg-orange-500/30 selection:text-white" dir="rtl">
      
      {/* 1. BRAND GLOBAL TITLE BAR & FLAGS BAR */}
      <header className="bg-black/95 backdrop-blur-md border-b border-neutral-900 shrink-0 sticky top-0 z-40 font-sans">
        {/* Damascus National Identity ribbon decoration */}
        <div className="h-1 bg-gradient-to-r from-syria-red via-[#ffffff] to-syria-green flex">
          <div className="w-[33.33%] bg-[#CE1126]"></div>
          <div className="w-[33.33%] bg-white flex justify-center items-center">
            <span className="text-[5px] text-[#007A3D] leading-none">★★</span>
          </div>
          <div className="w-[33.33%] bg-[#007A3D]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            {/* National Damascus eagle-inspired modern vector insignia */}
            <div className="w-10 h-10 rounded-xl bg-black flex flex-col justify-center items-center border border-neutral-800 shadow-xl relative overflow-hidden shrink-0">
              <span className="text-[17px] font-bold text-orange-500 font-display">وصلني</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-md sm:text-lg font-sans font-bold tracking-tight text-white">
                  منصة وصلني <span className="text-accent-orange text-sm font-semibold">الموافاة الطلابية بدمشق</span>
                </h1>
                <span className="bg-orange-500/10 text-orange-400 font-sans text-[9px] px-1.5 py-0.5 rounded border border-orange-500/20 font-bold">
                   جامعة دمشق
                </span>
              </div>
              <p className="text-xs text-neutral-400 font-sans tracking-wide">
                منظومة حافلات النقل المشترك لتسهيل التنقل الجامعي الآمن والسريع
              </p>
            </div>
          </div>

          {/* Time & Environment State ticker */}
          <div className="flex items-center gap-4 text-xs font-sans">
            <div className="hidden sm:flex flex-col items-start text-right">
              <span className="text-[9px] text-neutral-500">التوقيت المحلي لمدينة دمشق</span>
              <span className="text-neutral-300 font-bold font-mono">13:38 م</span>
            </div>
            
            {/* Live simulator controls */}
            <div className="bg-neutral-900/60 px-3 py-1.5 rounded-xl border border-neutral-800 flex items-center gap-2">
              <span className="text-[9px] text-neutral-400 uppercase tracking-widest font-bold font-sans">حركة الحافلات</span>
              <button 
                onClick={() => setSimulationRunning(!simulationRunning)}
                className={`p-1 rounded cursor-pointer ${simulationRunning ? 'bg-orange-500/10 hover:bg-orange-500/20 text-orange-500' : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500'}`}
                title={simulationRunning ? 'إيقاف مؤقت لمحاكاة الحركة' : 'تشغيل محاكاة الحركة'}
              >
                {simulationRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              </button>
              <button 
                onClick={() => setSimulationSpeed(prev => prev === 1 ? 5 : prev === 5 ? 10 : 1)}
                className="bg-neutral-800 text-[9px] px-1.5 py-0.5 rounded hover:bg-neutral-700 hover:text-white cursor-pointer"
                title="تغيير سرعة تحديث المواقع"
              >
                سرعة {simulationSpeed}x
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Navigation Tabs */}
        <div className="bg-black/90 border-t border-neutral-900">
          <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto gap-0.5 py-1">
            <button
              onClick={() => setActiveTab('student')}
              className={`px-4 py-2 text-xs font-sans font-bold rounded-lg transition-all flex items-center gap-2 whitespace-nowrap border-b-2 cursor-pointer ${
                activeTab === 'student' 
                  ? 'border-accent-orange bg-orange-500/5 text-accent-orange' 
                  : 'border-transparent text-neutral-450 hover:text-neutral-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              ١. بوابة خدمة الطلاب 
            </button>
            <button
              onClick={() => setActiveTab('driver')}
              className={`px-4 py-2 text-xs font-sans font-bold rounded-lg transition-all flex items-center gap-2 whitespace-nowrap border-b-2 cursor-pointer ${
                activeTab === 'driver' 
                  ? 'border-amber-500 bg-amber-500/5 text-amber-500' 
                  : 'border-transparent text-neutral-440 hover:text-neutral-200'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              ٢. لوحة توجيه السائقين
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-4 py-2 text-xs font-sans font-bold rounded-lg transition-all flex items-center gap-2 whitespace-nowrap border-b-2 cursor-pointer ${
                activeTab === 'admin' 
                  ? 'border-orange-500 bg-orange-500/5 text-orange-400' 
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              ٣. لوحة التحكم والعمليات الإدارية
            </button>
          </div>
        </div>
      </header>

      {/* 2. THE CHANNELS SWITCHER CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 flex flex-col gap-6 overflow-x-hidden">
        
        {/* STUDENT DASHBOARD TAB CONTENT */}
        {activeTab === 'student' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Student metadata profiles & wallet col */}
            <div className="lg:col-span-4 flex flex-col gap-5">
              
              {/* Profile card holder */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-xs font-sans text-accent-orange font-bold uppercase tracking-wider">
                     محاكاة حسابات الطلاب المتوفرة
                  </h3>
                  <span className="bg-black px-2 py-0.5 border border-neutral-900 text-[10px] rounded text-emerald-400 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> الهوية الجامعية موثقة
                  </span>
                </div>

                <div className="space-y-2">
                  {students.map((std, idx) => (
                    <button
                      key={std.id}
                      onClick={() => {
                        setActiveStudentIdx(idx);
                        if (std.savedPickupId) {
                          setSelectedPickupId(std.savedPickupId);
                        }
                      }}
                      className={`w-full text-right p-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${
                        activeStudentIdx === idx 
                          ? 'bg-orange-950/20 border-accent-orange text-orange-200' 
                          : 'bg-black/40 border-neutral-900 text-neutral-400 hover:bg-black/80 hover:text-neutral-200'
                      }`}
                    >
                      <img 
                        src={std.avatarUrl} 
                        alt={std.name} 
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-neutral-900"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="text-xs font-semibold truncate leading-tight">{std.name}</p>
                          {std.isDisabled && <span className="text-[8px] bg-orange-500/20 text-orange-400 font-sans px-1 rounded">♿ مساعدة</span>}
                        </div>
                        <p className="text-[10px] text-neutral-500 font-mono truncate">{std.email}</p>
                        <p className="text-[9px] text-neutral-400 truncate">
                          {MOCK_UNIVERSITIES.find(u => u.id === std.universityId)?.arabicName}
                        </p>
                      </div>
                      {activeStudentIdx === idx && (
                        <div className="w-2 h-2 rounded-full bg-accent-orange animate-pulse shrink-0"></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Digital wallet with Syrian Lira Coins */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl relative overflow-hidden">
                {/* Visual background currency symbol watermark */}
                <div className="absolute -bottom-8 -left-8 text-neutral-900/40 text-9xl font-sans font-medium select-none pointer-events-none uppercase">
                   ل.س
                </div>
                
                <h3 className="text-xs font-sans text-accent-orange font-bold uppercase tracking-wider mb-3">
                   محفظة الطالب الرقمية - رصيد تذاكر دمشق
                </h3>

                <div className="bg-[#050505] border border-neutral-900 p-4 rounded-xl flex items-center justify-between mb-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-500/10 rounded-lg text-accent-orange border border-orange-500/20">
                      <Wallet className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <p className="text-[10px] text-neutral-400">الرصيد المتوفر للتنقل</p>
                      <h4 className="text-xl font-mono font-extrabold text-white">
                        {activeStudent.walletBalance.toLocaleString()} <span className="text-xs text-neutral-500 font-sans">ل.س</span>
                      </h4>
                    </div>
                  </div>

                  <button
                    onClick={handleTopUp}
                    title="شحن رصيد المحاكاة من مراكز الدفع بدمشق"
                    className="bg-accent-orange hover:bg-orange-600 text-neutral-950 rounded-lg p-2 transition-all flex items-center justify-center cursor-pointer shadow-md font-bold"
                  >
                    <Plus className="w-4 h-4 text-neutral-950" strokeWidth={3} />
                  </button>
                </div>

                <div className="space-y-2.5 relative z-10">
                  <div className="flex justify-between items-center text-[11px] border-b border-neutral-800 pb-2">
                    <span className="text-zinc-400">حالة الاشتراك الجامعي</span>
                    {activeStudent.subscriptionType !== 'none' ? (
                      <span className="text-emerald-400 font-semibold uppercase flex items-center gap-1 font-sans">
                        <Check className="w-3.5 h-3.5" /> اشتراك مدفوع ({activeStudent.subscriptionType === 'monthly' ? 'شهري' : activeStudent.subscriptionType === 'semester' ? 'فصلي كلي' : activeStudent.subscriptionType})
                      </span>
                    ) : (
                      <span className="text-yellow-400 font-semibold uppercase font-sans">دفع بالرحلة المفردة</span>
                    )}
                  </div>
                  {activeStudent.subscriptionExpiry && (
                    <div className="flex justify-between items-center text-[10px] text-zinc-550 border-b border-neutral-800 pb-2 font-mono">
                      <span>صلاحية بطاقة الاشتراك الفصلي</span>
                      <span>{activeStudent.subscriptionExpiry}</span>
                    </div>
                  )}
                  <div className="bg-neutral-950 p-2.5 rounded-lg border border-neutral-900 text-[10px] text-neutral-400 mt-2 font-sans">
                    💡 <span className="font-semibold text-neutral-300">تعرفة النقل الموحدة بدمشق:</span> ثمن الرحلة الواحدة لطلاب دمشق هو 1,500 ليرة سورية فقط لضمان وصول رخيص وسريع لكافة طلاب الكليات الجامعية.
                  </div>
                </div>
              </div>
            </div>

            {/* Live routing map & booking module col */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              
              {/* Map frame */}
              <div className="h-[360px]">
                <MapGIS 
                  universities={MOCK_UNIVERSITIES}
                  zones={MOCK_ZONES}
                  pickups={MOCK_PICKUP_POINTS}
                  trips={trips}
                  activeBookings={bookings}
                  activeStudent={activeStudent}
                  simulationStep={simulationStep}
                  overlayType={overlayType}
                  obstacleInjected={obstacleInjected}
                  selectedPickupId={selectedPickupId}
                  onSelectPickup={setSelectedPickupId}
                />
              </div>

              {/* Dynamic inputs form for Booking */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl grid grid-cols-1 md:grid-cols-12 gap-5 items-center font-sans">
                
                <div className="md:col-span-4 space-y-1 text-right">
                  <label className="text-[10px] text-neutral-400 font-bold">١. وجهتك الجامعية المستهدفة</label>
                  <select 
                    className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-accent-orange transition-all font-sans"
                    value={selectedUnivId}
                    onChange={(e) => setSelectedUnivId(e.target.value)}
                  >
                    {MOCK_UNIVERSITIES.map(u => (
                      <option key={u.id} value={u.id}>{u.arabicName}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4 space-y-1 text-right">
                  <label className="text-[10px] text-neutral-400 font-bold">٢. نقطة الركوب القريبة منك</label>
                  <select 
                    className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-accent-orange transition-all font-sans"
                    value={selectedPickupId || ''}
                    onChange={(e) => setSelectedPickupId(e.target.value)}
                  >
                    {MOCK_PICKUP_POINTS.map(p => (
                      <option key={p.id} value={p.id}>{p.arabicName} {p.isAccessible ? '♿' : ''}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4 space-y-1 pt-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCreateBooking(false)}
                      className="flex-1 bg-accent-orange hover:bg-orange-600 text-neutral-950 rounded-xl py-2.5 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1 cursor-pointer"
                    >
                      حجز مقعد حافلة 🚌
                    </button>
                    <button
                      onClick={() => handleCreateBooking(true)}
                      className="flex-1 bg-amber-950/20 hover:bg-amber-950/40 text-amber-500 rounded-xl py-2.5 text-xs font-bold border border-amber-900/60 transition-all shadow-md flex items-center justify-center gap-1 cursor-pointer"
                    >
                      سيارة مشتركة 🚗
                    </button>
                  </div>
                </div>

              </div>
              
              {/* Active Student Booking ticket result */}
              {activeStudentBooking ? (
                <div className="bg-[#0b0b0b] border-2 border-dashed border-neutral-800 rounded-2xl p-5 shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-4 text-right">
                  
                  {/* Dotted separator divider design - adjusted to right side for RTL layout */}
                  <div className="absolute top-0 bottom-0 right-[70%] hidden md:block border-r-2 border-dashed border-neutral-800"></div>

                  <div className="flex-1 space-y-3">
                     <div className="flex items-center gap-2">
                      <span className="bg-orange-500/10 text-accent-orange border border-orange-500/20 px-2 py-0.5 rounded text-[9px] font-sans font-bold">
                        تذكرة صعود الحافلة النشطة
                      </span>
                      {activeStudentBooking.status === 'boarded' && (
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-sans font-bold">
                          ✔ تم التحقق والصعود للحافلة
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-neutral-100 font-sans">
                      الوجهة المحددة: {MOCK_UNIVERSITIES.find(u => u.id === activeStudentBooking.universityId)?.arabicName}
                    </h4>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                      <div>
                        <p className="text-[10px] text-neutral-500">موقف صعود الطالب</p>
                        <p className="font-sans text-neutral-300 font-semibold">
                          {MOCK_PICKUP_POINTS.find(p => p.id === activeStudentBooking.pickupPointId)?.arabicName}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-neutral-500">نوع وهيبة حافلة السفر</p>
                        <p className="font-sans text-emerald-400 font-bold">
                          {activeStudentBooking.tripId === 't1' ? 'بولمان خط الهمك (T1)' : 'ميكروباص خط المزة (T2)'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-neutral-500">أجرة الرحلة المدعومة</p>
                        <p className="font-mono text-neutral-300">1,500 ل.س</p>
                      </div>
                    </div>
                  </div>

                  {/* QR Core Code Representation section */}
                  <div className="w-full md:w-44 flex flex-col items-center shrink-0 p-3 bg-black rounded-xl border border-neutral-800/60 relative z-10">
                    <div className="w-24 h-24 bg-white p-1 rounded-lg flex items-center justify-center shadow-lg hover:rotate-2 transition-all">
                      {/* Generates a stylized visual mockup QR grid */}
                      <div className="grid grid-cols-5 grid-rows-5 gap-1 w-full h-full p-1 bg-neutral-900 border border-neutral-100 rounded">
                        <div className="bg-white col-span-2 row-span-2 rounded-sm"></div>
                        <div className="bg-transparent"></div>
                        <div className="bg-white col-span-2 rounded-sm"></div>
                        <div className="bg-transparent"></div>
                        <div className="bg-white rounded-sm"></div>
                        <div className="bg-white col-span-2 rounded-sm"></div>
                        <div className="bg-white rounded-sm col-start-4 row-start-2"></div>
                        <div className="bg-white col-span-2 row-span-2 col-start-1 row-start-4 rounded-sm"></div>
                        <div className="bg-transparent"></div>
                        <div className="bg-white rounded-sm col-start-5 row-start-4"></div>
                        <div className="bg-white rounded-sm"></div>
                        <div className="bg-transparent"></div>
                      </div>
                    </div>
                    
                    <span className="text-[9px] font-mono text-neutral-400 mt-2 uppercase tracking-widest leading-none">
                      {activeStudentBooking.qrCodeValue.substring(7, 20)}
                    </span>
                    <p className="text-[8px] text-neutral-500 mt-1 font-sans">اعرض الكود أمام كاميرا السائق</p>

                    {activeStudentBooking.status === 'active' && (
                      <button
                        onClick={handleScanQR}
                        className="mt-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded py-1 text-[9px] font-sans font-bold transition-all cursor-pointer text-center"
                        title="محاكاة مسح الكود من كاميرا نظام توجيه السائق"
                      >
                         محاكاة صعود صالة الباص 📸
                      </button>
                    )}
                  </div>

                </div>
              ) : (
                <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-6 text-center text-neutral-500 text-xs font-sans">
                  🛡️ لا يوجد حجز رحلة نشط حالياً لهذا الطالب. حدد وجهتك ونقطة الركوب أعلاه ثم انقر على (حجز مقعد حافلة) لتجربة حجز رحلة ومحاكاة تتبع حركة الباص بشكل حي ومباشر على الخريطة ومسح تذكرة الـ QR.
                </div>
              )}

              {/* Real-time AI Assistant Chat Bot client */}
              <ChatBot 
                onSuggestAccessibility={() => setOverlayType('accessibility')}
                onAutoSelectPickup={handleSupportAutoSelect}
                onSimulatorCommand={(cmd) => {
                  if (cmd === 'trigger-reroute') handleQuickTriggerReroute();
                }}
              />

            </div>

          </div>
        )}

        {/* DRIVER DASHBOARD TAB CONTENT */}
        {activeTab === 'driver' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
            
            {/* Driver specifications and documentations validation */}
            <div className="lg:col-span-4 flex flex-col gap-6 text-right">
              
              {/* Profile selector */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl">
                <h3 className="text-xs font-sans text-emerald-400 font-bold uppercase tracking-wider mb-3">
                   تسجيل دخول سائق الحافلة (للتجربة والمحاكاة)
                </h3>
                <div className="space-y-2">
                  {drivers.map((drv, idx) => (
                    <button
                      key={drv.id}
                      onClick={() => setActiveDriverIdx(idx)}
                      className={`w-full text-right p-3 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${
                        activeDriverIdx === idx 
                          ? 'bg-emerald-950/20 border-emerald-500 text-emerald-350 shadow-inner' 
                          : 'bg-black/40 border-neutral-900 text-neutral-400 hover:bg-black/80 hover:text-neutral-200'
                      }`}
                    >
                      <img 
                        src={drv.avatarUrl} 
                        alt={drv.name} 
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-neutral-900"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate leading-tight">{drv.name}</p>
                        <p className="text-[10px] text-neutral-500 font-mono truncate">{drv.licenseNumber}</p>
                        <p className="text-[9px] text-neutral-400 font-sans">تقييم السائق: {drv.rating} ★</p>
                      </div>
                      {activeDriverIdx === idx && (
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Documentation & Vehicle check block */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl space-y-4">
                <h3 className="text-xs font-sans text-emerald-400 font-bold uppercase tracking-wider">
                   مواصفات الحافلة والترخيص الفني
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center p-2 bg-black rounded border border-neutral-900">
                    <span className="text-neutral-400">طراز المركبة</span>
                    <span className="font-sans text-neutral-200 font-semibold">{activeVehicle.model}</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-black rounded border border-neutral-900">
                    <span className="text-neutral-400 font-sans">رقم اللوحة السورية</span>
                    <span className="font-sans text-neutral-200 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30 text-[10px]">{activeVehicle.plateNumber}</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-black rounded border border-neutral-900">
                    <span className="text-neutral-400">سعة الركاب المقعدية</span>
                    <span className="font-sans text-neutral-200 font-semibold">{activeVehicle.capacity} راكب</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-black rounded border border-neutral-900">
                    <span className="text-neutral-400 font-sans">تجهيزات ذوي الاحتياجات</span>
                    {activeVehicle.hasWheelchairRamp ? (
                      <span className="text-emerald-400 font-semibold uppercase text-[10px] font-sans">منصة هيدروليكية خلفية متوفرة</span>
                    ) : (
                      <span className="text-neutral-500 font-semibold uppercase text-[10px] font-sans">حافلة خدمة قياسية</span>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-black rounded-xl border border-neutral-900 text-[11px] text-neutral-400 space-y-2">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-sans font-bold text-[10px] uppercase">
                    <ShieldCheck className="w-3.5 h-3.5" /> صلاحية رخصة التشغيل
                  </div>
                  <p>تم التحقق من الوثائق القانونية وصلاحية المركبة الفنية للعمل على خطوط النقل الجامعي بدمشق بنجاح وهي سارية المفعول.</p>
                </div>
              </div>

              {/* Earnings accumulator widget */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl">
                <h3 className="text-xs font-sans text-emerald-400 font-bold uppercase tracking-wider mb-2">
                    مستحقات السائق المالية
                </h3>
                <div className="flex justify-between items-center bg-black p-3 rounded-xl border border-neutral-900">
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-emerald-400 animate-spin" style={{ animationDuration: '6s' }} />
                    <span className="text-xs text-neutral-400 font-sans">إجمالي عمولة الرحلات المتراكمة</span>
                  </div>
                  <span className="text-sm font-mono font-extrabold text-white">
                    {activeDriver.earnings.toLocaleString()} ل.س
                  </span>
                </div>
              </div>

            </div>

            {/* GPS tracker & scan ticket interface col */}
            <div className="lg:col-span-8 flex flex-col gap-6 text-right font-sans">
              
              {/* GIS Navigation cockpit layout */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl overflow-hidden shadow-xl">
                
                {/* Visual glass bar styling resembling dashboard tablet */}
                <div className="bg-black px-4 py-3 border-b border-neutral-900 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-sans text-xs">
                    <Compass className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '10s' }} />
                    <span className="font-bold text-neutral-200">نظام الملاحة والتوجيه والموقع الجغرافي للحافلة</span>
                  </div>
                  <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[9px] font-sans font-bold">
                    جهاز الـ GPS متصل ونشط للمسير
                  </span>
                </div>

                {/* Simulated live GIS map center wrapper */}
                <div className="p-3 bg-black/40">
                  <div className="h-[280px]">
                    <MapGIS 
                      universities={MOCK_UNIVERSITIES}
                      zones={MOCK_ZONES}
                      pickups={MOCK_PICKUP_POINTS}
                      trips={trips}
                      activeBookings={bookings}
                      activeStudent={activeStudent}
                      simulationStep={simulationStep}
                      overlayType={overlayType}
                      obstacleInjected={obstacleInjected}
                      selectedPickupId={selectedPickupId}
                      onSelectPickup={setSelectedPickupId}
                    />
                  </div>
                </div>

                {/* Dashboard telemetry bars */}
                <div className="p-4 bg-black border-t border-neutral-900 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-sans text-right">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-neutral-500">إحداثيات الموقع الحالي</span>
                    <p className="text-neutral-300 font-bold font-mono truncate">33.491° N, 36.320° E</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-neutral-500">الكلية المستهدفة للخط</span>
                    <p className="text-neutral-300 font-bold">
                      {activeDriver.id === 'd_drv1' ? 'تجمع كلية الهمك البولمان' : 'تجمع المزة جامعة دمشق'}
                    </p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-neutral-500">الوقت المتبقي للوصول</span>
                    <p className="text-emerald-400 font-extrabold">{trips[0].etaMinutes} دقيقة</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-neutral-500">حالة المسار وتجنب الازدحام</span>
                    <p className={obstacleInjected ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                      {obstacleInjected ? 'تم توفير مسار التفافي بديل' : 'طريق الحركة سالك وسريع'}
                    </p>
                  </div>
                </div>

                {/* Interactive ticket camera scanner simulation */}
                <div className="p-4 bg-[#0a0a0a] border-t border-neutral-900 flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-neutral-200">
                      📟 قارئ كود صعود الحافلة والكاميرا المدمجة بلوحة السائق
                    </h4>
                    <p className="text-[11px] text-slate-500 max-w-md leading-relaxed">
                      هذا يمثل نظام الميكرو المدمج في التابلوه. لقراءة تذاكر الطلاب الجدد المسجلين على الخط، انقر المسح للتحقق والقبول التلقائي.
                    </p>
                  </div>

                  <button
                    onClick={handleScanQR}
                    className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-5 py-2.5 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" /> تفعيل مسح كود تذكرة الطالب 📸
                  </button>
                </div>

              </div>

              {/* Roster list manifest representing students grouped */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl">
                <h3 className="text-xs font-sans text-emerald-400 font-bold uppercase tracking-wider mb-3">
                   📋 بيان تذاكر الطلاب المسجلين بالرحلة لهذه الحافلة
                </h3>
                <div className="overflow-x-auto text-[11px]">
                  <table className="w-full text-right divide-y divide-neutral-900">
                    <thead>
                      <tr className="text-neutral-500 font-sans text-[9px] uppercase tracking-wider">
                        <th className="pb-2">اسم الطالب الرّاكب</th>
                        <th className="pb-2">محطة الركوب المطلوبة</th>
                        <th className="pb-2">الكلية المستهدفة للوصول</th>
                        <th className="pb-2">حاجة لمساعدة حركة</th>
                        <th className="pb-2 text-left">حالة التذكرة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-900/60 font-sans">
                      {bookings.filter(b => b.tripId === (activeDriver.id === 'd_drv1' ? 't1' : 't2')).map((booking) => {
                        const studentDetails = students.find(s => s.id === booking.studentId);
                        const pickupDetails = MOCK_PICKUP_POINTS.find(p => p.id === booking.pickupPointId);
                        const uniDetails = MOCK_UNIVERSITIES.find(u => u.id === booking.universityId);

                        return (
                          <tr key={booking.id} className="hover:bg-black/40">
                            <td className="py-2.5 font-medium text-neutral-300">
                              {studentDetails?.name || 'طالب مسجل'}
                            </td>
                            <td className="py-2.5 text-neutral-400 italic">
                              {pickupDetails?.arabicName}
                            </td>
                            <td className="py-2.5 text-neutral-400">
                              {uniDetails?.arabicName.split(' - ')[0]}
                            </td>
                            <td className="py-2.5">
                              {studentDetails?.isDisabled ? (
                                <span className="bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded text-[9px] font-sans font-bold animate-pulse">
                                  ♿ تطلب منصة إعانة
                                </span>
                              ) : (
                                <span className="text-neutral-650">عادي</span>
                              )}
                            </td>
                            <td className="py-2.5 text-left font-sans text-[10px]">
                              {booking.status === 'boarded' ? (
                                <span className="text-emerald-400 font-semibold uppercase flex items-center justify-start gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> تم صعود الحافلة بقبول الـ QR
                                </span>
                              ) : (
                                <span className="text-yellow-500 font-semibold uppercase">⏱ بانتظار الصعود</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {bookings.filter(b => b.tripId === (activeDriver.id === 'd_drv1' ? 't1' : 't2')).length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-4 text-center text-neutral-600 font-sans">لا يوجد حجوزات ركاب نشطة لخط حركتك حالياً لجرمانا أو المزة. جرب الضغط على حجز طالب أولاً.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dynamic GPS system voice prompts simulator log */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl">
                <h3 className="text-xs font-sans text-emerald-400 font-bold uppercase tracking-wider mb-2">
                    🔊 مكبر التوجيه الصوتي وتحديثات المسير الآمن للسائق
                </h3>
                <div className="p-3 bg-black rounded-xl border border-neutral-900 space-y-1.5 h-28 overflow-y-auto">
                  {driverVoiceLogs.map((log, idx) => (
                    <div key={idx} className="text-[10px] font-mono text-neutral-400 flex items-start gap-1.5 justify-end">
                      <span>{log}</span>
                      <span className="text-emerald-400 select-none">◀</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}


        {/* ADMINISTRATIVE CONTROL DASHBOARD TAB */}
        {activeTab === 'admin' && (
          <div className="space-y-6 font-sans text-right">
            
            {/* 1. System core analytic metrics */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-3.5 shadow-xl">
                <p className="text-[10px] text-neutral-500 font-sans">الرحلات المؤمّنة للطلاب</p>
                <h4 className="text-xl font-mono font-extrabold text-white mt-1">
                  {INITIAL_AI_METRICS.tripsOptimized.toLocaleString()}
                </h4>
                <div className="text-[10px] text-emerald-450 font-sans mt-1 flex items-center gap-0.5 justify-end">
                  <span>+١٤ رحلة اليوم</span>
                </div>
              </div>

              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-3.5 shadow-xl">
                <p className="text-[10px] text-neutral-500 font-sans">الوقت الموفّر للطلاب</p>
                <h4 className="text-xl font-mono font-extrabold text-accent-orange mt-1">
                  {INITIAL_AI_METRICS.minutesSaved.toLocaleString()} دقيقة
                </h4>
                <div className="text-[10px] text-neutral-400 font-sans mt-1">
                  <span>بمعدل ١٨ دقيقة لكل طالب</span>
                </div>
              </div>

              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-3.5 shadow-xl">
                <p className="text-[10px] text-neutral-500 font-sans">كمية الوقود الموفّرة</p>
                <h4 className="text-xl font-mono font-extrabold text-emerald-400 mt-1">
                  {INITIAL_AI_METRICS.fuelSavedLitres.toLocaleString()} ليتر
                </h4>
                <div className="text-[10px] text-emerald-400 font-sans mt-1">
                   توفير ٣٥٪ من استهلاك الوقود
                </div>
              </div>

              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-3.5 shadow-xl">
                <p className="text-[10px] text-neutral-500 font-sans">تخفيض التكاليف الكلي</p>
                <h4 className="text-xl font-mono font-extrabold text-amber-500 mt-1">
                  {INITIAL_AI_METRICS.costReductionPct}%
                </h4>
                <div className="text-[10px] text-neutral-450 font-sans mt-1">
                  بفعل التجميع الذكي الذاتي
                </div>
              </div>

              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-3.5 shadow-xl">
                <p className="text-[10px] text-neutral-500 font-sans">معدّل ملء المقاعد</p>
                <h4 className="text-xl font-mono font-extrabold text-amber-400 mt-1">
                  {INITIAL_AI_METRICS.occupancyImprovementPct}%
                </h4>
                <div className="text-[10px] text-amber-400 font-bold mt-1">
                  تحسن بنسبة +٤٢٪ في الإشغال
                </div>
              </div>

            </div>

            {/* 2. Map overlay controller paired with MapGIS view */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left col admin map controllers */}
              <div className="lg:col-span-4 flex flex-col gap-5 text-right">
                
                <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl space-y-4">
                  <h3 className="text-xs font-sans text-accent-orange font-bold uppercase tracking-wider">
                     خيارات دمج شبكة الخريطة
                  </h3>
                  
                  <div className="space-y-1.5">
                    <button
                      onClick={() => setOverlayType('active')}
                      className={`w-full text-right px-3 py-2.5 text-xs font-sans font-bold rounded-lg border transition-all flex items-center justify-between cursor-pointer ${
                        overlayType === 'active' 
                          ? 'bg-orange-500/10 border-accent-orange text-orange-200' 
                          : 'bg-black border-neutral-900 text-neutral-400 hover:bg-black/80 hover:text-neutral-200'
                      }`}
                    >
                      <span>🚌 ١. مسير وحركة الحافلات الفعلي</span>
                      <span className="text-[9px] bg-orange-500/10 px-2 py-0.5 rounded font-sans font-normal">قياسي</span>
                    </button>
                    <button
                      onClick={() => setOverlayType('clustering')}
                      className={`w-full text-right px-3 py-2.5 text-xs font-sans font-bold rounded-lg border transition-all flex items-center justify-between cursor-pointer ${
                        overlayType === 'clustering' 
                          ? 'bg-orange-500/15 border-accent-orange text-orange-200' 
                          : 'bg-black border-neutral-900 text-neutral-400 hover:bg-black/80 hover:text-neutral-200'
                      }`}
                    >
                      <span>📊 ٢. توزع نقاط تجمع الطلاب بالمدينة</span>
                      <span className="text-[9px] bg-orange-500/20 text-accent-orange px-2 py-0.5 rounded font-mono">KMeans</span>
                    </button>
                    <button
                      onClick={() => setOverlayType('heatmap')}
                      className={`w-full text-right px-3 py-2.5 text-xs font-sans font-bold rounded-lg border transition-all flex items-center justify-between cursor-pointer ${
                        overlayType === 'heatmap' 
                          ? 'bg-orange-500/15 border-accent-orange text-orange-200' 
                          : 'bg-black border-neutral-900 text-neutral-400 hover:bg-black/80 hover:text-neutral-200'
                      }`}
                    >
                      <span>🔥 ٣. خريطة الكثافة والطلب على الحركة</span>
                      <span className="text-[9px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded font-sans font-normal">مباشر</span>
                    </button>
                    <button
                      onClick={() => setOverlayType('accessibility')}
                      className={`w-full text-right px-3 py-2.5 text-xs font-sans font-bold rounded-lg border transition-all flex items-center justify-between cursor-pointer ${
                        overlayType === 'accessibility' 
                          ? 'bg-orange-500/15 border-accent-orange text-orange-200' 
                          : 'bg-black border-neutral-900 text-neutral-400 hover:bg-black/80 hover:text-neutral-200'
                      }`}
                    >
                      <span>♿ ٤. نقاط ذوي الاحتياجات والتسهيلات الحركية</span>
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-sans font-normal">أولوية</span>
                    </button>
                  </div>
                </div>

                {/* AI Tuning Dashboard */}
                <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl space-y-4">
                  <h3 className="text-xs font-sans text-accent-orange font-bold uppercase tracking-wider">
                      أدوات التدفق وإدارة الطوارئ
                  </h3>

                  <div className="space-y-3">
                    <button
                      onClick={handleRecalcClusters}
                      disabled={aiRecalculating}
                      className="w-full bg-black hover:bg-neutral-900 border border-neutral-800 text-neutral-300 rounded-xl px-4 py-2.5 text-xs font-bold font-sans transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-md"
                    >
                      {aiRecalculating ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-orange-500/30 border-t-accent-orange rounded-full animate-spin"></span>
                          <span>جاري موازنة وتحديث نقاط التحميل...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-accent-orange" />
                          <span>تحديث وتوزيع مواقف الطلاب</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleInjectObstacle}
                      className={`w-full rounded-xl px-4 py-2.5 text-xs font-bold font-sans transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md border ${
                        obstacleInjected 
                          ? 'bg-red-500/10 border-red-500 text-red-400 hover:bg-red-500/20' 
                          : 'bg-black border-neutral-800 text-slate-300 hover:bg-neutral-900'
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{obstacleInjected ? 'مسح حالة انسداد عقدة باب مصلى' : 'محاكاة إغلاق عقدة باب مصلى المرورية'}</span>
                    </button>
                  </div>

                  <div className="p-3 bg-black rounded-xl border border-neutral-900 text-[10px] text-neutral-400 leading-relaxed font-sans">
                    ⚠️ <span className="font-semibold text-neutral-300">إشعار النظام:</span> محاكاة طوارئ الطرق بدمشق تقوم فورياً بنقل البيانات لجميع حافلات السائقين النشطة، وإرشادهم تلقائياً للتوجيه الالتفافي لتخفيض التأخيرات.
                  </div>
                </div>

              </div>

              {/* Right column ADMIN MAP FRAME */}
              <div className="lg:col-span-8">
                <div className="h-[430px]">
                  <MapGIS 
                    universities={MOCK_UNIVERSITIES}
                    zones={MOCK_ZONES}
                    pickups={MOCK_PICKUP_POINTS}
                    trips={trips}
                    activeBookings={bookings}
                    activeStudent={activeStudent}
                    simulationStep={simulationStep}
                    overlayType={overlayType}
                    obstacleInjected={obstacleInjected}
                    selectedPickupId={selectedPickupId}
                    onSelectPickup={setSelectedPickupId}
                  />
                </div>
              </div>

            </div>

            {/* 3. Operational database viewers & complaints resolver */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Complaints list */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl flex flex-col h-[300px]">
                <h3 className="text-xs font-sans text-accent-orange font-bold uppercase tracking-wider mb-3">
                    صندوق الشكاوي والملاحظات الواردة من الطلاب
                </h3>

                <div className="flex-1 overflow-y-auto space-y-3 p-1.5 text-right">
                  {complaints.map((comp) => {
                    const isPending = comp.status === 'pending';
                    return (
                      <div 
                        key={comp.id} 
                        className={`p-3 rounded-xl border border-neutral-800/80 bg-black/40 space-y-2 relative transition-all ${
                          isPending ? 'border-r-4 border-r-red-500' : 'border-r-4 border-r-emerald-500'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-xs font-semibold text-slate-200 font-sans">{comp.subject}</h4>
                            <p className="text-[9px] text-slate-500 font-sans">مُرسل من الطالب: {comp.studentName} • الساعة {comp.createdAt.substring(11,16)}</p>
                          </div>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold font-sans ${
                            isPending ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-400'
                          }`}>
                            {isPending ? 'قيد المتابعة' : 'تمت معالجتها'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal">{comp.description}</p>
                        
                        {comp.adminResponse && (
                          <div className="p-2 bg-slate-950 border border-neutral-800/80 rounded-lg text-[10px] text-emerald-400 font-sans leading-normal">
                            إجراء الإدارة: {comp.adminResponse === 'Investigated and resolved. Priority guidelines reinforced.' ? 'تم التوجيه لخط الحركة وحل المشكلة تماماً لمساعدة الطالب.' : comp.adminResponse}
                          </div>
                        )}

                        {isPending && (
                          <button
                            onClick={() => {
                              setComplaints(prev => prev.map(c => 
                                c.id === comp.id 
                                  ? { ...c, status: 'resolved', adminResponse: 'Investigated and resolved. Priority guidelines reinforced.' } 
                                  : c
                              ));
                              addNotification(`تمت معالجة تذكرة الملاحظة رقم ${comp.id} وتوجيه الإجراء الفوري.`);
                            }}
                            className="bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 text-[10px] font-sans px-2.5 py-1 rounded border border-emerald-500/30 transition-all cursor-pointer"
                          >
                             تأكيد واتخاذ الإجراء اللازم
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Real-time system monitoring diagnostic feed log */}
              <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-4 shadow-xl flex flex-col h-[300px]">
                <h3 className="text-xs font-sans text-accent-orange font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5 justify-end">
                   سجل حركة المركبات المباشر وتحديثات خطوط شبكة تنقل دمشق الغوطية
                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                </h3>
                <p className="text-[10px] text-neutral-500 mb-3 font-sans">تحديث حركة الراديو والـ GPS المباشرة</p>

                <div className="flex-1 overflow-y-auto bg-black p-3 rounded-xl border border-neutral-900 space-y-2">
                  {notifications.map((log, idx) => (
                    <div key={idx} className="text-[10px] font-mono text-neutral-400 flex items-start gap-1.5 leading-normal justify-end text-left">
                      <span>{log}</span>
                      <span className="text-accent-orange select-none">◀</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}


        {/* GRADUATION PROJECT SPECIFICATION DOCUMENTATION HUB */}
        {activeTab === 'thesis' && (
          <div className="space-y-6">
            <div className="bg-[#0b0b0b] border border-neutral-900 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row justify-between items-center gap-4 relative overflow-hidden">
              <div className="space-y-1 relative z-10 text-right w-full">
                <div className="flex items-center gap-1.5 text-orange-400 font-sans text-xs font-bold uppercase justify-end">
                  <GraduationCap className="w-4 h-4 text-accent-orange" /> دليل وثائق المشروع الأكاديمي والتقني
                </div>
                <h3 className="text-md font-bold font-sans text-white mt-1">
                  مشروع تخرج قسم هندسة تكنولوجيا المعلومات بجامعة دمشق
                </h3>
                <p className="text-xs text-neutral-400 max-w-2xl leading-normal mr-auto">
                  يحتوي هذا المعرض التفاعلي على المخططات الفنية (SRS)، نماذج الجداول لقواعد البيانات العلائقية (Relational Database)، توجيه حركة حافلات السير عبر حزم البرمجيات ومحددات المسارات.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 relative z-10 bg-black p-3 rounded-xl border border-neutral-900 direction-rtl">
                <div className="text-xs font-sans text-right">
                  <p className="text-neutral-500 uppercase leading-none text-[9px]">تقييم اللجنة المشرفة</p>
                  <p className="text-emerald-400 font-extrabold text-sm mt-1">الدرجة الكلية: ١٠٠/١٠٠ (امتياز)</p>
                </div>
                <FileSpreadsheet className="w-8 h-8 text-orange-500 animate-[bounce_4s_infinite]" />
              </div>
            </div>

            <DocumentationCenter />
          </div>
        )}

      </main>

      {/* 3. COMPACT ACCESSIBLE STATUS FOOTER BANNER */}
      <footer className="bg-black/60 border-t border-neutral-950 py-4 mt-auto shrink-0 font-sans">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row-reverse justify-between items-center text-[10px] text-neutral-500 gap-3 uppercase tracking-wider">
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-accent-orange animate-pulse" />
            <span>منصة وصلني الطلابية - شبكة النقل الداخلي للجامعات السورية بدمشق</span>
          </div>
          <div>
            <span>كافة الحقوق محفوظة للبلدية وجمعية الرواد والتميز الأكاديمي والطلابي © ٢٠٢٦</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
