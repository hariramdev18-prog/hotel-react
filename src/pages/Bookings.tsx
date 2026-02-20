"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { BookingTable } from "@/components/bookings/BookingTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Download,
  Search,
  Filter,
  Calendar,
  UserPlus,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { bookingAPI, roomAPI } from "../services/api";
import { toast } from "sonner";
import BookingDialog from "@/components/bookings/BookingDialog";

interface GuestForm {
  first_name: string;
  last_name: string;
  phone: string;
  email?: string;
  id_proof_type: string;
  id_proof_number: string;
}

interface BookingForm {
  check_in_date: string;
  check_out_date: string;
  room_type_id: number;
  room_ids: number[];
  number_of_guests: number;
  payment_method: string;
  paid_amount: number;
}

interface BookingStats {
  total_bookings: number;
  pending_bookings: number;
  confirmed_bookings: number;
  checked_in: number;
  checked_out: number;
  cancelled: number;
  total_revenue: number;
}

export default function Bookings() {
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<BookingStats>({
    total_bookings: 0,
    pending_bookings: 0,
    confirmed_bookings: 0,
    checked_in: 0,
    checked_out: 0,
    cancelled: 0,
    total_revenue: 0,
  });
  const [availableRooms, setAvailableRooms] = useState<any[]>([]);
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [guestForm, setGuestForm] = useState<GuestForm>({
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    id_proof_type: "",
    id_proof_number: "",
  });
  const [bookingForm, setBookingForm] = useState<BookingForm>({
    check_in_date: new Date().toISOString().split("T")[0],
    check_out_date: "",
    room_type_id: 0,
    room_ids: [],
    number_of_guests: 1,
    payment_method: "cash",
    paid_amount: 0,
  });
  const [selectedTab, setSelectedTab] = useState("guest");

  useEffect(() => {
    loadStats();
    loadRoomTypes();
    loadAvailableRooms();
  }, []);

  // Single unified auto-refresh for both stats and table
  useEffect(() => {
    if (autoRefresh) {
      refreshIntervalRef.current = setInterval(() => {
        triggerRefresh(true); // Silent refresh for auto-refresh
      }, 5000); // 5 seconds

      return () => {
        if (refreshIntervalRef.current) {
          clearInterval(refreshIntervalRef.current);
        }
      };
    } else {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    }
  }, [autoRefresh]);

  // Trigger refresh for both components
  const triggerRefresh = (silent = false) => {
    console.log("🔄 Triggering manual refresh...");
    setRefreshTrigger((prev) => prev + 1);
    loadStats(silent); // Load stats (show loading if not silent)
    setLastUpdate(new Date());
  };

  const loadStats = async (silent = false) => {
    try {
      const response = await bookingAPI.stats();
      console.log("Stats API Response:", response.data);

      // Handle both response.data and response.data.data patterns
      const statsData = response.data.data || response.data;

      console.log("Processed Stats:", statsData);

      // Map the stats with proper fallbacks
      setStats({
        total_bookings: statsData.total_bookings || statsData.total || 0,
        pending_bookings: statsData.pending_bookings || statsData.pending || 0,
        confirmed_bookings:
          statsData.confirmed_bookings || statsData.confirmed || 0,
        checked_in: statsData.checked_in || 0,
        checked_out: statsData.checked_out || 0,
        cancelled: statsData.cancelled || 0,
        total_revenue: statsData.total_revenue || statsData.today_revenue || 0,
      });
    } catch (error) {
      console.error("Failed to load stats:", error);
      if (!silent) {
        toast.error("Failed to load stats");
      }
    }
  };

  const loadRoomTypes = async () => {
    try {
      const response = await roomAPI.getRoomTypes();
      const roomTypesData = response.data.data ?? response.data;
      setRoomTypes(roomTypesData);
      console.log("Room Types:", roomTypesData);
    } catch (error) {
      console.error("Failed to load room types:", error);
      toast.error("Failed to load room types");
    }
  };

  const loadAvailableRooms = async () => {
    if (
      !bookingForm.room_type_id ||
      !bookingForm.check_in_date ||
      !bookingForm.check_out_date
    )
      return;

    try {
      const response = await bookingAPI.availableRooms(bookingForm);
      console.log("loadAvailableRooms", response.data);
      setAvailableRooms(response.data);
    } catch (error) {
      console.error("Failed to load available rooms:", error);
      toast.error("Failed to load available rooms");
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        guest: guestForm,
        ...bookingForm,
        number_of_guests: parseInt(bookingForm.number_of_guests.toString()),
        paid_amount: parseFloat(bookingForm.paid_amount.toString()),
      };

      await bookingAPI.create(payload);
      toast.success("Booking created successfully!");
      setIsNewBookingOpen(false);
      // Reset forms
      setGuestForm({
        first_name: "",
        last_name: "",
        phone: "",
        email: "",
        id_proof_type: "",
        id_proof_number: "",
      });
      setBookingForm({
        check_in_date: new Date().toISOString().split("T")[0],
        check_out_date: "",
        room_type_id: 0,
        room_ids: [],
        number_of_guests: 1,
        payment_method: "cash",
        paid_amount: 0,
      });
      // Immediate refresh after creating booking
      triggerRefresh();
    } catch (error: any) {
      console.error("Booking creation error:", error);
      toast.error(error.response?.data?.message || "Failed to create booking");
    } finally {
      setLoading(false);
    }
  };

  const handleRoomToggle = (roomId: number) => {
    const roomIds = bookingForm.room_ids.includes(roomId)
      ? bookingForm.room_ids.filter((id) => id !== roomId)
      : [...bookingForm.room_ids, roomId];
    setBookingForm({ ...bookingForm, room_ids: roomIds });
  };

  const calculateTotal = () => {
    if (!bookingForm.room_type_id || bookingForm.room_ids.length === 0)
      return 0;
    const roomType = roomTypes.find((rt) => rt.id === bookingForm.room_type_id);
    if (!roomType) return 0;

    const nights = bookingForm.check_out_date
      ? new Date(bookingForm.check_out_date).getTime() -
        new Date(bookingForm.check_in_date).getTime()
      : 0;

    return (
      (roomType.base_price || roomType.price) *
      bookingForm.room_ids.length *
      (nights / (1000 * 60 * 60 * 24))
    );
  };

  const toggleAutoRefresh = () => {
    setAutoRefresh(!autoRefresh);
    toast.success(
      autoRefresh ? "Auto-refresh disabled" : "Auto-refresh enabled",
    );
  };

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Booking Management
          </h1>
          <p className="text-muted-foreground">
            Manage reservations, check-ins and check-outs
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm text-muted-foreground hidden sm:block">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleAutoRefresh}
            className={`gap-2 ${
              autoRefresh ? "bg-green-50 border-green-200" : ""
            }`}
          >
            <RefreshCw
              className={`h-4 w-4 ${autoRefresh ? "animate-spin" : ""}`}
            />
            Auto {autoRefresh ? "ON" : "OFF"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => triggerRefresh(false)}
            className="gap-2"
          >
            <RefreshCw size={16} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Download size={16} />
            Export
          </Button>
          <BookingDialog
            open={isNewBookingOpen}
            onOpenChange={setIsNewBookingOpen}
            roomTypes={roomTypes || []}
            onSuccess={triggerRefresh}
            trigger={
              <Button className="gap-2">
                <Plus size={16} />
                New Booking
              </Button>
            }
          />
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />
          <Input
            placeholder="Search by booking ID, guest name, or phone..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Calendar size={16} />
            Date Range
          </Button>
          <Button variant="outline" className="gap-2">
            <Filter size={16} />
            Filters
          </Button>
        </div>
      </motion.div>

      {/* Booking Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <div className="bg-card rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-all">
          <p className="text-sm text-muted-foreground">All Bookings</p>
          <p className="text-3xl font-bold text-foreground">
            {stats.total_bookings}
          </p>
        </div>
        <div className="bg-card rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-all">
          <p className="text-sm text-muted-foreground">Checked In</p>
          <p className="text-3xl font-bold text-green-600">
            {stats.checked_in}
          </p>
        </div>
        <div className="bg-card rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-all">
          <p className="text-sm text-muted-foreground">Pending Check-in</p>
          <p className="text-3xl font-bold text-orange-600">
            {stats.confirmed_bookings}
          </p>
        </div>
        <div className="bg-card rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-all">
          <p className="text-sm text-muted-foreground">Total Revenue</p>
          <p className="text-3xl font-bold text-blue-600">
            ₹{stats.total_revenue.toLocaleString()}
          </p>
        </div>
      </motion.div>

      {/* Booking Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <BookingTable
          refreshTrigger={refreshTrigger}
          onActionComplete={triggerRefresh}
        />
      </motion.div>
    </div>
  );
}
