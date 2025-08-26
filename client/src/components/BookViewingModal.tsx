import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import ClientLogin from "@/pages/ClientLogin";

interface Property {
  id: number;
  address: string;
  city: string;
  price: number;
  images: string[];
}

interface BookViewingModalProps {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
}

interface AvailableSlot {
  date: string;
  time: string;
  available: boolean;
}

export default function BookViewingModal({ property, isOpen, onClose }: BookViewingModalProps) {
  const [step, setStep] = useState<'auth' | 'booking'>('auth');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [clientInfo, setClientInfo] = useState({
    name: '',
    email: '',
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { toast } = useToast();

  // Check if user is already authenticated
  useEffect(() => {
    const token = localStorage.getItem('client_token');
    const user = localStorage.getItem('client_user');
    if (token && user) {
      setIsAuthenticated(true);
      setStep('booking');
      const userData = JSON.parse(user);
      setClientInfo({
        name: userData.name || '',
        email: userData.email || '',
      });
    }
  }, [isOpen]);

  // Fetch available time slots
  const { data: availableSlots } = useQuery({
    queryKey: ['available-slots', property.id],
    queryFn: async () => {
      const response = await fetch(`/api/appointments/available-slots?property_id=${property.id}`);
      if (!response.ok) throw new Error('Failed to fetch available slots');
      return response.json();
    },
    enabled: step === 'booking' && isOpen,
  });

  const bookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const token = localStorage.getItem('client_token');
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(bookingData),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to book appointment');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Viewing Booked!",
        description: "Rida will contact you soon to confirm the details.",
      });
      onClose();
      // Redirect to client dashboard
      window.location.href = '/client/dashboard';
    },
    onError: (error: any) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAuthSuccess = (userData: any) => {
    setIsAuthenticated(true);
    setStep('booking');
    setClientInfo({
      name: userData.user.name || '',
      email: userData.user.email || '',
    });
  };

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedTime) {
      toast({
        title: "Missing Information",
        description: "Please select a date and time for your viewing.",
        variant: "destructive",
      });
      return;
    }

    if (!clientInfo.name) {
      toast({
        title: "Name Required",
        description: "Please enter your name.",
        variant: "destructive",
      });
      return;
    }

    const user = JSON.parse(localStorage.getItem('client_user') || '{}');
    
    bookingMutation.mutate({
      property_id: property.id,
      date: selectedDate,
      time: selectedTime,
      client_name: clientInfo.name,
      client_email: clientInfo.email,
      client_phone: user.phone,
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Group available slots by date
  const groupedSlots = availableSlots?.reduce((acc: any, slot: AvailableSlot) => {
    if (!acc[slot.date]) {
      acc[slot.date] = [];
    }
    if (slot.available) {
      acc[slot.date].push(slot.time);
    }
    return acc;
  }, {}) || {};

  const availableDates = Object.keys(groupedSlots);
  const availableTimes = selectedDate ? groupedSlots[selectedDate] || [] : [];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {step === 'auth' ? 'Login to Book Viewing' : 'Book a Property Viewing'}
          </DialogTitle>
        </DialogHeader>

        {step === 'auth' ? (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <p className="text-gray-600">Please login to book a viewing for this property</p>
            </div>
            <ClientLogin 
              onSuccess={handleAuthSuccess}
              redirectPath={`/properties?book=${property.id}`}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Property Info */}
            <div className="flex space-x-4 p-4 bg-gray-50 rounded-lg">
              {property.images?.[0] && (
                <img
                  src={property.images[0]}
                  alt={property.address}
                  className="w-16 h-16 rounded-lg object-cover"
                />
              )}
              <div>
                <h3 className="font-semibold">{property.address}</h3>
                <p className="text-gray-600">{property.city}, BC</p>
                <p className="font-bold text-blue-600">{formatPrice(property.price)}</p>
              </div>
            </div>

            <form onSubmit={handleBooking} className="space-y-4">
              {/* Client Info */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    type="text"
                    value={clientInfo.name}
                    onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    value={clientInfo.email}
                    onChange={(e) => setClientInfo({ ...clientInfo, email: e.target.value })}
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              {/* Date Selection */}
              <div>
                <Label>Select Date *</Label>
                <Select value={selectedDate} onValueChange={setSelectedDate} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a date" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableDates.length > 0 ? (
                      availableDates.map((date) => (
                        <SelectItem key={date} value={date}>
                          {new Date(date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="" disabled>No dates available</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Time Selection */}
              {selectedDate && (
                <div>
                  <Label>Select Time *</Label>
                  <Select value={selectedTime} onValueChange={setSelectedTime} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a time" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableTimes.length > 0 ? (
                        availableTimes.map((time: string) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="" disabled>No times available</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  disabled={bookingMutation.isPending}
                >
                  {bookingMutation.isPending ? "Booking..." : "Book Viewing"}
                </Button>
              </div>
            </form>

            <div className="text-center text-sm text-gray-500 border-t pt-4">
              <p>🏠 Rida Kazmi will contact you to confirm the appointment details</p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}