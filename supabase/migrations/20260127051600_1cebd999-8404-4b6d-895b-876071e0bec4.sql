-- Create theaters table
CREATE TABLE public.theaters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Mumbai',
  facilities TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create showtimes table to link movies with theaters
CREATE TABLE public.showtimes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  theater_id UUID NOT NULL REFERENCES public.theaters(id) ON DELETE CASCADE,
  show_time TIME NOT NULL,
  screen_number INTEGER DEFAULT 1,
  price DECIMAL(10,2) NOT NULL DEFAULT 250.00,
  available_seats INTEGER DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.theaters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.showtimes ENABLE ROW LEVEL SECURITY;

-- Anyone can view theaters
CREATE POLICY "Anyone can view theaters"
ON public.theaters FOR SELECT
USING (true);

-- Anyone can view showtimes
CREATE POLICY "Anyone can view showtimes"
ON public.showtimes FOR SELECT
USING (true);

-- Add theater_id to bookings table
ALTER TABLE public.bookings ADD COLUMN theater_id UUID REFERENCES public.theaters(id);

-- Create indexes for better query performance
CREATE INDEX idx_showtimes_movie_id ON public.showtimes(movie_id);
CREATE INDEX idx_showtimes_theater_id ON public.showtimes(theater_id);

-- Insert sample theaters
INSERT INTO public.theaters (name, location, city, facilities) VALUES
('PVR Cinemas - Phoenix', 'Phoenix Mall, Lower Parel', 'Mumbai', ARRAY['Dolby Atmos', 'IMAX', 'Recliner Seats', 'F&B']),
('INOX - R City', 'R City Mall, Ghatkopar', 'Mumbai', ARRAY['Dolby Atmos', '4DX', 'Premium Lounge']),
('Cinepolis - Viviana', 'Viviana Mall, Thane', 'Mumbai', ARRAY['VIP Seats', 'Dolby 7.1', 'F&B']),
('PVR ICON - Oberoi Mall', 'Oberoi Mall, Goregaon', 'Mumbai', ARRAY['IMAX', 'Recliner Seats', 'Dolby Atmos']),
('Carnival Cinemas - IMAX', 'Wadala, Mumbai', 'Mumbai', ARRAY['IMAX', '3D', 'Premium Seating']);

-- Insert sample showtimes for each movie and theater combination
DO $$
DECLARE
  movie_rec RECORD;
  theater_rec RECORD;
  base_price DECIMAL;
  times TIME[] := ARRAY['10:00', '13:30', '17:00', '20:30', '23:00']::TIME[];
  t TIME;
BEGIN
  FOR movie_rec IN SELECT id, price FROM public.movies WHERE is_now_showing = true LOOP
    base_price := COALESCE(movie_rec.price, 250);
    FOR theater_rec IN SELECT id FROM public.theaters LOOP
      FOREACH t IN ARRAY times LOOP
        INSERT INTO public.showtimes (movie_id, theater_id, show_time, price, available_seats, screen_number)
        VALUES (
          movie_rec.id, 
          theater_rec.id, 
          t, 
          base_price + (RANDOM() * 50)::INTEGER,
          50 + (RANDOM() * 100)::INTEGER,
          1 + (RANDOM() * 3)::INTEGER
        );
      END LOOP;
    END LOOP;
  END LOOP;
END $$;