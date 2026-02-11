import { ChevronRight } from "lucide-react";
import MovieCardWithBooking from "./MovieCardWithBooking";
import { Skeleton } from "@/components/ui/skeleton";
import type { Movie } from "@/hooks/useMovies";

interface MovieSectionProps {
  title: string;
  subtitle?: string;
  movies: Movie[];
  isLoading?: boolean;
  onBook: (movie: Movie) => void;
}

const MovieSection = ({ title, subtitle, movies, isLoading, onBook }: MovieSectionProps) => {
  if (isLoading) {
    return (
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-64 mt-2" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-4 md:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-[2/3] rounded-xl" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (movies.length === 0) {
    return null;
  }

  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title">{title}</h2>
            {subtitle && (
              <p className="text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <a
            href="#"
            className="flex items-center gap-1 text-primary font-medium hover:gap-2 transition-all"
          >
            See All
            <ChevronRight className="w-5 h-5" />
          </a>
        </div>

        {/* Movies Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-4 md:gap-6">
          {movies.slice(0, 8).map((movie, index) => (
            <div
              key={movie.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <MovieCardWithBooking movie={movie} onBook={onBook} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MovieSection;
