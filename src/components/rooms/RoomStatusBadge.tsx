import { RoomStatus } from '@/types/hotel';
import { cn } from '@/lib/utils';
import { 
  CheckCircle, 
  Clock, 
  UserCheck, 
  AlertTriangle, 
  Sparkles, 
  Wrench 
} from 'lucide-react';

interface RoomStatusBadgeProps {
  status: RoomStatus;
  size?: 'sm' | 'md' | 'lg';
}

const statusConfig: Record<RoomStatus, {
  label: string;
  icon: React.ReactNode;
  className: string;
}> = {
  available: {
    label: 'Available',
    icon: <CheckCircle size={14} />,
    className: 'bg-status-available/15 text-status-available border-status-available/30',
  },
  reserved: {
    label: 'Reserved',
    icon: <Clock size={14} />,
    className: 'bg-status-reserved/15 text-status-reserved border-status-reserved/30',
  },
  occupied: {
    label: 'Occupied',
    icon: <UserCheck size={14} />,
    className: 'bg-status-occupied/15 text-status-occupied border-status-occupied/30',
  },
  dirty: {
    label: 'Dirty',
    icon: <AlertTriangle size={14} />,
    className: 'bg-status-dirty/15 text-status-dirty border-status-dirty/30',
  },
  cleaning: {
    label: 'Cleaning',
    icon: <Sparkles size={14} />,
    className: 'bg-status-cleaning/15 text-status-cleaning border-status-cleaning/30',
  },
  maintenance: {
    label: 'Maintenance',
    icon: <Wrench size={14} />,
    className: 'bg-status-maintenance/15 text-status-maintenance border-status-maintenance/30',
  },
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

export function RoomStatusBadge({ status, size = 'md' }: RoomStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium border',
        config.className,
        sizeStyles[size]
      )}
    >
      {config.icon}
      {config.label}
    </span>
  );
}
