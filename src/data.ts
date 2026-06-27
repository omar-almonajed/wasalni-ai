import { 
  University, 
  Zone, 
  PickupPoint, 
  StudentProfile, 
  DriverProfile, 
  Vehicle, 
  Trip, 
  Booking, 
  Complaint, 
  AIObjectiveAnalytics 
} from './types';

import jsonData from './data.json';

// Damascus Universities
export const MOCK_UNIVERSITIES: University[] = jsonData.MOCK_UNIVERSITIES as University[];

// Damascus AI Zones with realistic density and relative coords
export const MOCK_ZONES: Zone[] = jsonData.MOCK_ZONES as Zone[];

// Smart generated pickup points
export const MOCK_PICKUP_POINTS: PickupPoint[] = jsonData.MOCK_PICKUP_POINTS as PickupPoint[];

// Student Mock data
export const MOCK_STUDENTS: StudentProfile[] = jsonData.MOCK_STUDENTS as StudentProfile[];

// Driver Mock data
export const MOCK_DRIVERS: DriverProfile[] = jsonData.MOCK_DRIVERS as DriverProfile[];

// Vehicles Mock data
export const MOCK_VEHICLES: Vehicle[] = jsonData.MOCK_VEHICLES as Vehicle[];

// AI Analytical Scores
export const INITIAL_AI_METRICS: AIObjectiveAnalytics = jsonData.INITIAL_AI_METRICS as AIObjectiveAnalytics;

// Simulated path nodes for map routes
export const PATHS_MOCK = jsonData.PATHS_MOCK;

// Initial simulated active trips
export const INITIAL_TRIPS: Trip[] = jsonData.INITIAL_TRIPS as Trip[];

// Initial bookings mock
export const INITIAL_BOOKINGS: Booking[] = jsonData.INITIAL_BOOKINGS as Booking[];

// Initial complaints
export const MOCK_COMPLAINTS: Complaint[] = jsonData.MOCK_COMPLAINTS as Complaint[];

// 17-Phase Graduation Project details
export const GRADUATION_PROJECT_PRIME_DOCS = jsonData.GRADUATION_PROJECT_PRIME_DOCS;
