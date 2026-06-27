export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'driver' | 'admin';
  phone: string;
  avatarUrl?: string;
}

export interface StudentProfile extends UserProfile {
  universityId: string;
  universityCardNumber: string;
  isVerified: boolean;
  walletBalance: number;
  subscriptionType: 'none' | 'monthly' | 'semester' | 'annual' | 'pay-per-trip';
  subscriptionExpiry?: string;
  isDisabled: boolean; // For accessibility features
  accessibilityPref?: 'wheelchair' | 'medical' | 'priority_seat' | 'none';
  savedPickupId?: string;
}

export interface DriverProfile extends UserProfile {
  licenseNumber: string;
  identityVerified: boolean;
  documentsSubmitted: boolean;
  vehicleId: string;
  rating: number;
  status: 'active' | 'inactive' | 'busy';
  earnings: number;
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  model: string;
  capacity: number;
  occupiedSeats: number;
  hasWheelchairRamp: boolean;
  driverId: string;
}

export interface University {
  id: string;
  name: string;
  arabicName: string;
  latitude: number;
  longitude: number;
  color: string;
}

export interface Zone {
  id: string;
  name: string;
  arabicName: string;
  latitude: number;
  longitude: number;
  studentDensity: number; // 0-100
  demandScore: number; // 0-100
  delayLevel: 'low' | 'medium' | 'high';
}

export interface PickupPoint {
  id: string;
  name: string;
  arabicName: string;
  zoneId: string;
  latitude: number;
  longitude: number;
  isAccessible: boolean;
}

export interface Trip {
  id: string;
  driverId: string;
  vehicleId: string;
  routeId: string;
  universityId: string;
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  startTime?: string;
  endTime?: string;
  currentLat: number;
  currentLng: number;
  etaMinutes: number;
  pathIndex: number;
  accessibilityOptimized: boolean;
}

export interface Route {
  id: string;
  name: string;
  stops: PickupPoint[];
  universityId: string;
  estimatedDurationMin: number;
  fuelSavedLitres: number;
  co2SavedKg: number;
}

export interface Booking {
  id: string;
  tripId: string;
  studentId: string;
  pickupPointId: string;
  universityId: string;
  qrCodeValue: string;
  status: 'pending' | 'active' | 'boarded' | 'completed' | 'cancelled';
  bookingTime: string;
  cost: number;
  isAccessibilityTrip: boolean;
}

export interface Complaint {
  id: string;
  studentId: string;
  studentName: string;
  driverId?: string;
  driverName?: string;
  subject: string;
  description: string;
  status: 'pending' | 'resolved' | 'investigating';
  createdAt: string;
  adminResponse?: string;
}

export interface Rating {
  id: string;
  tripId: string;
  studentId: string;
  ratingValue: number; // 1-5
  comment: string;
  category: 'driver' | 'vehicle' | 'overall';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'info' | 'alert' | 'success' | 'booking';
  isRead: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderRole: 'student' | 'driver' | 'admin' | 'ai';
  text: string;
  createdAt: string;
}

export interface AIObjectiveAnalytics {
  tripsOptimized: number;
  minutesSaved: number;
  fuelSavedLitres: number;
  costReductionPct: number;
  occupancyImprovementPct: number;
}
