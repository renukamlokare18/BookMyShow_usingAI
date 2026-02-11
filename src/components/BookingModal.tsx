import { useState, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useCreateBooking, useUpdateBookingStatus } from "@/hooks/useBookings";
import { toast } from "@/hooks/use-toast";
import { Users, CheckCircle, ArrowLeft, MapPin, Armchair, Loader2, Film } from "lucide-react";
import type { Movie } from "@/hooks/useMovies";
import { useTheatersWithShowtimesForMovie, type Showtime } from "@/hooks/useTheaters";
import TheaterShowtimes from "./TheaterShowtimes";
import SeatSelection from "./SeatSelection";
import PaymentPage from "./PaymentPage";
import DateSelector from "./DateSelector";

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  movie: Movie | null;
  onAuthRequired: () => void;
}

const formatTime = (timeString: string) => {
  const [hours, minutes] = timeString.split(":");
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

const BookingModal = ({ open, onOpenChange, movie, onAuthRequired }: BookingModalProps) => {
  const { user } = useAuth();
  const createBooking = useCreateBooking();
  const updateBookingStatus = useUpdateBookingStatus();
  
  const [step, setStep] = useState<"selection" | "seats" | "payment" | "success">("selection");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedShowtime, setSelectedShowtime] = useState<Showtime | null>(null);
  const [selectedTheaterName, setSelectedTheaterName] = useState("");
  const [seats, setSeats] = useState(1);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);

  const handleSeatsSelected = useCallback((seatIds: string[]) => {
    setSelectedSeatIds(seatIds);
  }, []);

  const { data: theatersWithShowtimes, isLoading: theatersLoading } = useTheatersWithShowtimesForMovie(movie?.id);

  const totalAmount = selectedShowtime ? (selectedShowtime.price || 250) * seats : 0;


  const handleBooking = async () => {
    if (!user) {
      onAuthRequired();
      return;
    }

    if (!movie || !selectedDate || !selectedShowtime) {
      toast({
        title: "Missing information",
        description: "Please select a date for your booking.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const booking = await createBooking.mutateAsync({
        movie_id: movie.id,
        seats,
        total_amount: totalAmount,
        show_date: selectedDate,
        show_time: selectedShowtime.show_time,
        status: "pending",
        theater_id: selectedShowtime.theater_id,
      });

      setBookingId(booking.id);
      setStep("payment");
      
      toast({
        title: "Booking created",
        description: "Proceeding to payment...",
      });
    } catch (error) {
      toast({
        title: "Booking failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMockPayment = async () => {
    if (!bookingId) return;
    
    setIsProcessing(true);

    // Simulate payment delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      // Generate mock payment ID
      const mockPaymentId = `PAY_${Date.now()}_${Math.random().toString(36).substring(7)}`;

      await updateBookingStatus.mutateAsync({
        bookingId,
        status: "paid",
        paymentId: mockPaymentId,
      });

      setStep("success");
      
      // Mock email notification - Toast
      toast({
        title: "🎉 Booking Confirmed!",
        description: `Your tickets for ${movie?.title} have been booked. A confirmation email has been sent to your registered email address.`,
      });

      // Also show browser alert as mock notification
      setTimeout(() => {
        const seatInfo = selectedSeatIds.length > 0 ? selectedSeatIds.sort().join(", ") : `${seats} seat(s)`;
        alert(`📧 Email Notification (Mock)\n\nDear Customer,\n\nYour booking for "${movie?.title}" is confirmed!\n\nTheater: ${selectedTheaterName}\nDate: ${selectedDate}\nTime: ${selectedShowtime ? formatTime(selectedShowtime.show_time) : ""}\nSeats: ${seatInfo}\nTotal: ₹${totalAmount}\n\nPayment ID: ${mockPaymentId}\n\nThank you for choosing BookMyShow!`);
      }, 500);
    } catch (error) {
      toast({
        title: "Payment failed",
        description: "Payment could not be processed. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset state after modal closes
    setTimeout(() => {
      setStep("selection");
      setSelectedDate("");
      setSelectedShowtime(null);
      setSelectedTheaterName("");
      setSeats(1);
      setSelectedSeatIds([]);
      setBookingId(null);
    }, 300);
  };

  const handleBackToSelection = () => {
    setStep("selection");
    setSelectedSeatIds([]);
  };

  const handleSelectShowtime = (showtime: Showtime, theaterName: string) => {
    if (!selectedDate) {
      toast({
        title: "Select a date first",
        description: "Please select a date before choosing a showtime.",
        variant: "destructive",
      });
      return;
    }
    setSelectedShowtime(showtime);
    setSelectedTheaterName(theaterName);
    setStep("seats");
  };

  if (!movie) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl bg-card border-border max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            {step === "selection" && (
              <>
                <Film className="w-5 h-5 text-primary" />
                {`Book: ${movie.title}`}
              </>
            )}
            {step === "seats" && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleBackToSelection}
                  className="h-8 w-8"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <Armchair className="w-5 h-5" />
                Select Your Seats
              </>
            )}
            {step === "payment" && "Complete Payment"}
            {step === "success" && "Booking Confirmed!"}
          </DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto flex-1">
          {step === "selection" && (
            <div className="space-y-6 mt-4">
              {/* Movie Info */}
              <div className="flex gap-4">
                <img
                  src={movie.poster_url || "/placeholder.svg"}
                  alt={movie.title}
                  className="w-20 h-28 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{movie.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {movie.genres?.join(", ")} • {movie.language}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {movie.duration_minutes} mins
                  </p>
                  <div className="rating-badge mt-2 inline-flex">
                    ★ {movie.rating?.toFixed(1)}
                  </div>
                </div>
              </div>

              {/* Number of Seats */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Users className="w-4 h-4" />
                  Number of Seats
                </Label>
                <Select value={seats.toString()} onValueChange={(v) => setSeats(Number(v))}>
                  <SelectTrigger className="bg-secondary border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <SelectItem key={n} value={n.toString()}>
                        {n} {n === 1 ? "Seat" : "Seats"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Horizontal Date Selector */}
              <div className="space-y-2">
                <Label className="text-muted-foreground">Select Date</Label>
                <DateSelector
                  selectedDate={selectedDate}
                  onDateSelect={setSelectedDate}
                />
              </div>

              {/* Theaters & Showtimes - Only shown when date is selected */}
              {selectedDate && (
                <div className="space-y-2">
                  <TheaterShowtimes
                    theatersWithShowtimes={theatersWithShowtimes || []}
                    isLoading={theatersLoading}
                    movieTitle={movie.title}
                    onSelectShowtime={handleSelectShowtime}
                  />
                </div>
              )}

              {!selectedDate && (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Select a date to view available theaters and showtimes</p>
                </div>
              )}
            </div>
          )}

          {step === "seats" && selectedShowtime && (
            <div className="space-y-6 mt-4">
              {/* Booking summary */}
              <div className="bg-secondary/50 rounded-lg p-3 border border-border">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-muted-foreground">Theater:</span>{" "}
                    <span className="text-foreground font-medium">{selectedTheaterName}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Date:</span>{" "}
                    <span className="text-foreground font-medium">{selectedDate}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm mt-1">
                  <div>
                    <span className="text-muted-foreground">Time:</span>{" "}
                    <span className="text-foreground font-medium">{formatTime(selectedShowtime.show_time)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Tickets:</span>{" "}
                    <span className="text-foreground font-medium">{seats}</span>
                  </div>
                </div>
              </div>

              <SeatSelection
                maxSeats={seats}
                onSeatsSelected={handleSeatsSelected}
                screenNumber={selectedShowtime.screen_number}
              />

              <div className="bg-secondary rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Total Amount</span>
                  <span className="text-2xl font-bold text-foreground">
                    ₹{totalAmount.toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {seats} seat(s) × ₹{selectedShowtime.price?.toFixed(0)} per seat
                </p>
              </div>

              <Button
                onClick={handleBooking}
                className="w-full btn-primary"
                disabled={selectedSeatIds.length !== seats || isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Proceed to Payment (${selectedSeatIds.length}/${seats} seats selected)`
                )}
              </Button>
            </div>
          )}

          {step === "payment" && selectedShowtime && (
            <div className="mt-4">
              <PaymentPage
                movieTitle={movie.title}
                moviePoster={movie.poster_url || "/placeholder.svg"}
                theaterName={selectedTheaterName}
                showDate={selectedDate}
                showTime={selectedShowtime.show_time}
                selectedSeats={selectedSeatIds}
                totalAmount={totalAmount}
                pricePerSeat={selectedShowtime.price || 250}
                isProcessing={isProcessing}
                onPayment={handleMockPayment}
                onBack={() => setStep("seats")}
              />
            </div>
          )}

          {step === "success" && (
            <div className="space-y-6 mt-4 text-center">
              <div className="flex justify-center">
                <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                  <CheckCircle className="w-10 h-10 text-primary" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Booking Successful!
                </h3>
                <p className="text-muted-foreground">
                  Your tickets have been booked successfully.
                </p>
              </div>

              <div className="bg-secondary rounded-lg p-4 text-left space-y-2">
                <p className="text-sm">
                  <span className="text-muted-foreground">Movie:</span>{" "}
                  <span className="text-foreground font-medium">{movie.title}</span>
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Theater:</span>{" "}
                  <span className="text-foreground font-medium">{selectedTheaterName}</span>
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Date:</span>{" "}
                  <span className="text-foreground font-medium">{selectedDate}</span>
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Time:</span>{" "}
                  <span className="text-foreground font-medium">
                    {selectedShowtime ? formatTime(selectedShowtime.show_time) : ""}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Seats:</span>{" "}
                  <span className="text-foreground font-medium">
                    {selectedSeatIds.length > 0 ? selectedSeatIds.sort().join(", ") : seats}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Amount Paid:</span>{" "}
                  <span className="text-foreground font-medium">₹{totalAmount.toLocaleString()}</span>
                </p>
              </div>

              <Button onClick={handleClose} className="w-full btn-primary">
                Done
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookingModal;
