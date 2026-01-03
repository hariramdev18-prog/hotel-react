import { BookingStatus } from '@/types/hotel';
import { cn } from '@/lib/utils';
import { 
  CheckCircle, 
  LogIn, 
  LogOut, 
  XCircle, 
  AlertCircle 
} from 'lucide-react';

interface BookingStatusBadgeProps {
  status: BookingStatus;
  size?: 'sm' | 'md' | 'lg';
}

const statusConfig: Record<BookingStatus, {
  label: string;
  icon: React.ReactNode;
  className: string;
}> = {
  confirmed: {
    label: 'Confirmed',
    icon: <CheckCircle size={14} />,
    className: 'bg-status-available/15 text-status-available border-status-available/30',
  },
  checked_in: {
    label: 'Checked In',
    icon: <LogIn size={14} />,
    className: 'bg-status-occupied/15 text-status-occupied border-status-occupied/30',
  },
  checked_out: {
    label: 'Checked Out',
    icon: <LogOut size={14} />,
    className: 'bg-muted text-muted-foreground border-border',
  },
  cancelled: {
    label: 'Cancelled',
    icon: <XCircle size={14} />,
    className: 'bg-status-dirty/15 text-status-dirty border-status-dirty/30',
  },
  no_show: {
    label: 'No Show',
    icon: <AlertCircle size={14} />,
    className: 'bg-status-reserved/15 text-status-reserved border-status-reserved/30',
  },
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

export function BookingStatusBadge({ status, size = 'md' }: BookingStatusBadgeProps) {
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
