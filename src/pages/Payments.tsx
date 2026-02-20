"use client";

import { useState, useEffect } from "react";
import { paymentAPI } from "../services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  DollarSign,
  Clock,
  Loader2,
  Receipt,
  RefreshCw,
  Check,
  Download,
  TrendingUp,
  AlertCircle,
  Calendar,
  CreditCard,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/* ================= TYPES ================= */

interface Payment {
  id: number;
  transaction_id: string;
  booking?: any;
  payment_method?: { name: string };
  amount: number;
  payment_type: string;
  status: string;
  payment_date: string;
}

interface Booking {
  booking_id: number;
  booking_number: string;
  guest_name: string | null;
  phone: string | null;
  room_numbers: string | null;
  paid_amount: number;
  pending_amount: number;
  total_amount: number;
  check_in_date?: string;
}

interface Stats {
  total_payments: number;
  collected_amount: number;
  pending_amount: number;
  today_checkins: number;
  checked_in_count: number;
  confirmed_count: number;
  ongoing_count: number;
  fully_paid_count: number;
}

/* ================= COMPONENT ================= */

export default function Payments() {
  const [activeTab, setActiveTab] = useState<"pending" | "completed">(
    "pending",
  );
  const [payments, setPayments] = useState<Payment[]>([]);
  const [pendingBookings, setPendingBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [showDialog, setShowDialog] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [paymentData, setPaymentData] = useState({
    amount: "",
    payment_method_id: "",
    payment_date: new Date().toISOString().slice(0, 16),
    notes: "",
  });
  console.log("stats", stats);

  /* ================= LOADERS ================= */

  useEffect(() => {
    loadStats();
    activeTab === "pending" ? loadPending() : loadPayments();
  }, [activeTab]);

  const loadStats = async () => {
    try {
      const res = await paymentAPI.stats();
      setStats(res.data.data);
    } catch (error) {
      console.error("Error loading stats:", error);
      toast.error("Failed to load statistics");
    }
  };

  const loadPayments = async () => {
    setLoading(true);
    try {
      const res = await paymentAPI.getAll();
      setPayments(res.data.data || []);
    } catch (error) {
      console.error("Error loading payments:", error);
      toast.error("Failed to load payment history");
    } finally {
      setLoading(false);
    }
  };

  const loadPending = async () => {
    setLoading(true);
    try {
      const res = await paymentAPI.getPendingBookings();
      setPendingBookings(res.data.data || []);
    } catch (error) {
      console.error("Error loading pending bookings:", error);
      toast.error("Failed to load pending bookings");
    } finally {
      setLoading(false);
    }
  };

  /* ================= ACTIONS ================= */

  const recordPayment = async () => {
    if (!selectedBooking) return;

    const amount = Number(paymentData.amount);
    if (!amount || amount <= 0) {
      toast.error("Invalid payment amount");
      return;
    }

    if (amount > selectedBooking.pending_amount) {
      toast.error("Amount exceeds pending balance");
      return;
    }

    if (!paymentData.payment_method_id) {
      toast.error("Please select a payment method");
      return;
    }

    try {
      await paymentAPI.create({
        booking_id: selectedBooking.booking_id,
        payment_method_id: Number(paymentData.payment_method_id),
        amount,
        payment_type:
          amount === selectedBooking.pending_amount ? "full" : "partial",
        payment_date: paymentData.payment_date,
        notes: paymentData.notes,
      });

      toast.success("Payment recorded successfully");
      setShowDialog(false);
      setSelectedBooking(null);
      setPaymentData({
        amount: "",
        payment_method_id: "",
        payment_date: new Date().toISOString().slice(0, 16),
        notes: "",
      });

      loadPending();
      loadStats();
    } catch (error) {
      console.error("Error recording payment:", error);
      toast.error("Failed to record payment");
    }
  };

  const handleRefresh = () => {
    loadStats();
    activeTab === "pending" ? loadPending() : loadPayments();
    toast.success("Data refreshed");
  };

  /* ================= FILTERS ================= */

  const filteredPending = pendingBookings.filter(
    (b) =>
      b.booking_number.toLowerCase().includes(search.toLowerCase()) ||
      `${b.guest_name || ""} `.toLowerCase().includes(search.toLowerCase()),
  );

  const filteredPayments = payments.filter(
    (p) =>
      p.transaction_id.toLowerCase().includes(search.toLowerCase()) ||
      p.booking?.booking_number?.toLowerCase().includes(search.toLowerCase()) ||
      p.booking?.guest_name?.toLowerCase().includes(search.toLowerCase()),
  );

  const collectionRate = stats
    ? ((stats.collected_amount / stats.total_payments) * 100).toFixed(1)
    : "0";

  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Payment Management
            </h1>
            <p className="text-slate-600 mt-1 text-sm">
              Track collections, manage pending balances, and view payment
              history
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>

        {/* EXECUTIVE SUMMARY */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
                    <Receipt className="h-5 w-5 text-slate-600" />
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    Total
                  </Badge>
                </div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
                  Total Booking Value
                </p>
                <p className="text-2xl font-semibold text-slate-900 mb-2">
                  ₹{stats.total_payments}k
                </p>
                <p className="text-xs text-slate-600">
                  {stats.ongoing_count} active bookings
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-emerald-600" />
                  </div>
                  <Badge className="bg-emerald-600 hover:bg-emerald-700 text-xs">
                    {collectionRate}%
                  </Badge>
                </div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
                  Collected Amount
                </p>
                <p className="text-2xl font-semibold text-slate-900 mb-2">
                  ₹{stats.collected_amount}k
                </p>
                <p className="text-xs text-slate-600">
                  {stats.fully_paid_count} fully paid bookings
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-amber-50 flex items-center justify-center">
                    <AlertCircle className="h-5 w-5 text-amber-600" />
                  </div>
                  <Badge className="bg-amber-600 hover:bg-amber-700 text-xs">
                    {pendingBookings.length} due
                  </Badge>
                </div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
                  Pending Collections
                </p>
                <p className="text-2xl font-semibold text-slate-900 mb-2">
                  ₹{(stats.pending_amount / 1000).toFixed(2)}k
                </p>
                <p className="text-xs text-slate-600">Requires attention</p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <Badge className="bg-blue-600 hover:bg-blue-700 text-xs">
                    Today
                  </Badge>
                </div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
                  Check-ins Today
                </p>
                <p className="text-2xl font-semibold text-slate-900 mb-2">
                  {stats.today_checkins}
                </p>
                <p className="text-xs text-slate-600">
                  {stats.checked_in_count} total checked in
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* TABS & SEARCH */}
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="inline-flex items-center bg-slate-100 rounded-lg p-1">
                <Button
                  variant={activeTab === "pending" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab("pending")}
                  className={
                    activeTab === "pending"
                      ? "bg-white shadow-sm"
                      : "hover:bg-slate-200"
                  }
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Pending Payments
                  {pendingBookings.length > 0 && (
                    <Badge className="ml-2 bg-amber-600 hover:bg-amber-600">
                      {pendingBookings.length}
                    </Badge>
                  )}
                </Button>
                <Button
                  variant={activeTab === "completed" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab("completed")}
                  className={
                    activeTab === "completed"
                      ? "bg-white shadow-sm"
                      : "hover:bg-slate-200"
                  }
                >
                  <Check className="h-4 w-4 mr-2" />
                  Payment History
                </Button>
              </div>

              <div className="flex gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search by booking or guest name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button variant="outline" size="icon" onClick={handleRefresh}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CONTENT */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-slate-400 mb-4" />
            <p className="text-slate-600 text-sm">Loading data...</p>
          </div>
        ) : activeTab === "pending" ? (
          filteredPending.length === 0 ? (
            <Card className="border-slate-200">
              <CardContent className="p-16 text-center">
                <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                  <Check className="h-8 w-8 text-emerald-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  All Caught Up!
                </h3>
                <p className="text-slate-600">
                  No pending payments at the moment
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
              {filteredPending.map((b) => {
                const paymentProgress = (b.paid_amount / b.total_amount) * 100;
                return (
                  <Card
                    key={b.booking_id}
                    className="border-slate-200 hover:shadow-md transition-shadow"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base font-semibold text-slate-900 mb-1">
                            {b.booking_number}
                          </CardTitle>
                          <p className="text-sm text-slate-600">
                            {b.guest_name ?? "Guest not found"}
                          </p>
                        </div>
                        {b.room_numbers && (
                          <Badge variant="outline" className="text-xs">
                            {b.room_numbers}
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 pb-4">
                      {b.phone && (
                        <div className="flex items-center text-sm text-slate-600 bg-slate-50 rounded px-3 py-2">
                          <span className="mr-2">📞</span>
                          <span>{b.phone}</span>
                        </div>
                      )}

                      <div className="border-t border-slate-100 pt-3 space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-600">Total Amount</span>
                          <span className="font-semibold text-slate-900">
                            ₹{b.total_amount.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-600">Amount Paid</span>
                          <span className="font-semibold text-emerald-600">
                            ₹{b.paid_amount.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-2 rounded-full transition-all"
                            style={{ width: `${paymentProgress}%` }}
                          />
                        </div>

                        <div className="flex justify-between items-center pt-2 bg-amber-50 rounded px-3 py-2 border border-amber-200">
                          <span className="text-slate-900 font-medium text-sm">
                            Balance Due
                          </span>
                          <span className="font-semibold text-amber-700 text-lg">
                            ₹{b.pending_amount}
                          </span>
                        </div>
                      </div>

                      <Button
                        className="w-full"
                        onClick={() => {
                          setSelectedBooking(b);
                          setPaymentData({
                            ...paymentData,
                            amount: b.pending_amount.toString(),
                          });
                          setShowDialog(true);
                        }}
                      >
                        <CreditCard className="h-4 w-4 mr-2" />
                        Collect Payment
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )
        ) : (
          <Card className="border-slate-200">
            <CardHeader className="border-b border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-900">
                    Payment History
                  </CardTitle>
                  <p className="text-sm text-slate-600 mt-1">
                    All completed transactions
                  </p>
                </div>
                {filteredPayments.length > 0 && (
                  <Badge variant="secondary" className="text-sm">
                    {filteredPayments.length} transactions
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredPayments.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                    <Receipt className="h-8 w-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    No Payment History
                  </h3>
                  <p className="text-slate-600">
                    Completed payments will appear here
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50">
                        <TableHead className="font-medium text-slate-900">
                          Date & Time
                        </TableHead>
                        <TableHead className="font-medium text-slate-900">
                          Transaction ID
                        </TableHead>
                        <TableHead className="font-medium text-slate-900">
                          Booking Details
                        </TableHead>
                        <TableHead className="font-medium text-slate-900">
                          Method
                        </TableHead>
                        <TableHead className="text-right font-medium text-slate-900">
                          Amount
                        </TableHead>
                        <TableHead className="font-medium text-slate-900">
                          Status
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPayments.map((p) => (
                        <TableRow
                          key={p.id}
                          className="border-slate-100 hover:bg-slate-50"
                        >
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-medium text-sm text-slate-900">
                                {new Date(p.payment_date).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )}
                              </span>
                              <span className="text-xs text-slate-500">
                                {new Date(p.payment_date).toLocaleTimeString(
                                  "en-IN",
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-sm text-slate-600">
                            {p.transaction_id}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-medium text-slate-900 text-sm">
                                {p.booking?.booking_number || "—"}
                              </span>
                              <span className="text-xs text-slate-600">
                                {p.booking?.guest_name || "—"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {p.payment_method?.name || "N/A"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-semibold text-slate-900">
                              ₹{p.amount.toLocaleString("en-IN")}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                              <Check className="h-3 w-3 mr-1" />
                              {p.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* PAYMENT DIALOG */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold text-slate-900">
                Record Payment
              </DialogTitle>
              <DialogDescription>
                Collect payment for {selectedBooking?.booking_number}
              </DialogDescription>
            </DialogHeader>

            {selectedBooking && (
              <div className="bg-slate-50 rounded-lg p-4 space-y-2 border border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Guest Name</span>
                  <span className="font-medium text-slate-900">
                    {selectedBooking.guest_name}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Total Amount</span>
                  <span className="font-medium text-slate-900">
                    ₹{selectedBooking.total_amount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Already Paid</span>
                  <span className="font-medium text-emerald-600">
                    ₹{selectedBooking.paid_amount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-2 mt-2" />
                <div className="flex justify-between items-center bg-white rounded p-2">
                  <span className="font-semibold text-slate-900">
                    Balance Due
                  </span>
                  <span className="font-semibold text-amber-700 text-xl">
                    ₹{selectedBooking.pending_amount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="amount" className="text-sm font-medium">
                  Payment Amount
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                    ₹
                  </span>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    value={paymentData.amount}
                    onChange={(e) =>
                      setPaymentData({ ...paymentData, amount: e.target.value })
                    }
                    className="pl-8"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="method" className="text-sm font-medium">
                  Payment Method
                </Label>
                <Select
                  value={paymentData.payment_method_id}
                  onValueChange={(v) =>
                    setPaymentData({ ...paymentData, payment_method_id: v })
                  }
                >
                  <SelectTrigger id="method">
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Cash</SelectItem>
                    <SelectItem value="2">UPI</SelectItem>
                    <SelectItem value="3">Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes" className="text-sm font-medium">
                  Notes (Optional)
                </Label>
                <Textarea
                  id="notes"
                  placeholder="Add any additional notes..."
                  value={paymentData.notes}
                  onChange={(e) =>
                    setPaymentData({ ...paymentData, notes: e.target.value })
                  }
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button onClick={recordPayment}>
                <Check className="h-4 w-4 mr-2" />
                Record Payment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
