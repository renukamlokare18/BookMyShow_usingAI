import { Star } from "lucide-react";

interface MovieCardProps {
  id: number;
  title: string;
  poster: string;
  rating: number;
  genres: string[];
  releaseDate?: string;
  language?: string;
}

const MovieCard = ({ title, poster, rating, genres, language = "Hindi" }: MovieCardProps) => {
  return (
    <div className="movie-card group cursor-pointer">
      {/* Poster */}
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl">
        <img
          src={poster}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Overlay on Hover */}
        <div className="movie-card-overlay absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <div className="w-full">
            <button className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold transition-all hover:bg-primary/90">
              Book Now
            </button>
          </div>
        </div>

        {/* Rating Badge */}
        <div className="absolute top-3 right-3 rating-badge">
          <Star className="w-3 h-3 fill-current" />
          {rating.toFixed(1)}
        </div>
      </div>

      {/* Info */}
      <div className="pt-4 space-y-2">
        <h3 className="font-semibold text-foreground text-lg line-clamp-1 group-hover:text-primary transition-colors">
          {title}
        </h3>
        <div className="flex flex-wrap gap-1">
          {genres.slice(0, 2).map((genre) => (
            <span key={genre} className="text-xs text-muted-foreground">
              {genre}
              {genres.indexOf(genre) < Math.min(genres.length - 1, 1) && " • "}
            </span>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">{language}</p>
      </div>
    </div>
  );
};

export default MovieCard;