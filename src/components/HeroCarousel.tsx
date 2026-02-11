import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFeaturedMovies, type Movie } from "@/hooks/useMovies";
import { Skeleton } from "@/components/ui/skeleton";
import heroImage1 from "@/assets/hero-1.jpg";
import heroImage2 from "@/assets/hero-2.jpg";
import heroImage3 from "@/assets/hero-3.jpg";

interface HeroCarouselProps {
  onBook?: (movie: Movie) => void;
}

// Map backdrop URLs to actual imported images
const backdropMap: Record<string, string> = {
  "/hero-1.jpg": heroImage1,
  "/hero-2.jpg": heroImage2,
  "/hero-3.jpg": heroImage3,
};

const HeroCarousel = ({ onBook }: HeroCarouselProps) => {
  const { data: featuredMovies, isLoading } = useFeaturedMovies();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const movies = featuredMovies || [];

  const nextSlide = useCallback(() => {
    if (movies.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % movies.length);
  }, [movies.length]);

  const prevSlide = useCallback(() => {
    if (movies.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + movies.length) % movies.length);
  }, [movies.length]);

  useEffect(() => {
    if (!isAutoPlaying || movies.length === 0) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, nextSlide, movies.length]);

  if (isLoading) {
    return (
      <section className="relative h-[60vh] md:h-[80vh] overflow-hidden bg-card">
        <div className="container mx-auto px-4 h-full flex items-end pb-16 md:pb-24">
          <div className="max-w-2xl space-y-4">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-20" />
            </div>
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-6 w-3/4" />
            <div className="flex gap-4">
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 w-32" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (movies.length === 0) {
    return null;
  }

  const currentMovie = movies[currentSlide];
  const backdropImage = currentMovie.backdrop_url 
    ? (backdropMap[currentMovie.backdrop_url] || currentMovie.backdrop_url) 
    : heroImage1;

  return (
    <section
      className="relative h-[60vh] md:h-[80vh] overflow-hidden"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      {/* Background Images */}
      {movies.map((movie, index) => {
        const bgImage = movie.backdrop_url 
          ? (backdropMap[movie.backdrop_url] || movie.backdrop_url) 
          : heroImage1;
        return (
          <div
            key={movie.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={bgImage}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
            <div className="hero-gradient absolute inset-0" />
          </div>
        );
      })}

      {/* Content Overlay */}
      <div className="relative z-10 h-full container mx-auto px-4 flex items-end pb-16 md:pb-24">
        <div className="max-w-2xl animate-fade-in" key={currentSlide}>
          {/* Genres */}
          <div className="flex flex-wrap gap-2 mb-4">
            {currentMovie.genres?.map((genre) => (
              <span key={genre} className="genre-tag">
                {genre}
              </span>
            ))}
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-4">
            {currentMovie.title}
          </h1>

          {/* Tagline */}
          <p className="text-lg md:text-xl text-muted-foreground mb-6">
            {currentMovie.tagline}
          </p>

          {/* Rating & Actions */}
          <div className="flex flex-wrap items-center gap-4">
            <span className="rating-badge text-sm">
              ★ {(currentMovie.rating || 0).toFixed(1)}
            </span>
            <Button 
              className="btn-primary gap-2" 
              size="lg"
              onClick={() => onBook?.(currentMovie)}
            >
              <Play className="w-5 h-5 fill-current" />
              Book Now
            </Button>
            <Button variant="outline" size="lg" className="border-muted-foreground/30 hover:bg-muted">
              Watch Trailer
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-all"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6 text-foreground" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-all"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6 text-foreground" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {movies.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentSlide
                ? "w-8 bg-primary"
                : "bg-muted-foreground/50 hover:bg-muted-foreground"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroCarousel;
