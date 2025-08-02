import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Play, Search, Bell, Menu, User, Settings, LogOut, Shield } from "lucide-react";

interface HeaderProps {
  onSearch: (query: string) => void;
}

export default function Header({ onSearch }: HeaderProps) {
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearch(e.target.value);
  };

  return (
    <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <Link href="/">
              <div className="flex items-center space-x-2 cursor-pointer">
                <div className="w-8 h-8 bg-gradient-to-r from-electric-purple to-vibrant-pink rounded-lg flex items-center justify-center">
                  <Play className="h-4 w-4 text-white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-electric-purple to-vibrant-pink bg-clip-text text-transparent">
                  AniStream
                </span>
              </div>
            </Link>
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearch} className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <Input
                type="text"
                placeholder="Search anime titles..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-electric-purple focus:border-transparent"
                data-testid="input-search"
              />
            </form>
          </div>

          {/* Navigation Menu */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link href="/">
              <a className="text-gray-300 hover:text-electric-purple transition-colors duration-200 font-medium" data-testid="link-home">
                Home
              </a>
            </Link>
            <Link href="/#browse">
              <a className="text-gray-300 hover:text-electric-purple transition-colors duration-200 font-medium" data-testid="link-browse">
                Browse
              </a>
            </Link>
            <a href="#" className="text-gray-300 hover:text-electric-purple transition-colors duration-200 font-medium" data-testid="link-my-list">
              My List
            </a>
            <a href="#" className="text-gray-300 hover:text-electric-purple transition-colors duration-200 font-medium" data-testid="link-popular">
              Popular
            </a>
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <Button variant="ghost" size="sm" className="relative" data-testid="button-notifications">
                  <Bell className="h-4 w-4 text-gray-400 hover:text-white" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-vibrant-pink rounded-full"></span>
                </Button>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center space-x-2" data-testid="button-user-menu">
                      {user?.profileImageUrl ? (
                        <img 
                          src={user.profileImageUrl} 
                          alt="User avatar" 
                          className="w-8 h-8 rounded-full border-2 border-transparent hover:border-electric-purple transition-all duration-200 object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-gray-300" />
                        </div>
                      )}
                      <i className="fas fa-chevron-down text-gray-400 text-xs"></i>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-gray-800 border-gray-700" align="end">
                    <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-700" data-testid="menu-profile">
                      <User className="h-4 w-4 mr-2" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-700" data-testid="menu-settings">
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </DropdownMenuItem>
                    {user?.isAdmin && (
                      <Link href="/admin">
                        <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-700" data-testid="menu-admin">
                          <Shield className="h-4 w-4 mr-2" />
                          Admin Panel
                        </DropdownMenuItem>
                      </Link>
                    )}
                    <DropdownMenuItem 
                      className="text-gray-300 hover:text-white hover:bg-gray-700"
                      onClick={() => window.location.href = '/api/logout'}
                      data-testid="menu-logout"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <Button 
                onClick={() => window.location.href = '/api/login'}
                className="bg-gradient-to-r from-electric-purple to-vibrant-pink hover:from-electric-purple/80 hover:to-vibrant-pink/80"
                data-testid="button-login"
              >
                Sign In
              </Button>
            )}

            {/* Mobile Menu Button */}
            <Button 
              variant="ghost" 
              className="lg:hidden p-2 text-gray-400 hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-800">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {/* Mobile Search */}
              <div className="px-3 py-2">
                <form onSubmit={handleSearch} className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400" />
                  </div>
                  <Input
                    type="text"
                    placeholder="Search anime..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border-gray-700 text-white placeholder-gray-400"
                    data-testid="input-mobile-search"
                  />
                </form>
              </div>
              
              <Link href="/">
                <a className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-md" data-testid="link-mobile-home">
                  Home
                </a>
              </Link>
              <a href="#" className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-md" data-testid="link-mobile-browse">
                Browse
              </a>
              <a href="#" className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-md" data-testid="link-mobile-my-list">
                My List
              </a>
              <a href="#" className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-md" data-testid="link-mobile-popular">
                Popular
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
