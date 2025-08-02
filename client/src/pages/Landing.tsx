import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Star, TrendingUp } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-space via-dark-purple to-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-electric-purple to-vibrant-pink rounded-lg flex items-center justify-center">
                <Play className="h-4 w-4 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-electric-purple to-vibrant-pink bg-clip-text text-transparent">
                AniStream
              </span>
            </div>
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-gradient-to-r from-electric-purple to-vibrant-pink hover:from-electric-purple/80 hover:to-vibrant-pink/80"
              data-testid="button-login"
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "linear-gradient(rgba(15, 20, 25, 0.7), rgba(26, 22, 37, 0.8)), url('https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080')"
          }}
        />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <div className="animate-slide-up">
              <span className="inline-block px-3 py-1 text-sm font-medium bg-gradient-to-r from-electric-purple to-vibrant-pink rounded-full text-white mb-4">
                Premium Anime Streaming
              </span>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight text-white">
                Your Gateway to Anime
              </h1>
              <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                Stream thousands of anime episodes with premium quality and security. 
                Join the ultimate anime streaming platform today.
              </p>
              
              <div className="flex flex-wrap items-center gap-4 mb-8">
                <div className="flex items-center space-x-4 text-sm text-gray-300">
                  <span className="flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span>Premium Quality</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <TrendingUp className="h-4 w-4 text-green-400" />
                    <span>Latest Episodes</span>
                  </span>
                  <span className="px-2 py-1 bg-electric-purple/20 text-electric-purple rounded text-xs font-medium">
                    Secure Streaming
                  </span>
                </div>
              </div>

              <Button 
                size="lg"
                onClick={() => window.location.href = '/api/login'}
                className="bg-gradient-to-r from-electric-purple to-vibrant-pink hover:from-electric-purple/80 hover:to-vibrant-pink/80 transform hover:scale-105 transition-all duration-300"
                data-testid="button-get-started"
              >
                <Play className="h-5 w-5 mr-2" />
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Why Choose AniStream?</h2>
            <p className="text-gray-400 text-lg">Experience anime like never before</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-electric-purple/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Play className="h-6 w-6 text-electric-purple" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Secure Streaming</h3>
                <p className="text-gray-400">Advanced security features protect content with encrypted streaming and anti-piracy measures.</p>
              </CardContent>
            </Card>
            
            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-vibrant-pink/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="h-6 w-6 text-vibrant-pink" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Premium Quality</h3>
                <p className="text-gray-400">Watch your favorite anime in HD quality with crystal clear audio and smooth playback.</p>
              </CardContent>
            </Card>
            
            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-neon-cyan/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-6 w-6 text-neon-cyan" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Latest Episodes</h3>
                <p className="text-gray-400">Stay up to date with the newest episodes and trending anime series added regularly.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/50 backdrop-blur-sm border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center">
            <p className="text-gray-400 text-sm">
              © 2024 AniStream. Secure streaming platform for anime enthusiasts.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
