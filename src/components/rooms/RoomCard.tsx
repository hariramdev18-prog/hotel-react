import { motion } from "framer-motion";
import { BedDouble, Users, Wifi, Tv, Edit, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { RoomStatusBadge } from "./RoomStatusBadge";
import { useAuth } from "@/contexts/AuthContext";

interface RoomCardProps {
  room: any;
  onClick?: () => void;
  onEdit?: (room: any) => void;
  onDelete?: (roomId: number) => void;
  delay?: number;
  canEdit?: boolean;
  canDelete?: boolean;
}

export function RoomCard({
  room,
  onClick,
  onEdit,
  onDelete,
  delay = 0,
  canEdit = true,
  canDelete = true,
}: RoomCardProps) {
  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(room);
  };

  // const { hasPermission, roles } = useAuth();
  // const canEdit = hasPermission("rooms.edit");
  // const canDelete = hasPermission("rooms.delete");
  // In RoomCard component - only change the handleDelete function:
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault(); // ✅ Prevents default button behavior + propagation
    if (confirm(`Are you sure you want to delete Room ${room.room_number}?`)) {
      onDelete?.(room.id);
    }
  };

  // Edit button also needs it:
  // const handleEdit = (e: React.MouseEvent) => {
  //   e.stopPropagation();
  //   e.preventDefault(); // ✅ ADD THIS TOO
  //   onEdit?.(room);
  // };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, delay }}
      whileHover={{ y: -4 }}
      className={cn(
        "bg-card rounded-xl p-4 shadow-md cursor-pointer border border-border/50",
        "hover:shadow-lg hover:border-primary/20 transition-all duration-200",
      )}
    >
      {/* Room Number & Status */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BedDouble size={20} className="text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Room {room.room_number}</h3>
            <p className="text-xs text-muted-foreground">Floor {room.floor}</p>
          </div>
        </div>
        <RoomStatusBadge status={room.status as any} />
      </div>

      {/* Room Type */}
      <div className="mb-3">
        <p className="text-sm font-medium text-foreground">
          {room.room_type?.name}
        </p>
        <p className="text-xs text-muted-foreground">
          {room.room_type?.description}
        </p>
      </div>

      {/* Quick Info */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Users size={14} />
          {room.room_type?.capacity}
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
            ₹{Number(room.room_type?.price_per_night)?.toLocaleString() || "0"}
            <span className="text-xs font-normal text-muted-foreground">
              /night
            </span>
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      {/* Action Buttons */}
      {(canEdit || canDelete) && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-border">
          {canEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={onClick} // ✅ use handleEdit here
              className="flex-1 h-8"
            >
              <Edit className="h-3 w-3 mr-1" />
              Edit
            </Button>
          )}
          {canDelete && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              className="flex-1 h-8"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Delete
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
}
