import { Room, RoomType, Booking, Guest, DashboardStats, HousekeepingTask } from '@/types/hotel';

export const roomTypes: RoomType[] = [
  {
    id: '1',
    name: 'Standard',
    description: 'Comfortable room with essential amenities',
    basePrice: 2500,
    maxOccupancy: 2,
    amenities: ['AC', 'TV', 'Wi-Fi', 'Attached Bathroom'],
  },
  {
    id: '2',
    name: 'Deluxe',
    description: 'Spacious room with premium amenities',
    basePrice: 4000,
    maxOccupancy: 3,
    amenities: ['AC', 'TV', 'Wi-Fi', 'Mini Bar', 'Room Service', 'Balcony'],
  },
  {
    id: '3',
    name: 'Suite',
    description: 'Luxury suite with separate living area',
    basePrice: 7500,
    maxOccupancy: 4,
    amenities: ['AC', 'Smart TV', 'Wi-Fi', 'Mini Bar', 'Room Service', 'Jacuzzi', 'Living Room'],
  },
  {
    id: '4',
    name: 'Presidential Suite',
    description: 'Ultimate luxury with exclusive amenities',
    basePrice: 15000,
    maxOccupancy: 6,
    amenities: ['AC', 'Smart TV', 'Wi-Fi', 'Full Bar', '24/7 Butler', 'Private Pool', 'Conference Room'],
  },
];

export const rooms: Room[] = [
  { id: '101', roomNumber: '101', floor: 1, roomTypeId: '1', roomType: roomTypes[0], status: 'available' },
  { id: '102', roomNumber: '102', floor: 1, roomTypeId: '1', roomType: roomTypes[0], status: 'occupied' },
  { id: '103', roomNumber: '103', floor: 1, roomTypeId: '2', roomType: roomTypes[1], status: 'reserved' },
  { id: '104', roomNumber: '104', floor: 1, roomTypeId: '1', roomType: roomTypes[0], status: 'dirty' },
  { id: '201', roomNumber: '201', floor: 2, roomTypeId: '2', roomType: roomTypes[1], status: 'available' },
  { id: '202', roomNumber: '202', floor: 2, roomTypeId: '2', roomType: roomTypes[1], status: 'cleaning' },
  { id: '203', roomNumber: '203', floor: 2, roomTypeId: '3', roomType: roomTypes[2], status: 'occupied' },
  { id: '204', roomNumber: '204', floor: 2, roomTypeId: '1', roomType: roomTypes[0], status: 'maintenance' },
  { id: '301', roomNumber: '301', floor: 3, roomTypeId: '3', roomType: roomTypes[2], status: 'available' },
  { id: '302', roomNumber: '302', floor: 3, roomTypeId: '3', roomType: roomTypes[2], status: 'reserved' },
  { id: '303', roomNumber: '303', floor: 3, roomTypeId: '4', roomType: roomTypes[3], status: 'available' },
  { id: '304', roomNumber: '304', floor: 3, roomTypeId: '4', roomType: roomTypes[3], status: 'occupied' },
];

export const guests: Guest[] = [
  {
    id: '1',
    firstName: 'Rajesh',
    lastName: 'Kumar',
    email: 'rajesh.kumar@email.com',
    phone: '+91 98765 43210',
    idType: 'Aadhaar',
    idNumber: '1234 5678 9012',
  },
  {
    id: '2',
    firstName: 'Priya',
    lastName: 'Sharma',
    email: 'priya.sharma@email.com',
    phone: '+91 87654 32109',
    idType: 'Passport',
    idNumber: 'J1234567',
  },
];

export const bookings: Booking[] = [
  {
    id: '1',
    bookingPin: 'BK2024001',
    roomId: '102',
    room: rooms[1],
    guestId: '1',
    guest: guests[0],
    checkInDate: '2024-01-15',
    checkOutDate: '2024-01-18',
    status: 'checked_in',
    source: 'walk_in',
    totalAmount: 7500,
    paidAmount: 5000,
    pendingAmount: 2500,
    createdAt: '2024-01-15T10:30:00Z',
    createdBy: 'receptionist_1',
  },
  {
    id: '2',
    bookingPin: 'BK2024002',
    roomId: '103',
    room: rooms[2],
    guestId: '2',
    guest: guests[1],
    checkInDate: '2024-01-16',
    checkOutDate: '2024-01-20',
    status: 'confirmed',
    source: 'online',
    totalAmount: 16000,
    paidAmount: 16000,
    pendingAmount: 0,
    createdAt: '2024-01-10T14:20:00Z',
    createdBy: 'system',
  },
];

export const dashboardStats: DashboardStats = {
  totalRooms: 12,
  availableRooms: 4,
  occupiedRooms: 4,
  dirtyRooms: 2,
  todayRevenue: 45500,
  pendingPayments: 12500,
  todayCheckIns: 3,
  todayCheckOuts: 2,
  occupancyRate: 67,
};

export const housekeepingTasks: HousekeepingTask[] = [
  {
    id: '1',
    roomId: '104',
    room: rooms[3],
    assignedTo: 'Sunita',
    status: 'pending',
    priority: 'high',
    createdAt: '2024-01-15T08:00:00Z',
  },
  {
    id: '2',
    roomId: '202',
    room: rooms[5],
    assignedTo: 'Ramesh',
    status: 'in_progress',
    priority: 'medium',
    createdAt: '2024-01-15T09:30:00Z',
  },
];

export const revenueData = [
  { date: 'Mon', revenue: 32000, bookings: 5 },
  { date: 'Tue', revenue: 28500, bookings: 4 },
  { date: 'Wed', revenue: 41000, bookings: 7 },
  { date: 'Thu', revenue: 38500, bookings: 6 },
  { date: 'Fri', revenue: 52000, bookings: 9 },
  { date: 'Sat', revenue: 68000, bookings: 12 },
  { date: 'Sun', revenue: 45500, bookings: 8 },
];

export const roomStatusDistribution = [
  { status: 'Available', count: 4, color: 'hsl(var(--status-available))' },
  { status: 'Occupied', count: 4, color: 'hsl(var(--status-occupied))' },
  { status: 'Reserved', count: 2, color: 'hsl(var(--status-reserved))' },
  { status: 'Dirty', count: 1, color: 'hsl(var(--status-dirty))' },
  { status: 'Maintenance', count: 1, color: 'hsl(var(--status-maintenance))' },
];
