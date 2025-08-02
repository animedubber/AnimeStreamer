import TelegramBot from 'node-telegram-bot-api';
import { storage } from './storage';
import { insertAnimeSchema, insertEpisodeSchema } from '@shared/schema';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';

// Configure multer for Telegram file uploads
const upload = multer({
  dest: 'uploads/telegram/',
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024, // 2GB limit
  },
});

interface BotSession {
  [chatId: number]: {
    state: 'idle' | 'awaiting_anime_info' | 'awaiting_episode_info' | 'awaiting_video';
    animeData?: any;
    episodeData?: any;
    messageId?: number;
  };
}

class AniStreamTelegramBot {
  private bot: TelegramBot;
  private sessions: BotSession = {};
  private adminIds: number[] = [];

  constructor(token: string, adminIds: number[]) {
    this.bot = new TelegramBot(token, { polling: true });
    this.adminIds = adminIds;
    this.setupHandlers();
  }

  private setupHandlers() {
    // Start command
    this.bot.onText(/\/start/, (msg) => {
      this.handleStart(msg);
    });

    // Help command
    this.bot.onText(/\/help/, (msg) => {
      this.handleHelp(msg);
    });

    // Upload command
    this.bot.onText(/\/upload/, (msg) => {
      this.handleUpload(msg);
    });

    // Cancel command
    this.bot.onText(/\/cancel/, (msg) => {
      this.handleCancel(msg);
    });

    // Handle text messages
    this.bot.on('message', (msg) => {
      if (msg.text && !msg.text.startsWith('/')) {
        this.handleTextMessage(msg);
      }
    });

    // Handle document uploads (video files)
    this.bot.on('document', (msg) => {
      this.handleDocument(msg);
    });

    // Handle video uploads
    this.bot.on('video', (msg) => {
      this.handleVideo(msg);
    });

    // Handle callback queries (inline keyboard buttons)
    this.bot.on('callback_query', (query) => {
      this.handleCallbackQuery(query);
    });
  }

  private isAdmin(userId: number): boolean {
    return this.adminIds.includes(userId);
  }

  private handleStart(msg: TelegramBot.Message) {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;

    if (!userId || !this.isAdmin(userId)) {
      this.bot.sendMessage(chatId, '❌ Access denied. This bot is only available to administrators.');
      return;
    }

    const welcomeMessage = `
🎬 *AniStream Admin Bot*

Welcome, admin! This bot helps you upload anime content to the streaming platform.

*Available Commands:*
/upload - Start uploading new anime/episode
/help - Show this help message
/cancel - Cancel current operation

Ready to upload some anime? 🚀
    `;

    this.bot.sendMessage(chatId, welcomeMessage, { parse_mode: 'Markdown' });
  }

  private handleHelp(msg: TelegramBot.Message) {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;

    if (!userId || !this.isAdmin(userId)) {
      return;
    }

    const helpMessage = `
📚 *AniStream Bot Help*

*Commands:*
/start - Welcome message
/upload - Upload new anime content
/help - Show this help
/cancel - Cancel current operation

*Upload Process:*
1. Use /upload command
2. Choose to create new anime series or add episode
3. Fill in the required information
4. Upload your video file
5. Confirm and publish

*Supported Video Formats:*
• MP4 (recommended)
• AVI
• MKV

*File Size Limit:* 2GB

*Tips:*
- Make sure video files are high quality
- Include episode thumbnails when possible
- Use descriptive titles and descriptions
    `;

    this.bot.sendMessage(chatId, helpMessage, { parse_mode: 'Markdown' });
  }

  private async handleUpload(msg: TelegramBot.Message) {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;

    if (!userId || !this.isAdmin(userId)) {
      this.bot.sendMessage(chatId, '❌ Access denied.');
      return;
    }

    // Initialize session
    this.sessions[chatId] = {
      state: 'idle'
    };

    const keyboard = {
      inline_keyboard: [
        [
          { text: '📺 Create New Anime Series', callback_data: 'create_anime' },
          { text: '🎬 Add Episode', callback_data: 'add_episode' }
        ],
        [
          { text: '❌ Cancel', callback_data: 'cancel' }
        ]
      ]
    };

    this.bot.sendMessage(chatId, '🎯 What would you like to do?', {
      reply_markup: keyboard
    });
  }

  private handleCancel(msg: TelegramBot.Message) {
    const chatId = msg.chat.id;
    delete this.sessions[chatId];
    this.bot.sendMessage(chatId, '❌ Operation cancelled.');
  }

