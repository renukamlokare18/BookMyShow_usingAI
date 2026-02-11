import { Star } from "lucide-react";
import type { Movie } from "@/hooks/useMovies";
import movie1 from "@/assets/movie-1.jpg";
import movie2 from "@/assets/movie-2.jpg";
import movie3 from "@/assets/movie-3.jpg";
import movie4 from "@/assets/movie-4.jpg";
import movie5 from "@/assets/movie-5.jpg";
import movie6 from "@/assets/movie-6.jpg";
import movie7 from "@/assets/movie-7.jpg";
import movie8 from "@/assets/movie-8.jpg";

// Map poster URLs to actual imported images
const posterMap: Record<string, string> = {
  "/movie-1.jpg": movie1,
  "/movie-2.jpg": movie2,
  "/movie-3.jpg": movie3,
  "/movie-4.jpg": movie4,
  "/movie-5.jpg": movie5,
  "/movie-6.jpg": movie6,
  "/movie-7.jpg": movie7,
  "/movie-8.jpg": movie8,
};

interface MovieCardWithBookingProps {
  movie: Movie;
  onBook: (movie: Movie) => void;
}

const MovieCardWithBooking = ({ movie, onBook }: MovieCardWithBookingProps) => {
  const posterImage = movie.poster_url ? (posterMap[movie.poster_url] || movie.poster_url) : movie1;

  return (
    <div className="movie-card group cursor-pointer">
      {/* Poster */}
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl">
        <img
          src={posterImage}
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Overlay on Hover */}
        <div className="movie-card-overlay absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <div className="w-full">
            <button 
              onClick={() => onBook(movie)}
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold transition-all hover:bg-primary/90"
            >
              Book Now
            </button>
          </div>
        </div>

        {/* Rating Badge */}
        <div className="absolute top-3 right-3 rating-badge">
          <Star className="w-3 h-3 fill-current" />
          {(movie.rating || 0).toFixed(1)}
        </div>

        {/* Coming Soon Badge */}
        {movie.is_coming_soon && (
          <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded">
            Coming Soon
          </div>
        )}
      </div>

      {/* Info */}
      <div className="pt-4 space-y-2">
        <h3 className="font-semibold text-foreground text-lg line-clamp-1 group-hover:text-primary transition-colors">
          {movie.title}
        </h3>
        <div className="flex flex-wrap gap-1">
          {movie.genres?.slice(0, 2).map((genre, index) => (
            <span key={genre} className="text-xs text-muted-foreground">
              {genre}
              {index < Math.min((movie.genres?.length || 0) - 1, 1) && " • "}
            </span>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">{movie.language}</p>
      </div>
    </div>
  );
};

export default MovieCardWithBooking;
