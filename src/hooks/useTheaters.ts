import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Theater {
  id: string;
  name: string;
  location: string;
  city: string;
  facilities: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface Showtime {
  id: string;
  movie_id: string;
  theater_id: string;
  show_time: string;
  screen_number: number | null;
  price: number | null;
  available_seats: number | null;
  created_at: string;
  updated_at: string;
  theater?: Theater;
}

export interface TheaterWithShowtimes {
  theater: Theater;
  showtimes: Showtime[];
}

export const useTheaters = () => {
  return useQuery({
    queryKey: ["theaters"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("theaters")
        .select("*")
        .order("name", { ascending: true });

      if (error) throw error;
      return data as Theater[];
    },
  });
};

export const useShowtimesForMovie = (movieId: string | undefined) => {
  return useQuery({
    queryKey: ["showtimes", movieId],
    queryFn: async () => {
      if (!movieId) return [];

      const { data, error } = await supabase
        .from("showtimes")
        .select(`
          *,
          theater:theaters(*)
        `)
        .eq("movie_id", movieId)
        .order("show_time", { ascending: true });

      if (error) throw error;
      return data as (Showtime & { theater: Theater })[];
    },
    enabled: !!movieId,
  });
};

export const useTheatersWithShowtimesForMovie = (movieId: string | undefined) => {
  return useQuery({
    queryKey: ["theaters-with-showtimes", movieId],
    queryFn: async () => {
      if (!movieId) return [];

      // Fetch showtimes with theater data
      const { data, error } = await supabase
        .from("showtimes")
        .select(`
          *,
          theater:theaters(*)
        `)
        .eq("movie_id", movieId)
        .order("show_time", { ascending: true });

      if (error) throw error;

      // Group showtimes by theater
      const theaterMap = new Map<string, TheaterWithShowtimes>();

      for (const showtime of data) {
        const theater = showtime.theater as Theater;
        if (!theater) continue;

        if (!theaterMap.has(theater.id)) {
          theaterMap.set(theater.id, {
            theater,
            showtimes: [],
          });
        }

        theaterMap.get(theater.id)!.showtimes.push({
          ...showtime,
          theater: undefined,
        });
      }

      return Array.from(theaterMap.values());
    },
    enabled: !!movieId,
  });
};
