import { useState } from "react";

const genres = [
  { id: "all", name: "All", icon: "🎬" },
  { id: "action", name: "Action", icon: "💥" },
  { id: "comedy", name: "Comedy", icon: "😂" },
  { id: "drama", name: "Drama", icon: "🎭" },
  { id: "horror", name: "Horror", icon: "👻" },
  { id: "romance", name: "Romance", icon: "❤️" },
  { id: "scifi", name: "Sci-Fi", icon: "🚀" },
  { id: "thriller", name: "Thriller", icon: "🔪" },
];

const GenreFilter = () => {
  const [activeGenre, setActiveGenre] = useState("all");

  return (
    <section className="py-8 border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {genres.map((genre) => (
            <button
              key={genre.id}
              onClick={() => setActiveGenre(genre.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full whitespace-nowrap font-medium transition-all ${
                activeGenre === genre.id
                  ? "bg-primary text-primary-foreground shadow-lg"
                  : "bg-secondary text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span>{genre.icon}</span>
              {genre.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GenreFilter;