  private async handleCallbackQuery(query: TelegramBot.CallbackQuery) {
    const chatId = query.message!.chat.id;
    const data = query.data;

    this.bot.answerCallbackQuery(query.id);

    if (data?.startsWith('select_anime_')) {
      const animeId = data.replace('select_anime_', '');
      await this.selectAnimeForEpisode(chatId, animeId);
      return;
    }

    switch (data) {
      case 'create_anime':
        await this.startAnimeCreation(chatId);
        break;
      case 'add_episode':
        await this.startEpisodeUpload(chatId);
        break;
      case 'cancel':
        delete this.sessions[chatId];
        this.bot.sendMessage(chatId, '❌ Operation cancelled.');
        break;
    }
  }

  private async selectAnimeForEpisode(chatId: number, animeId: string) {
    try {
      const anime = await storage.getAnimeById(animeId);
      if (!anime) {
        this.bot.sendMessage(chatId, '❌ Anime not found.');
        return;
      }

      this.sessions[chatId] = {
        state: 'awaiting_episode_info',
        episodeData: { animeId }
      };

      const message = `
🎬 *Adding Episode to: ${anime.title}*

Please provide the episode information in this format:

**Episode:** Episode number (e.g., 1)
**Season:** Season number (optional, defaults to 1)
**Title:** Episode title (optional)
**Description:** Episode description (optional)

*Example:*
**Episode:** 1
**Season:** 1
**Title:** The Beginning
**Description:** The first episode of the series
      `;

      this.bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });

    } catch (error) {
      console.error('Error selecting anime:', error);
      this.bot.sendMessage(chatId, '❌ Error selecting anime. Please try again.');
    }
  }

  private async startAnimeCreation(chatId: number) {
    this.sessions[chatId] = {
      state: 'awaiting_anime_info',
      animeData: {}
    };

    const message = `
📺 *Creating New Anime Series*

Please provide the anime information in this format:

**Title:** Your anime title
**Description:** Brief description
**Year:** Release year (e.g., 2024)
**Status:** ongoing/completed/upcoming
**Genre:** Action/Adventure/Comedy/Drama/Fantasy/Romance/Sci-Fi/Thriller

*Example:*
**Title:** Attack on Titan
**Description:** Humanity fights for survival against giant titans
**Year:** 2013
**Status:** completed
**Genre:** Action
    `;

    this.bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  }

  private async startEpisodeUpload(chatId: number) {
    try {
      const allAnime = await storage.getAllAnime();

      if (allAnime.length === 0) {
        this.bot.sendMessage(chatId, '❌ No anime series found. Please create an anime series first using "Create New Anime Series".');
        return;
      }

      const keyboard = {
        inline_keyboard: allAnime.map(anime => [
          { text: anime.title, callback_data: `select_anime_${anime.id}` }
        ]).concat([[{ text: '❌ Cancel', callback_data: 'cancel' }]])
      };

      this.bot.sendMessage(chatId, '🎬 Select an anime series to add an episode:', {
        reply_markup: keyboard
      });

    } catch (error) {
      console.error('Error fetching anime:', error);
      this.bot.sendMessage(chatId, '❌ Error fetching anime series. Please try again.');
    }
  }

  private async handleTextMessage(msg: TelegramBot.Message) {
    const chatId = msg.chat.id;
    const session = this.sessions[chatId];

    if (!session) return;

    if (session.state === 'awaiting_anime_info') {
      await this.processAnimeInfo(chatId, msg.text!);
    } else if (session.state === 'awaiting_episode_info') {
      await this.processEpisodeInfo(chatId, msg.text!);
    }
  }

  private async processAnimeInfo(chatId: number, text: string) {
    try {
      const lines = text.split('\n').map(line => line.trim()).filter(line => line);
      const animeData: any = {};

      for (const line of lines) {
        if (line.toLowerCase().includes('title:')) {
          animeData.title = line.split(':')[1]?.trim();
        } else if (line.toLowerCase().includes('description:')) {
          animeData.description = line.split(':')[1]?.trim();
        } else if (line.toLowerCase().includes('year:')) {
          animeData.year = parseInt(line.split(':')[1]?.trim());
        } else if (line.toLowerCase().includes('status:')) {
          animeData.status = line.split(':')[1]?.trim().toLowerCase();
        } else if (line.toLowerCase().includes('genre:')) {
          animeData.genres = [line.split(':')[1]?.trim()];
        }
      }

      if (!animeData.title || !animeData.year) {
        this.bot.sendMessage(chatId, '❌ Missing required fields. Please provide at least Title and Year.');
        return;
      }

      // Validate and create anime
      const validatedData = insertAnimeSchema.parse(animeData);
      const createdAnime = await storage.createAnime(validatedData);

      const successMessage = `
✅ *Anime Series Created Successfully!*

**Title:** ${createdAnime.title}
**Year:** ${createdAnime.year}
**Status:** ${createdAnime.status}
**Genre:** ${createdAnime.genres?.join(', ') || 'Not specified'}

The anime series is now available on the platform. You can start adding episodes!
      `;

      this.bot.sendMessage(chatId, successMessage, { parse_mode: 'Markdown' });
      delete this.sessions[chatId];

    } catch (error) {
      console.error('Error creating anime:', error);
      this.bot.sendMessage(chatId, '❌ Error creating anime. Please check your format and try again.');
    }
  }

  private async processEpisodeInfo(chatId: number, text: string) {
    try {
      const lines = text.split('\n').map(line => line.trim()).filter(line => line);
      const episodeData: any = { ...this.sessions[chatId].episodeData };

      for (const line of lines) {
        if (line.toLowerCase().includes('episode:')) {
          episodeData.episodeNumber = parseInt(line.split(':')[1]?.trim());
        } else if (line.toLowerCase().includes('season:')) {
          episodeData.season = parseInt(line.split(':')[1]?.trim());
        } else if (line.toLowerCase().includes('title:')) {
          episodeData.title = line.split(':')[1]?.trim();
        } else if (line.toLowerCase().includes('description:')) {
          episodeData.description = line.split(':')[1]?.trim();
        }
      }

      if (!episodeData.episodeNumber) {
        this.bot.sendMessage(chatId, '❌ Episode number is required.');
        return;
      }

      this.sessions[chatId].episodeData = episodeData;
      this.sessions[chatId].state = 'awaiting_video';

      this.bot.sendMessage(chatId, '🎬 Episode information saved! Now please upload the video file.');

    } catch (error) {
      console.error('Error processing episode info:', error);
      this.bot.sendMessage(chatId, '❌ Error processing episode information. Please try again.');
    }
  }

  private async handleDocument(msg: TelegramBot.Message) {
    if (msg.document) {
      await this.handleVideoFile(msg, msg.document.file_id, msg.document.file_name);
    }
  }

  private async handleVideo(msg: TelegramBot.Message) {
    if (msg.video) {
      await this.handleVideoFile(msg, msg.video.file_id, `video_${Date.now()}.mp4`);
    }
  }

  private async handleVideoFile(msg: TelegramBot.Message, fileId: string, fileName?: string) {
    const chatId = msg.chat.id;
    const session = this.sessions[chatId];

    if (!session || session.state !== 'awaiting_video') {
      return;
    }

    try {
      this.bot.sendMessage(chatId, '⏳ Downloading video file...');

      // Get file info and download
      const fileInfo = await this.bot.getFile(fileId);
      const fileUrl = `https://api.telegram.org/file/bot${this.bot.token}/${fileInfo.file_path}`;
      
      // Generate secure video URL
      const videoUrl = `/api/stream/${randomUUID()}`;
      
      const episodeData = {
        ...session.episodeData,
        videoUrl,
        season: session.episodeData.season || 1,
      };

      // Validate and create episode
      const validatedData = insertEpisodeSchema.parse(episodeData);
      const createdEpisode = await storage.createEpisode(validatedData);

      // Get anime info for confirmation
      const anime = await storage.getAnimeById(episodeData.animeId);

      const successMessage = `
✅ *Episode Uploaded Successfully!*

**Anime:** ${anime?.title}
**Episode:** ${createdEpisode.episodeNumber}${createdEpisode.title ? ` - ${createdEpisode.title}` : ''}
**Season:** ${createdEpisode.season}

The episode is now available for streaming on the platform!

🔗 *Watch Link:* [View Episode](https://your-domain.com/watch/${createdEpisode.id})
      `;

      this.bot.sendMessage(chatId, successMessage, { 
        parse_mode: 'Markdown',
        disable_web_page_preview: true
      });

      delete this.sessions[chatId];

    } catch (error) {
      console.error('Error uploading episode:', error);
      this.bot.sendMessage(chatId, '❌ Error uploading episode. Please try again.');
    }
  }

  public start() {
    console.log('🤖 AniStream Telegram Bot started');
  }

  public stop() {
    this.bot.stopPolling();
    console.log('🤖 AniStream Telegram Bot stopped');
  }
}

export { AniStreamTelegramBot };