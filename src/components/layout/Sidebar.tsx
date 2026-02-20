import { NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck,
  Users,
  CreditCard,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Hotel,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href: string;
  badge?: number;
  requiredPermission?: string;
  requiredRole?: string;
}

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    icon: <LayoutDashboard size={20} />,
    href: "/",
    requiredPermission: "dashboard.view",
  },
  {
    label: "Rooms",
    icon: <BedDouble size={20} />,
    href: "/rooms",
    requiredPermission: "rooms.view",
  },
  {
    label: "Bookings",
    icon: <CalendarCheck size={20} />,
    href: "/bookings",
    badge: 3,
    requiredPermission: "bookings.view",
  },
  {
    label: "Guests",
    icon: <Users size={20} />,
    href: "/guests",
    requiredPermission: "guests.view",
  },
  {
    label: "Payments",
    icon: <CreditCard size={20} />,
    href: "/payments",
    requiredPermission: "payments.view",
  },
  {
    label: "Housekeeping",
    icon: <Sparkles size={20} />,
    href: "/housekeeping",
    badge: 2,
    requiredPermission: "housekeeping.view",
  },
  {
    label: "Reports",
    icon: <BarChart3 size={20} />,
    href: "/reports",
    requiredPermission: "reports.view",
  },
  {
    label: "Settings",
    icon: <Settings size={20} />,
    href: "/settings",
    requiredPermission: "settings.view",
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const location = useLocation();
  const { user, hasPermission, hasRole, loading } = useAuth();

  // 🔥 Debug - Check why roles aren't showing
  console.log("📊 SIDEBAR DEBUG:", {
    user: user?.name,
    loading,
    isAdmin: hasRole("admin"),
    canViewRooms: hasPermission("rooms.view"),
    filteredCount: navItems.filter(
      (item) => !item.requiredRole || hasRole(item.requiredRole),
    ).length,
  });

  // Filter nav items based on permissions/roles
  const filteredNavItems: NavItem[] = navItems.filter((item): boolean => {
    if (!user || loading) return false;

    // if (item.requiredPermission) {
    //   const hasPerm = hasPermission(item.requiredPermission);
    //   console.log(
    //     `🔍 ${item.label}: permission "${item.requiredPermission}" = ${hasPerm}`,
    //   );
    //   return hasPerm;
    // }

    if (item.requiredRole) {
      const hasRoleCheck = hasRole(item.requiredRole);
      console.log(
        `🔍 ${item.label}: role "${item.requiredRole}" = ${hasRoleCheck}`,
      );
      return hasRoleCheck;
    }

    return true;
  });

  if (loading) {
    return (
      <motion.aside
        className="fixed left-0 top-0 h-screen bg-sidebar flex items-center justify-center z-50 w-72"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sidebar-primary" />
      </motion.aside>
    );
  }

  if (!user) {
    return null;
  }

  // Display role (works with string array)
  const displayRole = user.role || "User";

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="fixed left-0 top-0 h-screen bg-sidebar flex flex-col z-50"
    >
      {/* Logo & User Info */}
      <div className="h-16 flex items-center px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <Hotel size={22} className="text-sidebar-primary-foreground" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="min-w-0"
              >
                <h1 className="text-lg font-semibold text-sidebar-foreground truncate">
                  HotelSync
                </h1>
                <p className="text-xs text-sidebar-foreground/60 truncate capitalize">
                  {displayRole}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 overflow-y-auto">
        <ul className="space-y-1">
          {filteredNavItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-glow"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex-shrink-0",
                      isActive && "scale-110 transition-transform",
                    )}
                  >
                    {item.icon}
                  </span>
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.15 }}
                        className="font-medium text-sm flex-1 min-w-0"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {item.badge && !collapsed && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={cn(
                        "px-2 py-0.5 text-xs font-semibold rounded-full",
                        isActive
                          ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground"
                          : "bg-sidebar-primary text-sidebar-primary-foreground",
                      )}
                    >
                      {item.badge}
                    </motion.span>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-sidebar-primary-foreground rounded-full"
                    />
                  )}
                </NavLink>
              </li>
            );
          })}
          {filteredNavItems.length === 0 && !collapsed && (
            <li className="px-3 py-2.5 text-sm text-sidebar-foreground/50">
              No accessible sections
            </li>
          )}
        </ul>
      </nav>

      {/* Collapse Button */}
      <div className="p-2 border-t border-sidebar-border">
        <button
          onClick={onToggleCollapse}
          className={`
              w-full flex items-center gap-2 px-3 py-2 rounded-lg 
              text-gray-600 hover:bg-gray-100 hover:text-gray-900 
              transition-colors
              ${collapsed ? "justify-center" : "justify-start"}
            `}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm"
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
