// Room Status State Machine
export type RoomStatus = 
  | 'available' 
  | 'reserved' 
  | 'occupied' 
  | 'dirty' 
  | 'cleaning' 
  | 'maintenance';

export type BookingStatus = 
  | 'confirmed' 
  | 'checked_in' 
  | 'checked_out' 
  | 'cancelled' 
  | 'no_show';

export type BookingSource = 'walk_in' | 'online' | 'agent' | 'corporate';

export type PaymentMethod = 'cash' | 'upi' | 'card' | 'online';

export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded';

export type UserRole = 
  | 'super_admin' 
  | 'manager' 
  | 'receptionist' 
  | 'accountant' 
  | 'housekeeping';

export interface RoomType {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  maxOccupancy: number;
  amenities: string[];
}

export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  roomTypeId: string;
  roomType: RoomType;
  status: RoomStatus;
  lastCleanedAt?: string;
  notes?: string;
}

export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  idType: string;
  idNumber: string;
  address?: string;
}

export interface Booking {
  id: string;
  bookingPin: string;
  roomId: string;
  room: Room;
  guestId: string;
  guest: Guest;
  additionalGuests?: Guest[];
  checkInDate: string;
  checkOutDate: string;
  status: BookingStatus;
  source: BookingSource;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  specialRequests?: string;
  createdAt: string;
  createdBy: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  notes?: string;
  collectedBy: string;
  createdAt: string;
}

export interface HousekeepingTask {
  id: string;
  roomId: string;
  room: Room;
  assignedTo: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  notes?: string;
  createdAt: string;
  completedAt?: string;
}

export interface DashboardStats {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  dirtyRooms: number;
  todayRevenue: number;
  pendingPayments: number;
  todayCheckIns: number;
  todayCheckOuts: number;
  occupancyRate: number;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  performedBy: string;
  createdAt: string;
}
