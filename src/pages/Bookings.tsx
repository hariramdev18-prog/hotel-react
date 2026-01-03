import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookingTable } from '@/components/bookings/BookingTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Download, 
  Search, 
  Filter,
  Calendar,
  UserPlus
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { rooms, roomTypes } from '@/lib/mock-data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Bookings() {
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const availableRooms = rooms.filter(r => r.status === 'available');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold">Booking Management</h1>
          <p className="text-muted-foreground">Manage reservations, check-ins and check-outs</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Download size={16} />
            Export
          </Button>
          <Dialog open={isNewBookingOpen} onOpenChange={setIsNewBookingOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus size={16} />
                Walk-in Booking
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <UserPlus size={20} />
                  New Walk-in Booking
                </DialogTitle>
                <DialogDescription>
                  Create a new booking for a walk-in customer. Fill in the guest details and select a room.
                </DialogDescription>
              </DialogHeader>
              
              <Tabs defaultValue="guest" className="mt-4">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="guest">Guest Details</TabsTrigger>
                  <TabsTrigger value="room">Room Selection</TabsTrigger>
                  <TabsTrigger value="payment">Payment</TabsTrigger>
                </TabsList>
                
                <TabsContent value="guest" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>First Name</Label>
                      <Input placeholder="Enter first name" />
                    </div>
                    <div className="space-y-2">
                      <Label>Last Name</Label>
                      <Input placeholder="Enter last name" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Phone Number</Label>
                      <Input placeholder="+91 98765 43210" />
                    </div>
                    <div className="space-y-2">
                      <Label>Email (Optional)</Label>
                      <Input type="email" placeholder="guest@email.com" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>ID Type</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select ID type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="aadhaar">Aadhaar Card</SelectItem>
                          <SelectItem value="passport">Passport</SelectItem>
                          <SelectItem value="driving">Driving License</SelectItem>
                          <SelectItem value="voter">Voter ID</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>ID Number</Label>
                      <Input placeholder="Enter ID number" />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="room" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Check-in Date</Label>
                      <Input type="date" />
                    </div>
                    <div className="space-y-2">
                      <Label>Check-out Date</Label>
                      <Input type="date" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Room Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select room type" />
                      </SelectTrigger>
                      <SelectContent>
                        {roomTypes.map(type => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.name} - ₹{type.basePrice}/night
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Available Rooms</Label>
                    <div className="grid grid-cols-4 gap-2">
                      {availableRooms.map(room => (
                        <button
                          key={room.id}
                          className="p-3 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-colors text-center"
                        >
                          <p className="font-semibold">{room.roomNumber}</p>
                          <p className="text-xs text-muted-foreground">{room.roomType.name}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="payment" className="space-y-4 mt-4">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex justify-between mb-2">
                      <span className="text-muted-foreground">Room Charges (3 nights)</span>
                      <span className="font-semibold">₹7,500</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-muted-foreground">GST (18%)</span>
                      <span className="font-semibold">₹1,350</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-border">
                      <span className="font-semibold">Total Amount</span>
                      <span className="font-bold text-lg">₹8,850</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Payment Method</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="upi">UPI</SelectItem>
                          <SelectItem value="card">Card</SelectItem>
                          <SelectItem value="online">Online Transfer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Amount Received</Label>
                      <Input type="number" placeholder="0" />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => setIsNewBookingOpen(false)}>Cancel</Button>
                    <Button>Create Booking</Button>
                  </div>
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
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
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input placeholder="Search by booking ID, guest name, or phone..." className="pl-10" />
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
        className="grid grid-cols-2 sm:grid-cols-4 gap-4"
      >
        <div className="bg-card rounded-lg p-4 border border-border/50">
          <p className="text-sm text-muted-foreground">All Bookings</p>
          <p className="text-2xl font-bold">24</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border/50">
          <p className="text-sm text-muted-foreground">Checked In</p>
          <p className="text-2xl font-bold text-status-occupied">8</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border/50">
          <p className="text-sm text-muted-foreground">Pending Check-in</p>
          <p className="text-2xl font-bold text-status-reserved">5</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border/50">
          <p className="text-sm text-muted-foreground">Today's Revenue</p>
          <p className="text-2xl font-bold text-status-available">₹45,500</p>
        </div>
      </motion.div>

      {/* Booking Table */}
      <BookingTable />
    </div>
  );
}
