import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface SeatSelectionProps {
  maxSeats: number;
  onSeatsSelected: (seats: string[]) => void;
  screenNumber?: number | null;
}

interface Seat {
  id: string;
  row: string;
  number: number;
  isAvailable: boolean;
}

// Generate theater layout with some seats randomly marked as filled
const generateSeats = (screenNumber: number): Seat[] => {
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const seatsPerRow = 12;
  const seats: Seat[] = [];

  // Use screen number as seed for consistent "random" filled seats
  const filledSeatIndices = new Set<string>();
  const totalSeats = rows.length * seatsPerRow;
  const filledCount = Math.floor(totalSeats * 0.3); // 30% seats filled

  // Generate deterministic "random" filled seats based on screen number
  for (let i = 0; i < filledCount; i++) {
    const rowIndex = (screenNumber * 7 + i * 13) % rows.length;
    const seatNum = ((screenNumber * 11 + i * 17) % seatsPerRow) + 1;
    filledSeatIndices.add(`${rows[rowIndex]}${seatNum}`);
  }

  rows.forEach((row) => {
    for (let num = 1; num <= seatsPerRow; num++) {
      const seatId = `${row}${num}`;
      seats.push({
        id: seatId,
        row,
        number: num,
        isAvailable: !filledSeatIndices.has(seatId),
      });
    }
  });

  return seats;
};

const SeatSelection = ({ maxSeats, onSeatsSelected, screenNumber = 1 }: SeatSelectionProps) => {
  const [seats] = useState<Seat[]>(() => generateSeats(screenNumber || 1));
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  // Group seats by row
  const seatsByRow = seats.reduce((acc, seat) => {
    if (!acc[seat.row]) {
      acc[seat.row] = [];
    }
    acc[seat.row].push(seat);
    return acc;
  }, {} as Record<string, Seat[]>);

  const rows = Object.keys(seatsByRow).sort();

  const handleSeatClick = (seat: Seat) => {
    if (!seat.isAvailable) return;

    setSelectedSeats((prev) => {
      if (prev.includes(seat.id)) {
        // Deselect
        return prev.filter((id) => id !== seat.id);
      } else if (prev.length < maxSeats) {
        // Select if under limit
        return [...prev, seat.id];
      }
      return prev;
    });
  };

  useEffect(() => {
    onSeatsSelected(selectedSeats);
  }, [selectedSeats, onSeatsSelected]);

  return (
    <div className="space-y-6">
      {/* Screen indicator */}
      <div className="text-center">
        <div className="mx-auto w-3/4 h-2 bg-primary/60 rounded-t-full mb-1" />
        <p className="text-xs text-muted-foreground uppercase tracking-wider">Screen</p>
      </div>

      {/* Seat grid */}
      <div className="flex flex-col items-center gap-2 overflow-x-auto py-4">
        {rows.map((row) => (
          <div key={row} className="flex items-center gap-1">
            {/* Row label */}
            <span className="w-6 text-xs font-medium text-muted-foreground text-center">
              {row}
            </span>

            {/* Seats in this row */}
            <div className="flex gap-1">
              {seatsByRow[row].map((seat) => {
                const isSelected = selectedSeats.includes(seat.id);
                const isAvailable = seat.isAvailable;

                return (
                  <button
                    key={seat.id}
                    onClick={() => handleSeatClick(seat)}
                    disabled={!isAvailable}
                    className={cn(
                      "w-7 h-7 sm:w-8 sm:h-8 rounded-t-lg text-xs font-medium transition-all duration-200",
                      "flex items-center justify-center",
                      !isAvailable && [
                        "bg-muted/50 text-muted-foreground/50 cursor-not-allowed",
                        "border border-muted",
                      ],
                      isAvailable && !isSelected && [
                        "border-2 border-green-500 text-green-500",
                        "hover:bg-green-500/20 cursor-pointer",
                      ],
                      isSelected && [
                        "bg-green-500 text-white border-2 border-green-600",
                        "shadow-lg shadow-green-500/30",
                      ]
                    )}
                    title={isAvailable ? `Seat ${seat.id}` : "Seat unavailable"}
                  >
                    {seat.number}
                  </button>
                );
              })}
            </div>

            {/* Row label (right side) */}
            <span className="w-6 text-xs font-medium text-muted-foreground text-center">
              {row}
            </span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-t-md border-2 border-green-500" />
          <span className="text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-t-md bg-green-500 border-2 border-green-600" />
          <span className="text-muted-foreground">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-t-md bg-muted/50 border border-muted" />
          <span className="text-muted-foreground">Filled</span>
        </div>
      </div>

      {/* Selection status */}
      <div className="text-center p-3 bg-secondary/50 rounded-lg border border-border">
        <p className="text-sm text-muted-foreground">
          Selected: <span className="text-foreground font-semibold">{selectedSeats.length}</span> of{" "}
          <span className="text-foreground font-semibold">{maxSeats}</span> seats
        </p>
        {selectedSeats.length > 0 && (
          <p className="text-sm text-green-500 mt-1 font-medium">
            Seats: {selectedSeats.sort().join(", ")}
          </p>
        )}
      </div>
    </div>
  );
};

export default SeatSelection;
