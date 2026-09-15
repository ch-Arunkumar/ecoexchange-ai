/**
 * EcoExchange AI — Standard Real-Time Socket Event Interfaces & Type Definitions
 */

export interface MaterialCreatedPayload {
  materialId: string | number;
  manufacturerId: string | number;
  materialName: string;
  quantity: number;
  unit: string;
  category: string;
  price?: number;
  location?: string;
  latitude?: number | null;
  longitude?: number | null;
  carbonSavingsPerUnit?: number;
  images?: string[];
  createdAt?: string;
}

export interface RequirementCreatedPayload {
  requirementId: string | number;
  buyerId: string | number;
  materialName: string;
  requiredQuantity: number;
  unit: string;
  category: string;
  budget?: string | number;
  location?: string;
  createdAt?: string;
}

export interface MatchDetectedPayload {
  matchId: string;
  listingId: string | number;
  requirementId: string | number;
  score: number;
  matchLevel?: string;
  materialName?: string;
  carbonSavings?: number;
  estimatedSavings?: number;
  reasons?: string[];
  timestamp?: string;
}

export interface DealStatusChangedPayload {
  dealId: string | number;
  dealNumber: string;
  status: string;
  canonicalStatus: string;
  updatedBy?: string | number | null;
  escrowState?: string;
  shipmentStatus?: string;
  timestamp: string;
  deal?: any;
}

export interface ChatMessagePayload {
  messageId: string;
  dealId?: string | number;
  conversationId?: string | number;
  senderId: string | number;
  senderName?: string;
  text: string;
  content?: string;
  timestamp: string;
  isOffer?: boolean;
  offerAmount?: number | null;
}

export interface ChatTypingPayload {
  dealId?: string | number | null;
  conversationId?: string | number | null;
  userId: string | number;
  isTyping: boolean;
}

export interface EsgMetricPayload {
  totalCarbonOffsetKg: number;
  totalCarbonOffsetTons: number;
  totalDivertedTonnes: number;
  totalWaterSavedLiters: number;
  liveTransactionsCount: number;
  timestamp: string;
}

export interface PickupLocationPayload {
  dealId: string | number;
  latitude: number;
  longitude: number;
  speed?: number | null;
  heading?: number | null;
  timestamp: string;
  distanceKm?: number | null;
  durationText?: string | null;
}

export type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected' | 'connecting';
