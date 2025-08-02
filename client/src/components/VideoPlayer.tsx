import { useRef, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Play, Pause, Volume2, VolumeX, Maximize, Settings, SkipBack, SkipForward } from "lucide-react";
import type { Episode, Anime } from "@shared/schema";

interface VideoPlayerProps {
  episode: Episode;
  anime?: Anime;
  episodes?: Episode[];
}

export default function VideoPlayer({ episode, anime, episodes = [] }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { user } = useAuth();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  const updateProgressMutation = useMutation({
    mutationFn: async (progress: number) => {
      await apiRequest("POST", "/api/watch-progress", {
        episodeId: episode.id,
        progress,
      });
    },
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      
      // Update progress every 30 seconds
      if (Math.floor(video.currentTime) % 30 === 0) {
        updateProgressMutation.mutate(Math.floor(video.currentTime));
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
    };
  }, [episode.id, updateProgressMutation]);

  // Security measures to prevent downloading/tampering
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable common developer shortcuts
      if (
        (e.ctrlKey && (e.key === 'u' || e.key === 'U')) || // View source
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i')) || // Dev tools
        e.key === 'F12' // Dev tools
      ) {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const newVolume = parseFloat(e.target.value);
    video.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const newTime = (parseFloat(e.target.value) * duration) / 100;
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const toggleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      video.requestFullscreen();
    }
  };

  const skip = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = Math.max(0, Math.min(duration, video.currentTime + seconds));
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const currentEpisodeIndex = episodes.findIndex(ep => ep.id === episode.id);
  const previousEpisode = currentEpisodeIndex > 0 ? episodes[currentEpisodeIndex - 1] : null;
  const nextEpisode = currentEpisodeIndex < episodes.length - 1 ? episodes[currentEpisodeIndex + 1] : null;

  return (
    <div className="relative bg-black rounded-xl overflow-hidden shadow-2xl">
      {/* Video Element */}
      <video 
        ref={videoRef}
        className="w-full aspect-video"
        preload="metadata"
        onContextMenu={(e) => e.preventDefault()}
        data-testid="video-player"
      >
        {/* In production, this would be a secure streaming URL */}
        <source src={episode.videoUrl || "#"} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      
      {/* Custom Controls Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6">
        {/* Progress Bar */}
        <div className="mb-4">
          <input
            type="range"
            min="0"
            max="100"
            value={duration ? (currentTime / duration) * 100 : 0}
            onChange={handleSeek}
            className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
            data-testid="video-progress"
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Previous Episode */}
            {previousEpisode && (
              <Link href={`/watch/${previousEpisode.id}`}>
                <Button variant="ghost" size="sm" className="text-white hover:text-electric-purple" data-testid="button-previous-episode">
                  <SkipBack className="h-5 w-5" />
                </Button>
              </Link>
            )}
            
            {/* Play/Pause */}
            <Button 
              onClick={togglePlay}
              className="w-12 h-12 bg-electric-purple hover:bg-vibrant-pink rounded-full flex items-center justify-center transition-colors duration-200"
              data-testid="button-play-pause"
            >
              {isPlaying ? <Pause className="h-5 w-5 text-white" /> : <Play className="h-5 w-5 text-white" />}
            </Button>
            
            {/* Next Episode */}
            {nextEpisode && (
              <Link href={`/watch/${nextEpisode.id}`}>
                <Button variant="ghost" size="sm" className="text-white hover:text-electric-purple" data-testid="button-next-episode">
                  <SkipForward className="h-5 w-5" />
                </Button>
              </Link>
            )}

            {/* Skip Buttons */}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => skip(-10)}
              className="text-white hover:text-electric-purple text-xs"
              data-testid="button-skip-back"
            >
              -10s
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => skip(10)}
              className="text-white hover:text-electric-purple text-xs"
              data-testid="button-skip-forward"
            >
              +10s
            </Button>

            {/* Volume Controls */}
            <div className="flex items-center space-x-2">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={toggleMute}
                className="text-white hover:text-electric-purple"
                data-testid="button-mute"
              >
                {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                data-testid="volume-slider"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Time Display */}
            <span className="text-sm text-gray-300" data-testid="time-display">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
            
            {/* Settings */}
            <Button variant="ghost" size="sm" className="text-white hover:text-electric-purple" data-testid="button-settings">
              <Settings className="h-4 w-4" />
            </Button>
            
            {/* Fullscreen */}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={toggleFullscreen}
              className="text-white hover:text-electric-purple"
              data-testid="button-fullscreen"
            >
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      
      {/* Security watermark overlay */}
      <div className="absolute top-4 right-4 text-white/20 text-xs font-mono select-none pointer-events-none" data-testid="security-watermark">
        {user?.id ? `USER_${user.id}` : 'GUEST'} • SECURE_STREAM
      </div>

      {/* Loading/Error State */}
      {!episode.videoUrl && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
          <div className="text-center">
            <div className="text-white text-lg mb-2">Video not available</div>
            <div className="text-gray-400 text-sm">This episode is not yet available for streaming</div>
          </div>
        </div>
      )}
    </div>
  );
}
