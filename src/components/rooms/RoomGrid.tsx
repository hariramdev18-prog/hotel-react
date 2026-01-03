import { motion } from 'framer-motion';
import { rooms, roomStatusDistribution } from '@/lib/mock-data';
import { RoomCard } from './RoomCard';
import { RoomStatus } from '@/types/hotel';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const statusFilters: { label: string; value: RoomStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Available', value: 'available' },
  { label: 'Occupied', value: 'occupied' },
  { label: 'Reserved', value: 'reserved' },
  { label: 'Dirty', value: 'dirty' },
  { label: 'Cleaning', value: 'cleaning' },
  { label: 'Maintenance', value: 'maintenance' },
];

export function RoomGrid() {
  const [filter, setFilter] = useState<RoomStatus | 'all'>('all');

  const filteredRooms = filter === 'all' 
    ? rooms 
    : rooms.filter(room => room.status === filter);

  return (
    <div className="space-y-6">
      {/* Status Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {roomStatusDistribution.map((item, index) => (
          <motion.div
            key={item.status}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-card rounded-lg p-3 text-center border border-border/50"
          >
            <div
              className="w-3 h-3 rounded-full mx-auto mb-2"
              style={{ backgroundColor: item.color }}
            />
            <p className="text-2xl font-bold">{item.count}</p>
            <p className="text-xs text-muted-foreground">{item.status}</p>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {statusFilters.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all',
              filter === value
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Room Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredRooms.map((room, index) => (
          <RoomCard key={room.id} room={room} delay={index * 0.05} />
        ))}
      </div>
    </div>
  );
}
