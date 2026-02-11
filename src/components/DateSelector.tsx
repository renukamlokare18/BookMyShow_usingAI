import { useRef } from "react";
import { format, addDays } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DateSelectorProps {
  selectedDate: string;
  onDateSelect: (date: string) => void;
  daysToShow?: number;
}

const DateSelector = ({ selectedDate, onDateSelect, daysToShow = 7 }: DateSelectorProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const dates = Array.from({ length: daysToShow }, (_, i) => {
    const date = addDays(new Date(), i);
    return {
      value: format(date, "yyyy-MM-dd"),
      dayName: format(date, "EEE"),
      dayNumber: format(date, "d"),
      month: format(date, "MMM"),
      isToday: i === 0,
    };
  });

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="relative">
      {/* Scroll Buttons */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 bg-background/80 backdrop-blur-sm shadow-md hover:bg-background"
        onClick={() => scroll("left")}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 bg-background/80 backdrop-blur-sm shadow-md hover:bg-background"
        onClick={() => scroll("right")}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      {/* Scrollable Date Container */}
      <div
        ref={scrollContainerRef}
        className="flex gap-2 overflow-x-auto scrollbar-hide px-10 py-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {dates.map((date) => (
          <button
            key={date.value}
            onClick={() => onDateSelect(date.value)}
            className={cn(
              "flex flex-col items-center justify-center min-w-[70px] h-[80px] rounded-xl border-2 transition-all duration-200",
              selectedDate === date.value
                ? "border-primary bg-primary text-primary-foreground shadow-lg scale-105"
                : "border-border bg-card hover:border-primary/50 hover:bg-secondary"
            )}
          >
            <span className={cn(
              "text-xs font-medium uppercase",
              selectedDate === date.value ? "text-primary-foreground" : "text-muted-foreground"
            )}>
              {date.isToday ? "Today" : date.dayName}
            </span>
            <span className={cn(
              "text-2xl font-bold",
              selectedDate === date.value ? "text-primary-foreground" : "text-foreground"
            )}>
              {date.dayNumber}
            </span>
            <span className={cn(
              "text-xs",
              selectedDate === date.value ? "text-primary-foreground/80" : "text-muted-foreground"
            )}>
              {date.month}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default DateSelector;
