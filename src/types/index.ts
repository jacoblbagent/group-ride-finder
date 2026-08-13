// ─── Core User & Auth Types ───
export interface User {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  userType: 'rider' | 'club';
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  userType: 'rider' | 'club';
}

// ─── User Profile ───
export interface UserProfile {
  userId: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  location: string;
  coordinates: [number, number];
  rideClub: string;
  rideClubUrl: string;
  rideTypes: string[];
  certifications: string[];
  favoriteRoutes: string[];
  createdAt?: string;
  rideStats: {
    totalRides: number;
    totalMiles: number;
    totalElevation: number;
  };
  socialLinks: {
    instagram: string;
    strava: string;
    facebook: string;
    website: string;
  };
  bikeList: string[];
  availability: string[];
  customFields: CustomField[];
  theme: ProfileTheme;
}

export interface CustomField {
  id: string;
  label: string;
  value: string;
  type: 'text' | 'url' | 'multiline';
}

export interface ProfileTheme {
  headerImage: string;
  coverPosition: number;
  showStats: boolean;
  showBikes: boolean;
  showSocial: boolean;
  layout: 'standard' | 'compact' | 'hero';
}

// ─── Group Ride Events ───
export type RideStatus = 'planned' | 'confirmed' | 'cancelled' | 'completed';
export type RidePace = 'leisurely' | 'moderate' | 'brisk' | 'fast';
export type RideTerrain = 'road' | 'gravel' | 'mountain' | 'mixed';

export interface ProvidedItem {
  name: string;
  quantity: 'Few' | 'Plenty';
  description: string;
}

export interface RecommendedItem {
  name: string;
  essential: boolean;
  notes: string;
}

export type RecurrenceType = 'none' | 'weekly' | 'biweekly' | 'monthly';

// ─── Comments ───
export interface Comment {
  id: string;
  eventId: string;
  userId: string;
  parentId: string | null;
  text: string;
  createdAt: string;
  edited?: boolean;
  votes: Record<string, 'up' | 'down'>;
}

export interface CommentsState {
  items: Comment[];
  loading: boolean;
}

// ─── Notifications ───
export interface NotificationItem {
  id: string;
  eventId: string;
  type: 'event' | 'comment' | 'reply' | 'vote';
  message: string;
  read: boolean;
  createdAt: string;
  fromUserId?: string;
  commentId?: string;
}

export interface RideEvent {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  routeName: string;
  trailSystem: string;
  coordinates: [number, number];
  locationName: string;
  meetingPoint: string;
  date: string;
  startTime: string;
  endTime: string;
  status: RideStatus;
  pace: RidePace;
  terrain: RideTerrain;
  distance: number; // miles
  elevationGain: number; // feet
  maxRiders: number;
  registeredRiders: string[];
  providedItems: ProvidedItem[];
  recommendedItems: RecommendedItem[];
  requirements: string[];
  parkingNotes: string;
  weatherNotes: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  imageUrl: string;
  isPrivate: boolean;
  recurrence?: RecurrenceType;
  recurrenceEnd?: string;
  recurrenceGroupId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventsState {
  items: RideEvent[];
  myEvents: RideEvent[];
  loading: boolean;
  searchRadius: number;
  searchCenter: [number, number] | null;
  mapBounds: [[number, number], [number, number]] | null;
  mapZoom: number;
  theme: 'light' | 'dark';
  hoveredMarkerId: string | null;
  notificationsEnabled: boolean;
  notificationRadius: number;
  notifications: NotificationItem[];
  referrerPath: string;
  selectedDay: string | null;
  showRecurring: boolean;
  followedClubs: string[];
}

export interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

// ─── Application Root State ───
export interface RootState {
  auth: AuthState;
  profile: ProfileState;
  events: EventsState;
  comments: CommentsState;
}

export interface ProfileState {
  profiles: Record<string, UserProfile>;
  loading: boolean;
}