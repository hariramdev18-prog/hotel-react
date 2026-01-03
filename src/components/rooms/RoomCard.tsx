import { motion } from 'framer-motion';
import { Room } from '@/types/hotel';
import { RoomStatusBadge } from './RoomStatusBadge';
import { BedDouble, Users, Wifi, Tv } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RoomCardProps {
  room: Room;
  onClick?: () => void;
  delay?: number;
}

export function RoomCard({ room, onClick, delay = 0 }: RoomCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, delay }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className={cn(
        'bg-card rounded-xl p-4 shadow-md cursor-pointer border border-border/50',
        'hover:shadow-lg hover:border-primary/20 transition-all duration-200'
      )}
    >
      {/* Room Number & Status */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BedDouble size={20} className="text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Room {room.roomNumber}</h3>
            <p className="text-xs text-muted-foreground">Floor {room.floor}</p>
          </div>
        </div>
        <RoomStatusBadge status={room.status} />
      </div>

      {/* Room Type */}
      <div className="mb-3">
        <p className="text-sm font-medium text-foreground">{room.roomType.name}</p>
        <p className="text-xs text-muted-foreground">{room.roomType.description}</p>
      </div>

      {/* Quick Info */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Users size={14} />
          {room.roomType.maxOccupancy}
        </span>
        <span className="flex items-center gap-1">
          <Wifi size={14} />
        </span>
        <span className="flex items-center gap-1">
          <Tv size={14} />
        </span>
      </div>

      {/* Price */}
      <div className="mt-3 pt-3 border-t border-border">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Base Price</span>
          <span className="text-lg font-bold text-primary">
            ₹{room.roomType.basePrice.toLocaleString()}
            <span className="text-xs font-normal text-muted-foreground">/night</span>
          </span>
        </div>
      </div>
    </motion.div>
  );
}
