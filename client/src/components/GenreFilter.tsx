import { Button } from "@/components/ui/button";

interface GenreFilterProps {
  genres: string[];
  selectedGenre: string;
  onGenreSelect: (genre: string) => void;
}

export default function GenreFilter({ genres, selectedGenre, onGenreSelect }: GenreFilterProps) {
  return (
    <div className="flex space-x-4 overflow-x-auto pb-4 scrollbar-hide">
      <Button
        variant={selectedGenre === "" ? "default" : "outline"}
        onClick={() => onGenreSelect("")}
        className={`flex-shrink-0 px-6 py-3 rounded-lg font-medium transition-all duration-300 border whitespace-nowrap ${
          selectedGenre === "" 
            ? 'bg-gradient-to-r from-electric-purple/30 to-vibrant-pink/30 border-electric-purple text-white' 
            : 'bg-gradient-to-r from-gray-800 to-gray-700 hover:from-electric-purple/20 hover:to-vibrant-pink/20 border-gray-600 hover:border-electric-purple text-white'
        }`}
        data-testid="genre-filter-all"
      >
        All Genres
      </Button>
      
      {genres.map((genre) => (
        <Button
          key={genre}
          variant={selectedGenre === genre ? "default" : "outline"}
          onClick={() => onGenreSelect(genre)}
          className={`flex-shrink-0 px-6 py-3 rounded-lg font-medium transition-all duration-300 border whitespace-nowrap ${
            selectedGenre === genre 
              ? 'bg-gradient-to-r from-electric-purple/30 to-vibrant-pink/30 border-electric-purple text-white' 
              : 'bg-gradient-to-r from-gray-800 to-gray-700 hover:from-electric-purple/20 hover:to-vibrant-pink/20 border-gray-600 hover:border-electric-purple text-white'
          }`}
          data-testid={`genre-filter-${genre.toLowerCase()}`}
        >
          {genre}
        </Button>
      ))}
    </div>
  );
}
