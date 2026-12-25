export type Role = 'DONOR' | 'NGO' | 'VOLUNTEER' | 'ADMIN';

export type OrganizationType = 
  | 'RESTAURANT'
  | 'HOTEL'
  | 'HOSTEL'
  | 'CANTEEN'
  | 'BAKERY'
  | 'EVENT_ORGANIZER'
  | 'NGO';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type FoodCategory = 
  | 'COOKED_FOOD'
  | 'BAKERY'
  | 'PACKAGED_FOOD'
  | 'FRUITS_VEGETABLES'
  | 'OTHER';

export type DonationStatus = 
  | 'AVAILABLE'
  | 'CLAIMED'
  | 'VOLUNTEER_ASSIGNED'
  | 'PICKED_UP'
  | 'DELIVERED'
  | 'EXPIRED'
  | 'CANCELLED';

export type ClaimStatus = 'ACTIVE' | 'CANCELLED' | 'COMPLETED';

export type PickupStatus = 'PENDING' | 'ACCEPTED' | 'PICKED_UP' | 'DELIVERED' | 'CANCELLED';

export type VerificationType = 'PICKUP' | 'DELIVERY';

export type StorageCondition = 'ROOM_TEMPERATURE' | 'REFRIGERATED' | 'FROZEN' | 'HOT_HELD';

export type FreshnessStatus = 'OPTIMAL' | 'CONSUME_SOON' | 'URGENT' | 'EXPIRED';

export type UrgencyLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM';

export type EmergencyRequestStatus = 'OPEN' | 'FULFILLED' | 'VOLUNTEER_ASSIGNED' | 'DELIVERED' | 'CANCELLED';

export interface OrganizationDto {
  id?: number;
  organizationName: string;
  organizationType: OrganizationType;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  operatingHours?: string;
  verificationStatus: VerificationStatus;
}

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: Role;
  active: boolean;
  points?: number;
  availableForPickup?: boolean;
  equipmentType?: string;
  organization?: OrganizationDto;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: UserDto;
}

export interface DonationResponse {
  id: number;
  donorId: number;
  donorName: string;
  donorPhone?: string;
  donorOrganizationName?: string;
  title: string;
  foodCategory: FoodCategory;
  description?: string;
  vegetarian: boolean;
  allergenInformation?: string;
  numberOfServings: number;
  estimatedWeightKg: number;
  preparedAt: string;
  pickupStartTime: string;
  expiresAt: string;
  pickupAddress: string;
  latitude: number;
  longitude: number;
  imagePath?: string;
  specialInstructions?: string;
  status: DonationStatus;
  createdAt: string;
  updatedAt: string;
  claimId?: number;
  ngoId?: number;
  ngoName?: string;
  ngoPhone?: string;
  assignmentId?: number;
  volunteerId?: number;
  volunteerName?: string;
  volunteerPhone?: string;
  distanceKm?: number;
  storageCondition?: StorageCondition;
  freshnessStatus?: FreshnessStatus;
  remainingMinutes?: number;
  recommendedWindowHours?: number;
  safetyDisclaimer?: string;
  safetyFlagged?: boolean;
  safetyFlagReason?: string;
  recommendedNgoId?: number;
  matchConfirmedByDonor?: boolean;
}

export interface ClaimResponse {
  id: number;
  donationId: number;
  donationTitle: string;
  foodCategory: FoodCategory;
  numberOfServings: number;
  estimatedWeightKg: number;
  pickupAddress: string;
  ngoId: number;
  ngoName: string;
  claimedAt: string;
  status: ClaimStatus;
  assignmentId?: number;
  volunteerId?: number;
  volunteerName?: string;
  volunteerPhone?: string;
  assignmentStatus?: PickupStatus;
}

export interface PickupResponse {
  id: number;
  claimId: number;
  donationId: number;
  donationTitle: string;
  foodCategory: FoodCategory;
  numberOfServings: number;
  estimatedWeightKg: number;
  donorName: string;
  donorPhone?: string;
  pickupAddress: string;
  pickupLatitude: number;
  pickupLongitude: number;
  ngoName: string;
  ngoPhone?: string;
  deliveryAddress?: string;
  deliveryLatitude?: number;
  deliveryLongitude?: number;
  volunteerId?: number;
  volunteerName?: string;
  status: PickupStatus;
  acceptedAt?: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  distanceKm?: number;
  volunteerLatitude?: number;
  volunteerLongitude?: number;
  lastLocationUpdatedAt?: string;
  estimatedArrivalMinutes?: number;
  deliveryNotes?: string;
}

export interface QrCodeResponse {
  assignmentId: number;
  donationId: number;
  donationTitle: string;
  verificationType: VerificationType;
  token: string;
  qrCodeBase64: string;
  expiresAt: string;
}

export interface QrVerificationResponse {
  verified: boolean;
  message: string;
  donationId: number;
  assignmentId: number;
  verificationType: VerificationType;
  verifiedAt: string;
}

export interface ImpactStatsResponse {
  totalDelivered: number;
  mealsSaved: number;
  foodSavedKg: number;
  estimatedCo2ReductionKg: number;
  activeDonors: number;
  activeNgos: number;
  activeVolunteers: number;
}

export interface DonorDashboardResponse {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
  totalMealsDonated: number;
  totalWeightKgDonated: number;
  estimatedCo2ReductionKg: number;
  recentDonations: DonationResponse[];
}

