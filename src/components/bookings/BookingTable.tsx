"use client";
import { useState, useEffect } from "react";
import { bookingAPI } from "../../services/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, User, CalendarDays, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Booking {
  id: number;
  booking_number: string;
  guest: { first_name: string; last_name: string; phone: string };
  check_in_date: string;
  check_out_date: string;
  status: string;
  total_amount: number;
  paid_amount: number;
  pending_amount: number;
  room?: {
    room_number: string;
    room_type?: {
      name: string;
    };
  };
  rooms?: Array<{
    room_number: string;
    room_type?: {
      name: string;
    };
  }>;
}

interface BookingTableProps {
  refreshTrigger?: number;
  onActionComplete?: () => void;
}

export function BookingTable({
  refreshTrigger,
  onActionComplete,
}: BookingTableProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBookings();
  }, [page]);

  useEffect(() => {
    if (refreshTrigger && refreshTrigger > 0) {
      loadBookings(true);
    }
  }, [refreshTrigger]);

  const loadBookings = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      }
      setError(null);

      const response = await bookingAPI.getAll({ page });

      let bookingsList: Booking[] = [];

      if (response.data) {
        if (Array.isArray(response.data)) {
          bookingsList = response.data;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          bookingsList = response.data.data;
        } else if (
          response.data.bookings &&
          Array.isArray(response.data.bookings)
        ) {
          bookingsList = response.data.bookings;
        }
      }

      setBookings(bookingsList);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Failed to load bookings";
      setError(errorMessage);
      if (!silent) {
        toast.error(errorMessage);
      }
      setBookings([]);
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const handleCheckIn = async (bookingId: number) => {
    try {
      await bookingAPI.checkIn(bookingId);
      toast.success("Guest checked in successfully");
      if (onActionComplete) {
        onActionComplete();
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Failed to check in guest";
      toast.error(errorMessage);
    }
  };

  const handleCheckOut = async (bookingId: number) => {
    try {
      await bookingAPI.checkOut(bookingId);
      toast.success("Guest checked out successfully");
      if (onActionComplete) {
        onActionComplete();
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Failed to check out guest";
      toast.error(errorMessage);
    }
  };

  const handleCancel = async (bookingId: number) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    try {
      await bookingAPI.cancel(bookingId, "Cancelled by user");
      toast.success("Booking cancelled successfully");
      if (onActionComplete) {
        onActionComplete();
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Failed to cancel booking";
      toast.error(errorMessage);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-blue-100 text-blue-800",
      checked_in: "bg-green-100 text-green-800",
      checked_out: "bg-gray-100 text-gray-800",
      completed: "bg-purple-100 text-purple-800",
      cancelled: "bg-red-100 text-red-800",
      no_show: "bg-orange-100 text-orange-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  // Helper function to get room display
  const getRoomDisplay = (booking: Booking) => {
    // Check if booking has rooms array (multiple rooms)
    if (
      booking.rooms &&
      Array.isArray(booking.rooms) &&
      booking.rooms.length > 0
    ) {
      return booking.rooms.map((room, idx) => (
        <Badge key={idx} variant="outline" className="text-xs">
          {room.room_number}
        </Badge>
      ));
    }

    // Check if booking has single room object
    if (booking.room && booking.room.room_number) {
      return (
        <Badge variant="outline" className="text-xs">
          {booking.room.room_number}
        </Badge>
      );
    }

    // Fallback
    return (
      <span className="text-sm text-muted-foreground">No room assigned</span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading bookings...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-500 bg-red-50">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          {error}
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadBookings()}
            className="ml-4"
          >
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-12 text-center">
        <CalendarDays className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Bookings Found</h3>
        <p className="text-muted-foreground">
          There are no bookings to display. Create your first booking to get
          started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Recent Bookings</h2>
        <Badge variant="outline" className="text-sm">
          {bookings.length} {bookings.length === 1 ? "Booking" : "Bookings"}
        </Badge>
      </div>
      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Booking ID</TableHead>
              <TableHead>Guest</TableHead>
              <TableHead>Room(s)</TableHead>
              <TableHead>Check-in</TableHead>
              <TableHead>Check-out</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((booking) => (
              <TableRow key={booking.id} className="hover:bg-muted/50">
                <TableCell className="font-medium">
                  #{booking.booking_number}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">
                        {`${booking.guest.first_name} ${booking.guest.last_name}`}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {booking.guest.phone}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {getRoomDisplay(booking)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {new Date(booking.check_in_date).toLocaleDateString()}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {new Date(booking.check_out_date).toLocaleDateString()}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">
                      ₹{Number(booking.total_amount).toLocaleString()}
                    </p>
                    <p className="text-sm text-green-600">
                      Paid: ₹{Number(booking.paid_amount).toLocaleString()}
                    </p>
                    {booking.pending_amount > 0 && (
                      <p className="text-sm text-orange-600">
                        Pending: ₹
                        {Number(booking.pending_amount).toLocaleString()}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    className={`${getStatusBadge(booking.status)} text-xs`}
                  >
                    {booking.status.replace("_", " ").toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    {booking.status === "confirmed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCheckIn(booking.id)}
                      >
                        Check-in
                      </Button>
                    )}
                    {booking.status === "checked_in" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCheckOut(booking.id)}
                      >
                        Check-out
                      </Button>
                    )}
                    {(booking.status === "confirmed" ||
                      booking.status === "pending" ||
                      booking.status === "checked_in") && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleCancel(booking.id)}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
