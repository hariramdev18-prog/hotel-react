import { cn } from "@/lib/utils";
import {
  CheckCircle,
  Clock,
  UserCheck,
  AlertTriangle,
  Sparkles,
  Wrench,
} from "lucide-react";

interface RoomStatusBadgeProps {
  status: string; // ✅ Changed from RoomStatus to string
  size?: "sm" | "md" | "lg";
}

const sizeStyles: Record<string, string> = {
  // ✅ ADD MISSING sizeStyles
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
  lg: "px-3 py-1.5 text-base",
};

const statusConfig: Record<
  string,
  {
    label: string;
    icon: React.ReactNode;
    className: string;
  }
> = {
  available: {
    label: "Available",
    icon: <CheckCircle size={14} />,
    className: "bg-green-100 text-green-800 border-green-200",
  },
  reserved: {
    label: "Reserved",
    icon: <Clock size={14} />,
    className: "bg-orange-100 text-orange-800 border-orange-200",
  },
  checked_in: {
    // ✅ FIXED: No ** markdown
    label: "Checked In",
    icon: <UserCheck size={14} />,
    className: "bg-red-100 text-red-800 border-red-200",
  },
  dirty: {
    label: "Dirty",
    icon: <AlertTriangle size={14} />,
    className: "bg-red-500/10 text-red-600 border-red-200",
  },
  cleaning: {
    label: "Cleaning",
    icon: <Sparkles size={14} />,
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  maintenance: {
    label: "Maintenance",
    icon: <Wrench size={14} />,
    className: "bg-gray-100 text-gray-800 border-gray-200",
  },
};

export function RoomStatusBadge({ status, size = "md" }: RoomStatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()),
    icon: <AlertTriangle size={14} />,
    className: "bg-gray-100 text-gray-800 border-gray-200",
  };

  const sizeClass = sizeStyles[size] || sizeStyles.md;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium border",
        config.className,
        sizeClass // ✅ Use sizeClass variable
      )}
    >
      {config.icon}
      {config.label}
    </span>
  );
}