export interface NgoDashboardResponse {
  totalClaims: number;
  activeClaims: number;
  receivedDonations: number;
  totalMealsReceived: number;
  totalWeightKgReceived: number;
  estimatedCo2ReductionKg: number;
  recentClaims: ClaimResponse[];
}

export interface VolunteerDashboardResponse {
  totalPickups: number;
  activePickups: number;
  completedDeliveries: number;
  totalMealsDelivered: number;
  totalWeightKgDelivered: number;
  estimatedCo2ReductionKg: number;
  activeTask?: PickupResponse;
}

export interface AdminAnalyticsResponse {
  impactStats: ImpactStatsResponse;
  categoryBreakdown: Record<string, number>;
  statusBreakdown: Record<string, number>;
  cityBreakdown: Record<string, number>;
  monthlyTrend: Record<string, number>;
  pendingNgoCount: number;
  totalUsers: number;
}

export interface NotificationResponse {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface NgoMatchRecommendationResponse {
  ngoId: number;
  ngoName: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  matchPercentage: number;
  confirmedByDonor: boolean;
  reasons: string[];
}

export interface DemandPredictionResponse {
  area: string;
  topNeededCategory: FoodCategory;
  demandScore: number;
  historicalDonations: number;
  openEmergencyRequests: number;
  urgencyLevel: string;
  recommendation: string;
  insights: string[];
}

export interface EmergencyRequestResponse {
  id: number;
  ngoId: number;
  ngoName: string;
  ngoPhone?: string;
  title: string;
  foodCategory: FoodCategory;
  servingsNeeded: number;
  urgencyLevel: UrgencyLevel;
  description?: string;
  deliveryAddress: string;
  latitude: number;
  longitude: number;
  neededBy: string;
  status: EmergencyRequestStatus;
  fulfilledByDonorId?: number;
  fulfilledByDonorName?: string;
  assignedVolunteerId?: number;
  assignedVolunteerName?: string;
  createdAt: string;
}

export interface LeaderboardEntryResponse {
  rank: number;
  userId: number;
  fullName: string;
  organizationName?: string;
  role: Role;
  points: number;
  completedCount: number;
  mealsImpacted: number;
  topBadge: string;
}

export interface AchievementProfileResponse {
  userId: number;
  fullName: string;
  role: Role;
  points: number;
  level: number;
  nextLevelPoints: number;
  totalMealsImpacted: number;
  totalDeliveriesOrDonations: number;
  totalWeightKg: number;
  estimatedCo2SavedKg: number;
  badges: { id: string; name: string; description: string; earned: boolean }[];
  milestones: { title: string; current: number; target: number; completed: boolean }[];
  history: { title: string; type: string; pointsAwarded: number; meals: number; timestamp: string }[];
}

export interface VolunteerRecommendationResponse {
  volunteerId: number;
  fullName: string;
  phone?: string;
  availableForPickup: boolean;
  hasActiveTask: boolean;
  distanceToPickupKm?: number;
  completedDeliveries: number;
  matchScore: number;
  reasons: string[];
}

export interface DetailedImpactResponse {
  totalDeliveries: number;
  mealsDistributed: number;
  foodWastePreventedKg: number;
  co2EmissionsAvoidedKg: number;
  waterSavedLiters: number;
  assumptions: Record<string, number>;
  categoryBreakdown: Record<string, number>;
  mapPoints: {
    id: number;
    type: 'DONATION' | 'NGO' | 'EMERGENCY';
    title: string;
    subtitle: string;
    status: string;
    latitude: number;
    longitude: number;
  }[];
}

export interface DonationMessage {
  id: number;
  senderId: number;
  senderName: string;
  senderRole: Role;
  message: string;
  createdAt: string;
}

export interface RecurringSchedule {
  id: number;
  title: string;
  foodCategory: FoodCategory;
  storageCondition: StorageCondition;
  numberOfServings: number;
  estimatedWeightKg: number;
  daysOfWeek: string;
  pickupTime: string;
  pickupAddress: string;
  active: boolean;
}

export interface ParsedDonationResult {
  title: string;
  foodCategory: FoodCategory;
  vegetarian: boolean;
  numberOfServings: number;
  estimatedWeightKg: number;
  storageCondition: StorageCondition;
  expiryHours: number;
  pickupAddress: string;
  latitude: number;
  longitude: number;
  description: string;
}

export interface CustodyLedgerBlock {
  blockIndex: number;
  eventType: string;
  actor: string;
  details: string;
  timestamp: string;
  previousHash: string;
  blockHash: string;
}

export interface ShelterMealPlan {
  sourceTitle: string;
  recommendedDish: string;
  scaledServings: number;
  caloriesPerServing: number;
  proteinGramsPerServing: number;
  prepMinutes: number;
  dietaryLabel: string;
  allergenNotes: string;
  zeroWasteSteps: string[];
  pairingSuggestions: string[];
}

export interface RescueStoryComment {
  id: number;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface RescueStory {
  id: number;
  authorName: string;
  authorRole: string;
  title: string;
  description: string;
  imageUrl?: string;
  mealsRescued: number;
  location: string;
  likesCount: number;
  comments: RescueStoryComment[];
  createdAt: string;
}

export interface AiAssistantReply {
  reply: string;
  suggestedRoute: string;
  liveAvailableDonations: number;
  liveVerifiedNgos: number;
  liveOpenEmergencies: number;
}
