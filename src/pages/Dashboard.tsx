import { motion } from 'framer-motion';
import {
  BedDouble,
  CalendarCheck,
  DollarSign,
  TrendingUp,
  Users,
  Clock,
  LogIn,
  LogOut,
  AlertTriangle,
} from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { dashboardStats, revenueData, bookings, rooms, housekeepingTasks } from '@/lib/mock-data';
import { RoomStatusBadge } from '@/components/rooms/RoomStatusBadge';
import { BookingStatusBadge } from '@/components/bookings/BookingStatusBadge';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your hotel overview.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock size={16} />
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Rooms"
          value={dashboardStats.totalRooms}
          subtitle={`${dashboardStats.availableRooms} available`}
          icon={BedDouble}
          variant="default"
          delay={0}
        />
        <StatCard
          title="Occupancy Rate"
          value={`${dashboardStats.occupancyRate}%`}
          subtitle={`${dashboardStats.occupiedRooms} rooms occupied`}
          icon={TrendingUp}
          trend={{ value: 12, isPositive: true }}
          variant="primary"
          delay={0.1}
        />
        <StatCard
          title="Today's Revenue"
          value={`₹${dashboardStats.todayRevenue.toLocaleString()}`}
          subtitle="From all bookings"
          icon={DollarSign}
          trend={{ value: 8, isPositive: true }}
          variant="success"
          delay={0.2}
        />
        <StatCard
          title="Pending Payments"
          value={`₹${dashboardStats.pendingPayments.toLocaleString()}`}
          subtitle="From active bookings"
          icon={AlertTriangle}
          variant="warning"
          delay={0.3}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card rounded-xl p-4 shadow-md border border-border/50"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-status-available/10 flex items-center justify-center">
              <LogIn size={20} className="text-status-available" />
            </div>
            <div>
              <p className="text-2xl font-bold">{dashboardStats.todayCheckIns}</p>
              <p className="text-xs text-muted-foreground">Today's Check-ins</p>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="bg-card rounded-xl p-4 shadow-md border border-border/50"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-status-occupied/10 flex items-center justify-center">
              <LogOut size={20} className="text-status-occupied" />
            </div>
            <div>
              <p className="text-2xl font-bold">{dashboardStats.todayCheckOuts}</p>
              <p className="text-xs text-muted-foreground">Today's Check-outs</p>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-card rounded-xl p-4 shadow-md border border-border/50"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-status-dirty/10 flex items-center justify-center">
              <BedDouble size={20} className="text-status-dirty" />
            </div>
            <div>
              <p className="text-2xl font-bold">{dashboardStats.dirtyRooms}</p>
              <p className="text-xs text-muted-foreground">Rooms to Clean</p>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="bg-card rounded-xl p-4 shadow-md border border-border/50"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users size={20} className="text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{bookings.length}</p>
              <p className="text-xs text-muted-foreground">Active Bookings</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-card rounded-xl p-6 shadow-md border border-border/50"
        >
          <h3 className="text-lg font-semibold mb-4">Weekly Revenue</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => `₹${value / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Bookings Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
          className="bg-card rounded-xl p-6 shadow-md border border-border/50"
        >
          <h3 className="text-lg font-semibold mb-4">Daily Bookings</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="bookings" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Recent Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-card rounded-xl p-6 shadow-md border border-border/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recent Bookings</h3>
            <a href="/bookings" className="text-sm text-primary hover:underline">View All</a>
          </div>
          <div className="space-y-3">
            {bookings.slice(0, 3).map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                    {booking.room.roomNumber}
                  </div>
                  <div>
                    <p className="font-medium">{booking.guest.firstName} {booking.guest.lastName}</p>
                    <p className="text-xs text-muted-foreground">{booking.bookingPin}</p>
                  </div>
                </div>
                <BookingStatusBadge status={booking.status} size="sm" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Room Status Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75 }}
          className="bg-card rounded-xl p-6 shadow-md border border-border/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Room Overview</h3>
            <a href="/rooms" className="text-sm text-primary hover:underline">View All</a>
          </div>
          <div className="space-y-3">
            {rooms.slice(0, 5).map((room) => (
              <div key={room.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                    {room.roomNumber}
                  </div>
                  <div>
                    <p className="font-medium">{room.roomType.name}</p>
                    <p className="text-xs text-muted-foreground">Floor {room.floor}</p>
                  </div>
                </div>
                <RoomStatusBadge status={room.status} size="sm" />
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Housekeeping Tasks */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-card rounded-xl p-6 shadow-md border border-border/50"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Housekeeping Tasks</h3>
          <a href="/housekeeping" className="text-sm text-primary hover:underline">View All</a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {housekeepingTasks.map((task) => (
            <div key={task.id} className="p-4 rounded-lg border border-border bg-muted/20">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">Room {task.room.roomNumber}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  task.priority === 'high' 
                    ? 'bg-status-dirty/15 text-status-dirty' 
                    : task.priority === 'medium'
                    ? 'bg-status-reserved/15 text-status-reserved'
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {task.priority}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Assigned to: {task.assignedTo}</p>
              <p className="text-xs text-muted-foreground mt-1 capitalize">Status: {task.status.replace('_', ' ')}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
