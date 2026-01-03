import { motion } from 'framer-motion';
import { bookings } from '@/lib/mock-data';
import { BookingStatusBadge } from './BookingStatusBadge';
import { Button } from '@/components/ui/button';
import { 
  MoreVertical, 
  Eye, 
  CreditCard, 
  LogIn, 
  LogOut,
  Phone,
  Mail
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function BookingTable() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl shadow-md border border-border/50 overflow-hidden"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Booking ID</TableHead>
            <TableHead className="font-semibold">Guest</TableHead>
            <TableHead className="font-semibold">Room</TableHead>
            <TableHead className="font-semibold">Check In</TableHead>
            <TableHead className="font-semibold">Check Out</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
            <TableHead className="font-semibold">Payment</TableHead>
            <TableHead className="font-semibold text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((booking, index) => (
            <motion.tr
              key={booking.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group hover:bg-muted/30 transition-colors"
            >
              <TableCell>
                <div>
                  <p className="font-mono font-semibold text-primary">{booking.bookingPin}</p>
                  <p className="text-xs text-muted-foreground capitalize">{booking.source.replace('_', ' ')}</p>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">{booking.guest.firstName} {booking.guest.lastName}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Phone size={12} />
                    {booking.guest.phone}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                    {booking.room.roomNumber}
                  </div>
                  <span className="text-sm text-muted-foreground">{booking.room.roomType.name}</span>
                </div>
              </TableCell>
              <TableCell>
                <p className="text-sm">{new Date(booking.checkInDate).toLocaleDateString()}</p>
              </TableCell>
              <TableCell>
                <p className="text-sm">{new Date(booking.checkOutDate).toLocaleDateString()}</p>
              </TableCell>
              <TableCell>
                <BookingStatusBadge status={booking.status} />
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-semibold text-status-available">₹{booking.paidAmount.toLocaleString()}</p>
                  {booking.pendingAmount > 0 && (
                    <p className="text-xs text-status-dirty">Pending: ₹{booking.pendingAmount.toLocaleString()}</p>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreVertical size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="gap-2">
                      <Eye size={14} /> View Details
                    </DropdownMenuItem>
                    {booking.status === 'confirmed' && (
                      <DropdownMenuItem className="gap-2">
                        <LogIn size={14} /> Check In
                      </DropdownMenuItem>
                    )}
                    {booking.status === 'checked_in' && (
                      <DropdownMenuItem className="gap-2">
                        <LogOut size={14} /> Check Out
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem className="gap-2">
                      <CreditCard size={14} /> Record Payment
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </motion.tr>
          ))}
        </TableBody>
      </Table>
    </motion.div>
  );
}
