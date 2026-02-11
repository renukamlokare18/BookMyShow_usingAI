import { useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Mock background task that simulates updating movie availability.
 * In production, this would be a Supabase edge function with a cron trigger.
 * For demo purposes, this runs every 60 seconds when the app is open.
 */
export const useMovieAvailabilityUpdater = () => {
  const updateMovieAvailability = useCallback(async () => {
    try {
      // Simulate checking and updating movie availability
      // In a real app, this would:
      // 1. Check showtimes that have passed
      // 2. Update seat counts based on bookings
      // 3. Move "coming soon" movies to "now showing" when release date arrives
      
      const today = new Date().toISOString().split('T')[0];
      
      // Move movies from "coming soon" to "now showing" if release date has passed
      const { error } = await supabase
        .from("movies")
        .update({ 
          is_coming_soon: false, 
          is_now_showing: true 
        })
        .eq("is_coming_soon", true)
        .lte("release_date", today);

      if (error) {
        console.error("Error updating movie availability:", error);
      } else {
        console.log("[Background Task] Movie availability check completed at", new Date().toISOString());
      }
    } catch (err) {
      console.error("Background task error:", err);
    }
  }, []);

  useEffect(() => {
    // Run immediately on mount
    updateMovieAvailability();

    // Run every 60 seconds (simulating a cron job)
    const interval = setInterval(updateMovieAvailability, 60000);

    return () => clearInterval(interval);
  }, [updateMovieAvailability]);
};

/**
 * Mock function to simulate sending booking confirmation emails.
 * In production, this would be handled by a Supabase edge function
 * with an email service like Resend or SendGrid.
 */
export const mockSendBookingConfirmation = (booking: {
  movieTitle: string;
  date: string;
  time: string;
  seats: number;
  totalAmount: number;
  userEmail?: string;
}) => {
  console.log("[Mock Email Service] Sending booking confirmation:", booking);
  
  // In production, this would call an edge function that sends real emails
  // For now, we just log and show a notification
  
  return {
    success: true,
    message: `Confirmation email would be sent to ${booking.userEmail || 'user'}`,
  };
};

/**
 * Mock function to simulate payment processing.
 * In production, this would integrate with Stripe or another payment provider.
 */
export const mockProcessPayment = async (amount: number): Promise<{
  success: boolean;
  paymentId: string;
}> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1500));

  // 95% success rate for demo purposes
  const isSuccessful = Math.random() > 0.05;

  if (isSuccessful) {
    return {
      success: true,
      paymentId: `PAY_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    };
  }

  throw new Error("Payment declined. Please try again.");
};
