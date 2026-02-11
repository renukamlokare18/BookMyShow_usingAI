import { useState } from "react";
import Header from "@/components/Header";
import HeroCarousel from "@/components/HeroCarousel";
import GenreFilter from "@/components/GenreFilter";
import MovieSection from "@/components/MovieSection";
import Footer from "@/components/Footer";
import AuthModal from "@/components/AuthModal";
import BookingModal from "@/components/BookingModal";
import { useNowShowingMovies, useComingSoonMovies, type Movie } from "@/hooks/useMovies";
import { useAuth } from "@/contexts/AuthContext";
import { useMovieAvailabilityUpdater } from "@/lib/backgroundTasks";

const Index = () => {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  
  const { user } = useAuth();
  const { data: nowShowingMovies, isLoading: nowShowingLoading } = useNowShowingMovies();
  const { data: comingSoonMovies, isLoading: comingSoonLoading } = useComingSoonMovies();

  // Background task to update movie availability
  useMovieAvailabilityUpdater();

  const handleBook = (movie: Movie) => {
    if (!user) {
      setSelectedMovie(movie);
      setAuthModalOpen(true);
    } else {
      setSelectedMovie(movie);
      setBookingModalOpen(true);
    }
  };

  const handleAuthRequired = () => {
    setBookingModalOpen(false);
    setAuthModalOpen(true);
  };

  // After successful auth, open booking modal if there's a selected movie
  const handleAuthModalClose = (open: boolean) => {
    setAuthModalOpen(open);
    if (!open && user && selectedMovie) {
      setBookingModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header onSignInClick={() => setAuthModalOpen(true)} />
      
      {/* Main Content */}
      <main className="pt-16 md:pt-20">
        {/* Hero Carousel - Featured Movies */}
        <HeroCarousel onBook={handleBook} />
        
        {/* Genre Filter */}
        <GenreFilter />
        
        {/* Now Showing */}
        <MovieSection 
          title="Now Showing" 
          subtitle="Movies currently playing in theaters"
          movies={nowShowingMovies || []}
          isLoading={nowShowingLoading}
          onBook={handleBook}
        />
        
        {/* Coming Soon */}
        <MovieSection 
          title="Coming Soon" 
          subtitle="Upcoming releases you won't want to miss"
          movies={comingSoonMovies || []}
          isLoading={comingSoonLoading}
          onBook={handleBook}
        />
      </main>
      
      {/* Footer */}
      <Footer />

      {/* Auth Modal */}
      <AuthModal 
        open={authModalOpen} 
        onOpenChange={handleAuthModalClose}
      />

      {/* Booking Modal */}
      <BookingModal
        open={bookingModalOpen}
        onOpenChange={setBookingModalOpen}
        movie={selectedMovie}
        onAuthRequired={handleAuthRequired}
      />
    </div>
  );
};

export default Index;
