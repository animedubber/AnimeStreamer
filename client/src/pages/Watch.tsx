import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/Header";
import VideoPlayer from "@/components/VideoPlayer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus, Share } from "lucide-react";
import { Link } from "wouter";
import type { Episode, Anime } from "@shared/schema";

export default function Watch() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: episode, isLoading: episodeLoading, error } = useQuery<Episode>({
    queryKey: ["/api/episodes", id],
    enabled: !!id && isAuthenticated,
    retry: false,
  });

  const { data: anime } = useQuery<Anime>({
    queryKey: ["/api/anime", episode?.animeId],
    enabled: !!episode?.animeId,
  });

  const { data: allEpisodes = [] } = useQuery<Episode[]>({
    queryKey: ["/api/anime", episode?.animeId, "episodes"],
    enabled: !!episode?.animeId,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [error, toast]);

  if (isLoading || episodeLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-space via-dark-purple to-gray-900">
        <Header onSearch={() => {}} />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-white text-xl">Loading episode...</div>
        </div>
      </div>
    );
  }

  if (!episode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-space via-dark-purple to-gray-900">
        <Header onSearch={() => {}} />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="text-white text-xl mb-4">Episode not found</div>
            <Link href="/">
              <Button variant="outline" className="bg-gray-800 border-gray-700">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-space via-dark-purple to-gray-900">
      <Header onSearch={() => {}} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/">
            <Button variant="outline" className="bg-gray-800/50 border-gray-700 backdrop-blur-sm" data-testid="button-back-home">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <div className="flex items-center space-x-3">
            <Button variant="outline" className="bg-gray-800/50 border-gray-700 backdrop-blur-sm" data-testid="button-add-watchlist">
              <Plus className="h-4 w-4 mr-2" />
              Add to Watchlist
            </Button>
            <Button variant="outline" className="bg-gray-800/50 border-gray-700 backdrop-blur-sm" data-testid="button-share">
              <Share className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>
        </div>

        {/* Episode Info */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2" data-testid="text-episode-title">
            {anime?.title} - Episode {episode.episodeNumber}
            {episode.title && `: ${episode.title}`}
          </h1>
          {episode.description && (
            <p className="text-gray-300 text-lg" data-testid="text-episode-description">
              {episode.description}
            </p>
          )}
        </div>

        {/* Video Player */}
        <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-800 mb-8">
          <VideoPlayer 
            episode={episode} 
            anime={anime}
            episodes={allEpisodes}
          />
        </div>

        {/* Episode List */}
        {allEpisodes.length > 0 && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-6">All Episodes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
              {allEpisodes.map((ep) => (
                <Link key={ep.id} href={`/watch/${ep.id}`}>
                  <div 
                    className={`flex items-center space-x-4 p-4 rounded-lg transition-colors duration-200 cursor-pointer ${
                      ep.id === episode.id 
                        ? 'bg-electric-purple/20 border border-electric-purple' 
                        : 'bg-gray-800/50 hover:bg-gray-700/50'
                    }`}
                    data-testid={`episode-${ep.episodeNumber}`}
                  >
                    <img 
                      src={ep.thumbnailUrl || anime?.posterUrl || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=60'} 
                      alt={`Episode ${ep.episodeNumber} thumbnail`} 
                      className="w-16 h-12 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm text-white">
                        Episode {ep.episodeNumber}
                        {ep.title && `: ${ep.title}`}
                      </h4>
                      {ep.duration && (
                        <p className="text-xs text-gray-400">
                          {Math.floor(ep.duration / 60)} min
                        </p>
                      )}
                    </div>
                    {ep.id === episode.id ? (
                      <div className="w-2 h-2 bg-electric-purple rounded-full" />
                    ) : (
                      <i className="fas fa-play text-electric-purple"></i>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
