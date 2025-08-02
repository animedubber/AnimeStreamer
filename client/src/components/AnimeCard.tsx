import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Play, Plus, Star, Calendar } from "lucide-react";
import type { Anime } from "@shared/schema";

interface AnimeCardProps {
  anime: Anime;
  variant?: "card" | "featured" | "list";
}

export default function AnimeCard({ anime, variant = "card" }: AnimeCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const addToWatchlistMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/watchlist", { animeId: anime.id });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Added to watchlist",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add to watchlist",
        variant: "destructive",
      });
    },
  });

  const handleAddToWatchlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to add to watchlist",
        variant: "destructive",
      });
      return;
    }
    addToWatchlistMutation.mutate();
  };

  if (variant === "featured") {
    return (
      <Link href={`/anime/${anime.id}`}>
        <div className="group cursor-pointer" data-testid={`anime-card-featured-${anime.id}`}>
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-t from-black/60 to-transparent">
            <img 
              src={anime.posterUrl || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=320&h=450'} 
              alt={`${anime.title} poster`} 
              className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="absolute top-4 left-4">
              <span className={`px-2 py-1 text-white text-xs font-bold rounded ${
                anime.status === 'ongoing' ? 'bg-orange-600/90' : 
                anime.status === 'completed' ? 'bg-green-600/90' : 'bg-blue-600/90'
              }`}>
                {anime.status?.toUpperCase()}
              </span>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
              <h3 className="text-xl font-bold mb-2 text-white" data-testid={`text-anime-title-${anime.id}`}>
                {anime.title}
              </h3>
              <p className="text-gray-300 text-sm mb-3 line-clamp-2" data-testid={`text-anime-description-${anime.id}`}>
                {anime.description}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm text-gray-300">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span data-testid={`text-anime-rating-${anime.id}`}>{anime.rating || "N/A"}</span>
                  <span data-testid={`text-anime-year-${anime.id}`}>{anime.year}</span>
                </div>
                <Button 
                  size="sm"
                  className="w-10 h-10 bg-electric-purple hover:bg-vibrant-pink rounded-full flex items-center justify-center transition-colors duration-200 opacity-0 group-hover:opacity-100"
                  data-testid={`button-play-${anime.id}`}
                >
                  <Play className="h-4 w-4 text-white" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "list") {
    return (
      <Link href={`/anime/${anime.id}`}>
        <div className="group cursor-pointer bg-gray-800/30 rounded-lg p-4 hover:bg-gray-700/30 transition-colors duration-200" data-testid={`anime-card-list-${anime.id}`}>
          <div className="flex items-center space-x-4">
            <img 
              src={anime.posterUrl || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=120'} 
              alt={`${anime.title} poster`} 
              className="w-16 h-24 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white mb-1" data-testid={`text-anime-title-${anime.id}`}>
                {anime.title}
              </h3>
              <p className="text-gray-300 text-sm mb-2 line-clamp-2" data-testid={`text-anime-description-${anime.id}`}>
                {anime.description}
              </p>
              <div className="flex items-center space-x-4 text-sm text-gray-400">
                <div className="flex items-center space-x-1">
                  <Star className="h-3 w-3 text-yellow-400 fill-current" />
                  <span data-testid={`text-anime-rating-${anime.id}`}>{anime.rating || "N/A"}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="h-3 w-3" />
                  <span data-testid={`text-anime-year-${anime.id}`}>{anime.year}</span>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  anime.status === 'ongoing' ? 'bg-orange-600/20 text-orange-400' : 
                  anime.status === 'completed' ? 'bg-green-600/20 text-green-400' : 'bg-blue-600/20 text-blue-400'
                }`}>
                  {anime.status?.toUpperCase()}
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddToWatchlist}
                disabled={addToWatchlistMutation.isPending}
                className="bg-gray-800 border-gray-700 hover:border-electric-purple"
                data-testid={`button-add-watchlist-${anime.id}`}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button 
                size="sm"
                className="bg-electric-purple hover:bg-vibrant-pink"
                data-testid={`button-play-${anime.id}`}
              >
                <Play className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // Default card variant
  return (
    <Link href={`/anime/${anime.id}`}>
      <div className="group cursor-pointer transform hover:scale-105 transition-all duration-300" data-testid={`anime-card-${anime.id}`}>
        <div className="relative overflow-hidden rounded-lg shadow-lg">
          <img 
            src={anime.posterUrl || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=450'} 
            alt={`${anime.title} poster`} 
            className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="absolute top-3 left-3">
            <span className={`px-2 py-1 text-white text-xs font-bold rounded ${
              anime.status === 'ongoing' ? 'bg-orange-600/90' : 
              anime.status === 'completed' ? 'bg-green-600/90' : 'bg-blue-600/90'
            }`}>
              {anime.status?.toUpperCase()}
            </span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="text-lg font-bold mb-1 text-white" data-testid={`text-anime-title-${anime.id}`}>
              {anime.title}
            </h3>
            <div className="flex items-center justify-between text-sm text-gray-300">
              <div className="flex items-center space-x-1">
                <Star className="h-3 w-3 text-yellow-400 fill-current" />
                <span data-testid={`text-anime-rating-${anime.id}`}>{anime.rating || "N/A"}</span>
              </div>
              <span data-testid={`text-anime-year-${anime.id}`}>{anime.year}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
