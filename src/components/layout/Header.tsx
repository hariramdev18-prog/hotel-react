import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Search, UserCircle, ChevronDown, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface HeaderProps {
  sidebarWidth: number;
}

export function Header({ sidebarWidth }: HeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState<boolean>(false);

  const handleSignOut = async (): Promise<void> => {
    if (signingOut) return;
    try {
      setSigningOut(true);
      await logout();
      toast.success("Logged out successfully");
      navigate("/login", { replace: true });
    } catch (err) {
      console.error(err);
      toast.error("Logout failed. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  const handleProfileClick = () => {
    navigate("/profile");
  };

  const userEmail: string = user?.email ?? "User";
  const userName: string = user?.name ?? userEmail.split("@")[0];

  return (
    <>
      {/* Logout Overlay */}
      {signingOut && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-to-br from-muted/70 to-background/90 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-background/90 border rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground tracking-wide">
              Logging out...
            </p>
          </div>
        </div>
      )}

      <header
        className="fixed top-0 right-0 h-16 bg-card/80 backdrop-blur-md border-b border-border z-40 flex items-center justify-between px-6 transition-all duration-200"
        style={{ left: sidebarWidth }}
      >
        {/* Search */}
        <div className="relative w-96">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />
          <Input
            placeholder="Search bookings, rooms, guests..."
            className="pl-10 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary"
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          <Button variant="default" size="sm" className="gap-2">
            + New Booking
          </Button>

          <Button variant="ghost" size="icon" className="relative">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full animate-pulse-soft" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="gap-2 px-2"
                disabled={signingOut}
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <UserCircle size={20} className="text-primary" />
                </div>
                <div className="text-left hidden sm:block max-w-40">
                  <p className="text-sm font-medium truncate">{userName}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {userEmail}
                  </p>
                </div>
                <ChevronDown size={16} className="text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleProfileClick}
                className="cursor-pointer flex items-center gap-2"
              >
                Profile Settings
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer" disabled>
                Activity Log (Coming Soon)
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleSignOut}
                disabled={signingOut}
                className="text-destructive flex items-center"
              >
                <LogOut size={16} className="mr-2" />
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </>
  );
}
