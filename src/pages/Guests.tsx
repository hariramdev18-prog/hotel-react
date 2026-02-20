"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { guestAPI } from "../services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  UserPlus,
  Phone,
  Mail,
  CreditCard,
  Calendar,
  MapPin,
  Users,
  Loader2,
  X,
  User,
  History,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Guest {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  id_proof_type: string;
  id_proof_number: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  created_at: string;
  bookings_count?: number;
  total_spent?: number;
  last_visit?: string;
}

interface GuestBooking {
  id: number;
  booking_number: string;
  check_in_date: string;
  check_out_date: string;
  status: string;
  total_amount: number;
  rooms: any[];
}

export default function Guests() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [guestBookings, setGuestBookings] = useState<GuestBooking[]>([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    loadGuests();
    loadStats();
  }, []);

  const loadGuests = async () => {
    try {
      setLoading(true);
      const response = await guestAPI.getAll();
      const guestData = response.data.data || response.data;
      setGuests(Array.isArray(guestData) ? guestData : []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load guests");
      setGuests([]);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await guestAPI.stats();
      setStats(response.data.data || response.data);
    } catch (error) {
      console.error("Failed to load stats");
    }
  };

  const loadGuestDetails = async (guest: Guest) => {
    setSelectedGuest(guest);
    setDetailsLoading(true);
    try {
      const response = await guestAPI.getBookings(guest.id);
      setGuestBookings(response.data.data || response.data || []);
    } catch (error) {
      toast.error("Failed to load guest bookings");
      setGuestBookings([]);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadGuests();
      return;
    }
    try {
      setLoading(true);
      const response = await guestAPI.search(searchQuery);
      const guestData = response.data.data || response.data;
      setGuests(Array.isArray(guestData) ? guestData : []);
    } catch (error) {
      toast.error("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const filteredGuests = guests.filter(
    (guest) =>
      guest.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guest.last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guest.phone.includes(searchQuery) ||
      guest.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      confirmed: "bg-yellow-100 text-yellow-800",
      checked_in: "bg-green-100 text-green-800",
      checked_out: "bg-gray-100 text-gray-800",
      completed: "bg-blue-100 text-blue-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Guest Management
          </h1>
          <p className="text-muted-foreground">
            View and manage guest profiles, history, and information
          </p>
        </div>
        <Button className="gap-2">
          <UserPlus size={16} />
          Add New Guest
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Guests</p>
                <p className="text-2xl font-bold">
                  {stats.total || guests.length}
                </p>
              </div>
              <Users className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">New This Month</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.new_this_month || 0}
                </p>
              </div>
              <UserPlus className="h-8 w-8 text-green-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Guests</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.active || 0}
                </p>
              </div>
              <User className="h-8 w-8 text-blue-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Repeat Guests</p>
                <p className="text-2xl font-bold text-orange-600">
                  {stats.repeat_guests || 0}
                </p>
              </div>
              <History className="h-8 w-8 text-orange-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />
          <Input
            placeholder="Search by name, phone, or email..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </motion.div>

      {/* Guest Cards Grid */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">
              Loading guests...
            </span>
          </div>
        ) : filteredGuests.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Guests Found</h3>
            <p className="text-muted-foreground">
              {searchQuery
                ? "No guests match your search"
                : "No guests registered yet"}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGuests.map((guest, index) => (
              <motion.div
                key={guest.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-primary/50"
                  onClick={() => loadGuestDetails(guest)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">
                            {guest.first_name} {guest.last_name}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground">
                            Guest ID: #{guest.id}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{guest.phone}</span>
                    </div>
                    {guest.email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="truncate">{guest.email}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {guest.id_proof_type}: {guest.id_proof_number}
                      </span>
                    </div>
                    {guest.bookings_count !== undefined && (
                      <div className="pt-2 border-t flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          {guest.bookings_count} bookings
                        </span>
                        {guest.total_spent && (
                          <span className="text-sm font-semibold text-green-600">
                            ₹{guest.total_spent.toLocaleString()}
                          </span>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Guest Details Dialog */}
      <Dialog
        open={!!selectedGuest}
        onOpenChange={() => setSelectedGuest(null)}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {selectedGuest?.first_name} {selectedGuest?.last_name}
                </h2>
                <p className="text-sm text-muted-foreground font-normal">
                  Guest ID: #{selectedGuest?.id}
                </p>
              </div>
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="info" className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="info">Guest Information</TabsTrigger>
              <TabsTrigger value="bookings">Booking History</TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="space-y-4 mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Phone:</span>
                    <span>{selectedGuest?.phone}</span>
                  </div>
                  {selectedGuest?.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Email:</span>
                      <span>{selectedGuest?.email}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">ID Verification</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">ID Type:</span>
                    <span>{selectedGuest?.id_proof_type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Info className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">ID Number:</span>
                    <span>{selectedGuest?.id_proof_number}</span>
                  </div>
                </CardContent>
              </Card>

              {(selectedGuest?.address || selectedGuest?.city) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Address</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {selectedGuest?.address && <p>{selectedGuest.address}</p>}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>
                        {[
                          selectedGuest?.city,
                          selectedGuest?.state,
                          selectedGuest?.country,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Guest Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      Total Bookings:
                    </span>
                    <span className="font-semibold">
                      {selectedGuest?.bookings_count || 0}
                    </span>
                  </div>
                  {selectedGuest?.total_spent && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Total Spent:
                      </span>
                      <span className="font-semibold text-green-600">
                        ₹{selectedGuest.total_spent.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {selectedGuest?.last_visit && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Last Visit:</span>
                      <span className="font-semibold">
                        {new Date(
                          selectedGuest.last_visit
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Member Since:</span>
                    <span className="font-semibold">
                      {new Date(
                        selectedGuest?.created_at || ""
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="bookings" className="mt-4">
              {detailsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">
                    Loading bookings...
                  </span>
                </div>
              ) : guestBookings.length === 0 ? (
                <Card className="p-8 text-center">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">No booking history</p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {guestBookings.map((booking) => (
                    <Card key={booking.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="font-semibold">
                              #{booking.booking_number}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(
                                booking.check_in_date
                              ).toLocaleDateString()}{" "}
                              -{" "}
                              {new Date(
                                booking.check_out_date
                              ).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge className={getStatusColor(booking.status)}>
                            {booking.status.replace("_", " ").toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">
                            {booking.rooms?.length || 0} room(s)
                          </span>
                          <span className="font-semibold text-green-600">
                            ₹{booking.total_amount.toLocaleString()}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
