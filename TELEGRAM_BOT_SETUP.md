# AniStream Telegram Bot Setup Guide

## Overview

The AniStream Telegram Bot allows administrators to upload anime content directly through Telegram. The bot provides an interactive interface for creating anime series and uploading episodes with video files.

## Features

- 🎬 Create new anime series
- 📺 Upload episodes with metadata
- 🔒 Admin-only access control
- 📱 Interactive inline keyboards
- 📁 Support for large video files (up to 2GB)
- ✅ Automatic database integration

## Setup Instructions

### 1. Create a Telegram Bot

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` command
3. Follow the prompts to create your bot:
   - Choose a name (e.g., "AniStream Admin Bot")
   - Choose a username (e.g., "anistream_admin_bot")
4. Save the bot token provided by BotFather

### 2. Get Admin User IDs

To get your Telegram user ID:
1. Send a message to `@userinfobot`
2. It will reply with your user ID (a number like `123456789`)
3. For multiple admins, collect all their user IDs

### 3. Configure Environment Variables

Add these environment variables to your Replit project:

```bash
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_ADMIN_IDS=123456789,987654321,555666777
```

**Note:** 
- Replace `your_bot_token_here` with the actual token from BotFather
- Replace the admin IDs with actual user IDs (comma-separated for multiple admins)

### 4. Restart the Application

Once the environment variables are set, restart your Replit application. You should see:
```
🤖 Telegram bot initialized successfully
```

## Bot Commands

### Available Commands

- `/start` - Welcome message and bot introduction
- `/help` - Show help and instructions
- `/upload` - Start the content upload process
- `/cancel` - Cancel current operation

### Upload Process

#### Creating New Anime Series

1. Send `/upload` to the bot
2. Choose "📺 Create New Anime Series"
3. Provide anime information in this format:
```
Title: Attack on Titan
Description: Humanity fights for survival against giant titans
Year: 2013
Status: completed
Genre: Action
```
4. The bot will create the series and confirm success

#### Adding Episodes

1. Send `/upload` to the bot
2. Choose "🎬 Add Episode"
3. Select the anime series from the list
4. Provide episode information:
```
Episode: 1
Season: 1
Title: To You, in 2000 Years
Description: The first episode of the series
```
5. Upload the video file (drag and drop or attach)
6. The bot will process and confirm the upload

## Supported File Formats

- **Video:** MP4, AVI, MKV
- **Size Limit:** 2GB per file
- **Quality:** High quality recommended for best streaming experience

## Security Features

- ✅ Admin-only access (unauthorized users are blocked)
- ✅ File type validation
- ✅ Size limit enforcement
- ✅ Secure file handling
- ✅ Database integration with validation

## Troubleshooting

### Bot Not Responding
1. Check if `TELEGRAM_BOT_TOKEN` is correctly set
2. Verify the bot token is valid (test with BotFather)
3. Restart the application

### Access Denied
1. Verify your user ID is in `TELEGRAM_ADMIN_IDS`
2. Make sure user IDs are comma-separated without spaces
3. Check the console logs for error messages

### Upload Failures
1. Ensure file size is under 2GB
2. Use supported video formats (MP4, AVI, MKV)
3. Check if the anime series exists before adding episodes

### Environment Variables Not Working
1. Make sure variables are set in Replit's "Secrets" tab
2. Restart the application after adding new variables
3. Check for typos in variable names

## Usage Tips

1. **Organize Your Content:** Create anime series first, then add episodes
2. **Use Descriptive Titles:** Help users find content easily
3. **Include Descriptions:** Provide context for episodes
4. **Quality Control:** Test uploaded content before publishing
5. **Backup Important Data:** Keep backups of your content metadata

## Integration with Web Platform

Once content is uploaded via the bot:
- Anime series appear in the web catalog immediately
- Episodes are available for streaming
- User watchlists and history work automatically
- Admin panel shows all uploaded content

## Advanced Configuration

### Multiple Admin Support
Add multiple user IDs separated by commas:
```
TELEGRAM_ADMIN_IDS=123456789,987654321,555666777
```

### Custom File Handling
The bot currently generates secure URLs for video streaming. In production, you may want to:
- Upload files to a CDN (AWS S3, Cloudflare R2)
- Implement HLS streaming for better performance
- Add video compression and transcoding

### Webhook Mode (Optional)
For production deployments, consider using webhooks instead of polling:
1. Set up HTTPS endpoint for webhooks
2. Configure webhook URL with Telegram
3. Modify bot initialization for webhook mode

## API Integration

The bot integrates with the AniStream API endpoints:
- `POST /api/anime` - Create anime series
- `POST /api/episodes` - Upload episodes
- `GET /api/anime` - List existing series

All data validation and security is handled by the existing API layer.

## Getting Help

If you encounter issues:
1. Check the server logs for error messages
2. Verify all environment variables are set correctly  
3. Test bot commands step by step
4. Ensure your user ID has admin privileges

The bot provides detailed error messages to help troubleshoot issues during the upload process.