import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertAnimeSchema, insertEpisodeSchema, insertWatchlistSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024, // 2GB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.mp4', '.avi', '.mkv'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only MP4, AVI, and MKV files are allowed.'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Anime routes
  app.get('/api/anime', async (req, res) => {
    try {
      const { genre, search } = req.query;
      
      let animeList;
      if (search) {
        animeList = await storage.searchAnime(search as string);
      } else if (genre) {
        animeList = await storage.getAnimeByGenre(genre as string);
      } else {
        animeList = await storage.getAllAnime();
      }
      
      res.json(animeList);
    } catch (error) {
      console.error("Error fetching anime:", error);
      res.status(500).json({ message: "Failed to fetch anime" });
    }
  });

  app.get('/api/anime/:id', async (req, res) => {
    try {
      const anime = await storage.getAnimeById(req.params.id);
      if (!anime) {
        return res.status(404).json({ message: "Anime not found" });
      }
      res.json(anime);
    } catch (error) {
      console.error("Error fetching anime:", error);
      res.status(500).json({ message: "Failed to fetch anime" });
    }
  });

  app.post('/api/anime', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const validatedData = insertAnimeSchema.parse(req.body);
      const anime = await storage.createAnime(validatedData);
      res.json(anime);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating anime:", error);
      res.status(500).json({ message: "Failed to create anime" });
    }
  });

  // Episode routes
  app.get('/api/anime/:animeId/episodes', async (req, res) => {
    try {
      const episodes = await storage.getEpisodesByAnimeId(req.params.animeId);
      res.json(episodes);
    } catch (error) {
      console.error("Error fetching episodes:", error);
      res.status(500).json({ message: "Failed to fetch episodes" });
    }
  });

  app.get('/api/episodes/:id', async (req, res) => {
    try {
      const episode = await storage.getEpisodeById(req.params.id);
      if (!episode) {
        return res.status(404).json({ message: "Episode not found" });
      }
      res.json(episode);
    } catch (error) {
      console.error("Error fetching episode:", error);
      res.status(500).json({ message: "Failed to fetch episode" });
    }
  });

  app.post('/api/episodes', isAuthenticated, upload.single('video'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "Video file is required" });
      }

      // Generate secure video URL (in production, this would be uploaded to a CDN)
      const videoUrl = `/api/stream/${randomUUID()}`;
      
      const episodeData = {
        ...req.body,
        episodeNumber: parseInt(req.body.episodeNumber),
        season: parseInt(req.body.season) || 1,
        videoUrl,
      };

      const validatedData = insertEpisodeSchema.parse(episodeData);
      const episode = await storage.createEpisode(validatedData);
      res.json(episode);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating episode:", error);
      res.status(500).json({ message: "Failed to create episode" });
    }
  });

  // Watchlist routes
  app.get('/api/watchlist', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const watchlist = await storage.getUserWatchlist(userId);
      res.json(watchlist);
    } catch (error) {
      console.error("Error fetching watchlist:", error);
      res.status(500).json({ message: "Failed to fetch watchlist" });
    }
  });

  app.post('/api/watchlist', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const watchlistData = { ...req.body, userId };
      const validatedData = insertWatchlistSchema.parse(watchlistData);
      const watchlist = await storage.addToWatchlist(validatedData);
      res.json(watchlist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error adding to watchlist:", error);
      res.status(500).json({ message: "Failed to add to watchlist" });
    }
  });

  app.delete('/api/watchlist/:animeId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.removeFromWatchlist(userId, req.params.animeId);
      res.json({ message: "Removed from watchlist" });
    } catch (error) {
      console.error("Error removing from watchlist:", error);
      res.status(500).json({ message: "Failed to remove from watchlist" });
    }
  });

  // Watch history routes
  app.get('/api/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getUserWatchHistory(userId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching watch history:", error);
      res.status(500).json({ message: "Failed to fetch watch history" });
    }
  });

  app.post('/api/watch-progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { episodeId, progress } = req.body;
      await storage.updateWatchProgress(userId, episodeId, progress);
      res.json({ message: "Progress updated" });
    } catch (error) {
      console.error("Error updating watch progress:", error);
      res.status(500).json({ message: "Failed to update progress" });
    }
  });

  // Video streaming route (simplified for demo - in production use CDN with signed URLs)
  app.get('/api/stream/:id', isAuthenticated, (req, res) => {
    // This would serve video files with proper authentication and streaming
    res.status(501).json({ message: "Video streaming not implemented in demo" });
  });

  const httpServer = createServer(app);
  return httpServer;
}
