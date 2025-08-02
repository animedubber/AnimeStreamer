import {
  users,
  anime,
  episodes,
  watchlist,
  watchHistory,
  type User,
  type UpsertUser,
  type Anime,
  type InsertAnime,
  type Episode,
  type InsertEpisode,
  type Watchlist,
  type InsertWatchlist,
  type WatchHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, inArray, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Anime operations
  getAllAnime(): Promise<Anime[]>;
  getAnimeById(id: string): Promise<Anime | undefined>;
  getAnimeByGenre(genre: string): Promise<Anime[]>;
  searchAnime(query: string): Promise<Anime[]>;
  createAnime(anime: InsertAnime): Promise<Anime>;
  updateAnime(id: string, anime: Partial<InsertAnime>): Promise<Anime>;
  
  // Episode operations
  getEpisodesByAnimeId(animeId: string): Promise<Episode[]>;
  getEpisodeById(id: string): Promise<Episode | undefined>;
  createEpisode(episode: InsertEpisode): Promise<Episode>;
  
  // Watchlist operations
  getUserWatchlist(userId: string): Promise<(Watchlist & { anime: Anime })[]>;
  addToWatchlist(watchlist: InsertWatchlist): Promise<Watchlist>;
  removeFromWatchlist(userId: string, animeId: string): Promise<void>;
  
  // Watch history operations
  getUserWatchHistory(userId: string): Promise<(WatchHistory & { episode: Episode; anime: Anime })[]>;
  updateWatchProgress(userId: string, episodeId: string, progress: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Anime operations
  async getAllAnime(): Promise<Anime[]> {
    return await db.select().from(anime).orderBy(desc(anime.createdAt));
  }

  async getAnimeById(id: string): Promise<Anime | undefined> {
    const [result] = await db.select().from(anime).where(eq(anime.id, id));
    return result;
  }

  async getAnimeByGenre(genre: string): Promise<Anime[]> {
    return await db
      .select()
      .from(anime)
      .where(sql`${anime.genres} && ARRAY[${genre}]`)
      .orderBy(desc(anime.rating));
  }

  async searchAnime(query: string): Promise<Anime[]> {
    return await db
      .select()
      .from(anime)
      .where(ilike(anime.title, `%${query}%`))
      .orderBy(desc(anime.rating));
  }

  async createAnime(animeData: InsertAnime): Promise<Anime> {
    const [result] = await db.insert(anime).values(animeData).returning();
    return result;
  }

  async updateAnime(id: string, animeData: Partial<InsertAnime>): Promise<Anime> {
    const [result] = await db
      .update(anime)
      .set({ ...animeData, updatedAt: new Date() })
      .where(eq(anime.id, id))
      .returning();
    return result;
  }

  // Episode operations
  async getEpisodesByAnimeId(animeId: string): Promise<Episode[]> {
    return await db
      .select()
      .from(episodes)
      .where(eq(episodes.animeId, animeId))
      .orderBy(episodes.season, episodes.episodeNumber);
  }

  async getEpisodeById(id: string): Promise<Episode | undefined> {
    const [result] = await db.select().from(episodes).where(eq(episodes.id, id));
    return result;
  }

  async createEpisode(episodeData: InsertEpisode): Promise<Episode> {
    const [result] = await db.insert(episodes).values(episodeData).returning();
    return result;
  }

  // Watchlist operations
  async getUserWatchlist(userId: string): Promise<(Watchlist & { anime: Anime })[]> {
    return await db
      .select({
        id: watchlist.id,
        userId: watchlist.userId,
        animeId: watchlist.animeId,
        createdAt: watchlist.createdAt,
        anime: anime,
      })
      .from(watchlist)
      .innerJoin(anime, eq(watchlist.animeId, anime.id))
      .where(eq(watchlist.userId, userId))
      .orderBy(desc(watchlist.createdAt));
  }

  async addToWatchlist(watchlistData: InsertWatchlist): Promise<Watchlist> {
    const [result] = await db.insert(watchlist).values(watchlistData).returning();
    return result;
  }

  async removeFromWatchlist(userId: string, animeId: string): Promise<void> {
    await db
      .delete(watchlist)
      .where(and(eq(watchlist.userId, userId), eq(watchlist.animeId, animeId)));
  }

  // Watch history operations
  async getUserWatchHistory(userId: string): Promise<(WatchHistory & { episode: Episode; anime: Anime })[]> {
    return await db
      .select({
        id: watchHistory.id,
        userId: watchHistory.userId,
        episodeId: watchHistory.episodeId,
        watchedAt: watchHistory.watchedAt,
        progress: watchHistory.progress,
        episode: episodes,
        anime: anime,
      })
      .from(watchHistory)
      .innerJoin(episodes, eq(watchHistory.episodeId, episodes.id))
      .innerJoin(anime, eq(episodes.animeId, anime.id))
      .where(eq(watchHistory.userId, userId))
      .orderBy(desc(watchHistory.watchedAt));
  }

  async updateWatchProgress(userId: string, episodeId: string, progress: number): Promise<void> {
    await db
      .insert(watchHistory)
      .values({
        userId,
        episodeId,
        progress,
        watchedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [watchHistory.userId, watchHistory.episodeId],
        set: {
          progress,
          watchedAt: new Date(),
        },
      });
  }
}

export const storage = new DatabaseStorage();
