import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/Header";
import AnimeCard from "@/components/AnimeCard";
import GenreFilter from "@/components/GenreFilter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LayoutGrid, List, TrendingUp } from "lucide-react";
import type { Anime } from "@shared/schema";

export default function Home() {
  const [selectedGenre, setSelectedGenre] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("popularity");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: allAnime = [], isLoading } = useQuery<Anime[]>({
    queryKey: ["/api/anime", selectedGenre, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedGenre) params.append("genre", selectedGenre);
      if (searchQuery) params.append("search", searchQuery);
      
      const response = await fetch(`/api/anime?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch anime");
      return response.json();
    },
  });

  const { data: trendingAnime = [] } = useQuery<Anime[]>({
    queryKey: ["/api/anime/trending"],
    queryFn: async () => {
      const response = await fetch("/api/anime?limit=10");
      if (!response.ok) throw new Error("Failed to fetch trending anime");
      return response.json();
    },
  });

  const genres = ["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Romance", "Sci-Fi", "Thriller"];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-space via-dark-purple to-gray-900">
        <Header onSearch={setSearchQuery} />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-white text-xl">Loading anime collection...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-space via-dark-purple to-gray-900">
      <Header onSearch={setSearchQuery} />

      {/* Hero Section */}
      {!searchQuery && trendingAnime.length > 0 && (
        <section className="relative min-h-[70vh] flex items-center overflow-hidden">
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `linear-gradient(rgba(15, 20, 25, 0.7), rgba(26, 22, 37, 0.8)), url('${trendingAnime[0].backgroundUrl || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080'}')`
            }}
          />
          
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-2xl">
              <div className="animate-slide-up">
                <span className="inline-block px-3 py-1 text-sm font-medium bg-gradient-to-r from-electric-purple to-vibrant-pink rounded-full text-white mb-4">
                  Featured Anime
                </span>
                <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight text-white" data-testid="text-featured-title">
                  {trendingAnime[0].title}
                </h1>
                <p className="text-xl text-gray-300 mb-8 leading-relaxed" data-testid="text-featured-description">
                  {trendingAnime[0].description}
                </p>
                
                <div className="flex flex-wrap items-center gap-4 mb-8">
                  <div className="flex items-center space-x-4 text-sm text-gray-300">
                    <span className="flex items-center space-x-1">
                      <i className="fas fa-star text-yellow-400"></i>
                      <span data-testid="text-featured-rating">{trendingAnime[0].rating}</span>
                    </span>
                    <span data-testid="text-featured-year">{trendingAnime[0].year}</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      trendingAnime[0].status === 'completed' ? 'bg-green-600/20 text-green-400' : 'bg-orange-600/20 text-orange-400'
                    }`}>
                      {trendingAnime[0].status?.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button 
                    size="lg"
                    className="bg-gradient-to-r from-electric-purple to-vibrant-pink hover:from-electric-purple/80 hover:to-vibrant-pink/80 transform hover:scale-105 transition-all duration-300"
                    data-testid="button-watch-now"
                  >
                    <i className="fas fa-play mr-2"></i>
                    Watch Now
                  </Button>
                  <Button 
                    variant="outline"
                    size="lg"
                    className="bg-gray-800/80 hover:bg-gray-700/80 border-gray-600 hover:border-electric-purple"
                    data-testid="button-add-to-list"
                  >
                    <i className="fas fa-plus mr-2"></i>
                    My List
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        
        {/* Genre Filters */}
        <section className="animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Browse by Genre</h2>
          </div>
          <GenreFilter 
            genres={genres}
            selectedGenre={selectedGenre}
            onGenreSelect={setSelectedGenre}
          />
        </section>

        {/* Trending Section */}
        {!searchQuery && trendingAnime.length > 0 && (
          <section className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <TrendingUp className="h-6 w-6 mr-2 text-electric-purple" />
                Trending Now
              </h2>
            </div>
            
            <div className="flex space-x-6 overflow-x-auto pb-4 scrollbar-hide">
              {trendingAnime.slice(0, 6).map((anime) => (
                <div key={anime.id} className="flex-shrink-0 w-80">
                  <AnimeCard anime={anime} variant="featured" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* All Anime Section */}
        <section className="animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">
              {searchQuery ? `Search Results for "${searchQuery}"` : selectedGenre ? `${selectedGenre} Anime` : "All Anime Series"}
            </h2>
            <div className="flex items-center space-x-4">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48 bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="popularity">Sort by Popularity</SelectItem>
                  <SelectItem value="rating">Sort by Rating</SelectItem>
                  <SelectItem value="year">Sort by Year</SelectItem>
                  <SelectItem value="name">Sort by Name</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center space-x-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className={viewMode === 'grid' ? 'bg-electric-purple' : 'bg-gray-800 border-gray-700'}
                  data-testid="button-grid-view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={viewMode === 'list' ? 'bg-electric-purple' : 'bg-gray-800 border-gray-700'}
                  data-testid="button-list-view"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          
          {allAnime.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-lg">
                {searchQuery ? "No anime found matching your search." : "No anime available."}
              </div>
            </div>
          ) : (
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' 
                : 'grid-cols-1'
            }`}>
              {allAnime.map((anime) => (
                <AnimeCard 
                  key={anime.id} 
                  anime={anime} 
                  variant={viewMode === 'grid' ? 'card' : 'list'}
                />
              ))}
            </div>
          )}

          {allAnime.length > 0 && (
            <div className="flex justify-center mt-12">
              <Button 
                className="bg-gradient-to-r from-electric-purple to-vibrant-pink hover:from-electric-purple/80 hover:to-vibrant-pink/80 transform hover:scale-105 transition-all duration-300"
                data-testid="button-load-more"
              >
                Load More Anime
              </Button>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
