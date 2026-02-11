import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Monitor, Info } from "lucide-react";
import type { TheaterWithShowtimes, Showtime } from "@/hooks/useTheaters";

interface TheaterShowtimesProps {
  theatersWithShowtimes: TheaterWithShowtimes[];
  isLoading: boolean;
  movieTitle: string;
  onSelectShowtime: (showtime: Showtime, theaterName: string) => void;
}

const formatTime = (timeString: string) => {
  // Convert "HH:MM:SS" to "HH:MM AM/PM"
  const [hours, minutes] = timeString.split(":");
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

const TheaterShowtimes = ({
  theatersWithShowtimes,
  isLoading,
  movieTitle,
  onSelectShowtime,
}: TheaterShowtimesProps) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        {[1, 2, 3].map((i) => (
          <Card key={i} className="bg-secondary border-border">
            <CardHeader className="pb-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((j) => (
                  <Skeleton key={j} className="h-10 w-20" />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (theatersWithShowtimes.length === 0) {
    return (
      <div className="text-center py-8">
        <Monitor className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">
          No Showtimes Available
        </h3>
        <p className="text-muted-foreground">
          There are no showtimes available for this movie at the moment.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-foreground">
        Theaters Showing {movieTitle}
      </h2>

      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
        {theatersWithShowtimes.map(({ theater, showtimes }) => (
          <Card key={theater.id} className="bg-secondary border-border">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <CardTitle className="text-lg text-foreground">
                    {theater.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3" />
                    {theater.location}
                  </p>
                </div>
                {theater.facilities && theater.facilities.length > 0 && (
                  <div className="flex flex-wrap gap-1 justify-end max-w-[200px]">
                    {theater.facilities.slice(0, 3).map((facility) => (
                      <Badge
                        key={facility}
                        variant="outline"
                        className="text-xs bg-background/50 border-primary/30 text-primary"
                      >
                        {facility}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {showtimes.map((showtime) => (
                  <Button
                    key={showtime.id}
                    variant="outline"
                    size="sm"
                    onClick={() => onSelectShowtime(showtime, theater.name)}
                    className="flex flex-col items-center gap-0.5 h-auto py-2 px-3 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                  >
                    <span className="font-semibold">
                      {formatTime(showtime.show_time)}
                    </span>
                    <span className="text-xs text-muted-foreground group-hover:text-primary-foreground">
                      ₹{showtime.price?.toFixed(0)}
                    </span>
                  </Button>
                ))}
              </div>
              {showtimes.length > 0 && showtimes[0].screen_number && (
                <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                  <Info className="w-3 h-3" />
                  Screen {showtimes[0].screen_number}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default TheaterShowtimes;
