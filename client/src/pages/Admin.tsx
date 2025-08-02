import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Settings, Activity } from "lucide-react";
import type { User, Anime } from "@shared/schema";

export default function Admin() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [uploadForm, setUploadForm] = useState({
    animeId: "",
    episodeNumber: "",
    season: "1",
    title: "",
    description: "",
  });
  const [animeForm, setAnimeForm] = useState({
    title: "",
    description: "",
    year: "",
    status: "ongoing",
    genres: "Action",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Redirect to home if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user?.isAdmin)) {
      toast({
        title: "Unauthorized",
        description: "Admin access required. Redirecting to login...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: allAnime = [] } = useQuery<Anime[]>({
    queryKey: ["/api/anime"],
    enabled: isAuthenticated && user?.isAdmin,
  });

  const createAnimeMutation = useMutation({
    mutationFn: async (data: typeof animeForm) => {
      const animeData = {
        ...data,
        year: parseInt(data.year),
        genres: [data.genres],
      };
      await apiRequest("POST", "/api/anime", animeData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Anime series created successfully",
      });
      setAnimeForm({
        title: "",
        description: "",
        year: "",
        status: "ongoing",
        genres: "Action",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/anime"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({
        title: "Error",
        description: "Failed to create anime series",
        variant: "destructive",
      });
    },
  });

  const uploadEpisodeMutation = useMutation({
    mutationFn: async (data: typeof uploadForm & { file: File }) => {
      const formData = new FormData();
      formData.append("video", data.file);
      formData.append("animeId", data.animeId);
      formData.append("episodeNumber", data.episodeNumber);
      formData.append("season", data.season);
      formData.append("title", data.title);
      formData.append("description", data.description);

      const response = await fetch("/api/episodes", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`${response.status}: ${text}`);
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Episode uploaded successfully",
      });
      setUploadForm({
        animeId: "",
        episodeNumber: "",
        season: "1",
        title: "",
        description: "",
      });
      setSelectedFile(null);
      queryClient.invalidateQueries({ queryKey: ["/api/anime"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({
        title: "Error",
        description: "Failed to upload episode",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-space via-dark-purple to-gray-900">
        <Header onSearch={() => {}} />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-white text-xl">Loading admin panel...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user?.isAdmin) {
    return null; // Will redirect via useEffect
  }

  const handleAnimeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!animeForm.title || !animeForm.year) {
      toast({
        title: "Error",
        description: "Please fill in required fields",
        variant: "destructive",
      });
      return;
    }
    createAnimeMutation.mutate(animeForm);
  };

  const handleEpisodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.animeId || !uploadForm.episodeNumber || !selectedFile) {
      toast({
        title: "Error",
        description: "Please fill in all required fields and select a video file",
        variant: "destructive",
      });
      return;
    }
    uploadEpisodeMutation.mutate({ ...uploadForm, file: selectedFile });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const genres = ["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Romance", "Sci-Fi", "Thriller"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-space via-dark-purple to-gray-900">
      <Header onSearch={() => {}} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Admin Panel</h1>
            <p className="text-gray-300">Manage anime content and uploads</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className="px-3 py-1 bg-green-600/20 text-green-400 rounded-full text-sm font-medium">
              Admin Access
            </span>
            <Button variant="outline" className="bg-gray-800 border-gray-700" data-testid="button-admin-settings">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Create Anime Series */}
          <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white">Create New Anime Series</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAnimeSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Anime Title *
                  </label>
                  <Input
                    type="text"
                    placeholder="Enter anime title..."
                    value={animeForm.title}
                    onChange={(e) => setAnimeForm(prev => ({ ...prev, title: e.target.value }))}
                    className="bg-gray-900/50 border-gray-600 text-white"
                    data-testid="input-anime-title"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Year *
                    </label>
                    <Input
                      type="number"
                      placeholder="2024"
                      value={animeForm.year}
                      onChange={(e) => setAnimeForm(prev => ({ ...prev, year: e.target.value }))}
                      className="bg-gray-900/50 border-gray-600 text-white"
                      data-testid="input-anime-year"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Status
                    </label>
                    <Select value={animeForm.status} onValueChange={(value) => setAnimeForm(prev => ({ ...prev, status: value }))}>
                      <SelectTrigger className="bg-gray-900/50 border-gray-600 text-white" data-testid="select-anime-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="ongoing">Ongoing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Genre
                  </label>
                  <Select value={animeForm.genres} onValueChange={(value) => setAnimeForm(prev => ({ ...prev, genres: value }))}>
                    <SelectTrigger className="bg-gray-900/50 border-gray-600 text-white" data-testid="select-anime-genre">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      {genres.map(genre => (
                        <SelectItem key={genre} value={genre}>{genre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description
                  </label>
                  <Textarea
                    rows={3}
                    placeholder="Anime description..."
                    value={animeForm.description}
                    onChange={(e) => setAnimeForm(prev => ({ ...prev, description: e.target.value }))}
                    className="bg-gray-900/50 border-gray-600 text-white resize-none"
                    data-testid="textarea-anime-description"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={createAnimeMutation.isPending}
                  className="w-full bg-gradient-to-r from-electric-purple to-vibrant-pink hover:from-electric-purple/80 hover:to-vibrant-pink/80"
                  data-testid="button-create-anime"
                >
                  {createAnimeMutation.isPending ? "Creating..." : "Create Anime Series"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Upload Episode */}
          <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white">Upload New Episode</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleEpisodeSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Anime Series *
                  </label>
                  <Select value={uploadForm.animeId} onValueChange={(value) => setUploadForm(prev => ({ ...prev, animeId: value }))}>
                    <SelectTrigger className="bg-gray-900/50 border-gray-600 text-white" data-testid="select-episode-anime">
                      <SelectValue placeholder="Select anime series..." />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      {allAnime.map(anime => (
                        <SelectItem key={anime.id} value={anime.id}>{anime.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Episode Number *
                    </label>
                    <Input
                      type="number"
                      placeholder="1"
                      value={uploadForm.episodeNumber}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, episodeNumber: e.target.value }))}
                      className="bg-gray-900/50 border-gray-600 text-white"
                      data-testid="input-episode-number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Season
                    </label>
                    <Input
                      type="number"
                      placeholder="1"
                      value={uploadForm.season}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, season: e.target.value }))}
                      className="bg-gray-900/50 border-gray-600 text-white"
                      data-testid="input-episode-season"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Episode Title
                  </label>
                  <Input
                    type="text"
                    placeholder="Episode title..."
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, title: e.target.value }))}
                    className="bg-gray-900/50 border-gray-600 text-white"
                    data-testid="input-episode-title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description
                  </label>
                  <Textarea
                    rows={3}
                    placeholder="Episode description..."
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                    className="bg-gray-900/50 border-gray-600 text-white resize-none"
                    data-testid="textarea-episode-description"
                  />
                </div>

                {/* File Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Video File *
                  </label>
                  <div className="border-2 border-dashed border-gray-600 rounded-xl p-6 text-center hover:border-electric-purple transition-colors duration-300">
                    <input
                      type="file"
                      accept=".mp4,.avi,.mkv"
                      onChange={handleFileChange}
                      className="hidden"
                      id="video-upload"
                      data-testid="input-video-file"
                    />
                    <label htmlFor="video-upload" className="cursor-pointer">
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-electric-purple/20 rounded-full flex items-center justify-center mx-auto">
                          <Upload className="text-electric-purple text-2xl" />
                        </div>
                        <div>
                          <p className="text-lg font-medium text-white mb-1">
                            {selectedFile ? selectedFile.name : "Drop video file here"}
                          </p>
                          <p className="text-sm text-gray-400">or click to browse</p>
                        </div>
                        <p className="text-xs text-gray-500">Supported formats: MP4, AVI, MKV (Max 2GB)</p>
                      </div>
                    </label>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={uploadEpisodeMutation.isPending}
                  className="w-full bg-gradient-to-r from-electric-purple to-vibrant-pink hover:from-electric-purple/80 hover:to-vibrant-pink/80"
                  data-testid="button-upload-episode"
                >
                  {uploadEpisodeMutation.isPending ? "Uploading..." : "Upload Episode"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-electric-purple mb-2" data-testid="text-total-anime">
                {allAnime.length}
              </div>
              <div className="text-sm text-gray-400">Total Anime Series</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-vibrant-pink mb-2" data-testid="text-total-episodes">
                -
              </div>
              <div className="text-sm text-gray-400">Total Episodes</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-lg font-medium text-white">System Online</span>
              </div>
              <div className="text-sm text-gray-400">Upload System Status</div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
