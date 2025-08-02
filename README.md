# AniStream - Secure Anime Streaming Platform

A comprehensive anime streaming platform built with React, Express.js, and PostgreSQL, featuring advanced security measures, user authentication, admin content management, and Telegram bot integration.

## 🚀 Features

### Core Features
- **Secure Video Streaming** - Advanced anti-piracy measures with watermarks and access controls
- **User Authentication** - Integrated with Replit Auth using OpenID Connect
- **Responsive Design** - Mobile-first approach with modern UI components
- **Content Management** - Admin panel for managing anime series and episodes
- **Search & Filtering** - Advanced search with genre filtering and sorting options
- **Watch History** - Track user progress and viewing history
- **Watchlist** - Personal anime collection management

### Security Features
- Video watermarking and protection
- Developer tools detection and blocking
- Right-click context menu disabling
- Authenticated video access only
- Session-based user management
- CSRF protection

### Admin Features
- Web-based admin panel for content uploads
- Telegram bot integration for remote content management
- Bulk episode management
- User management capabilities
- Content analytics and monitoring

### Telegram Bot
- Interactive content upload workflow
- Admin-only access control
- Support for large video files (up to 2GB)
- Real-time content publishing
- Step-by-step upload guidance

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** with custom anime-themed styling
- **shadcn/ui** component library
- **TanStack Query** for server state management
- **Wouter** for lightweight routing
- **React Hook Form** with Zod validation

### Backend
- **Node.js** with Express.js framework
- **TypeScript** for type safety
- **Drizzle ORM** with PostgreSQL
- **Passport.js** with OpenID Connect
- **Multer** for file uploads
- **Express Session** with PostgreSQL storage

### Database
- **PostgreSQL** with Neon serverless
- **Drizzle Schema** for type-safe database operations
- **Session storage** integration
- **Automated migrations** support

### External Services
- **Replit Auth** for user authentication
- **Telegram Bot API** for content management
- **Neon Database** for PostgreSQL hosting

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Telegram Bot Token (optional, for bot features)
- Domain with HTTPS (for production)

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/anistream.git
cd anistream
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@host:port/database
PGHOST=your-neon-host
PGDATABASE=your-database-name
PGUSER=your-username
PGPASSWORD=your-password
PGPORT=5432

# Authentication (Replit Auth)
REPL_ID=your-repl-id
ISSUER_URL=https://replit.com/oidc
SESSION_SECRET=your-secure-session-secret
REPLIT_DOMAINS=your-domain.com,localhost:5000

# Telegram Bot (Optional)
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_ADMIN_IDS=123456789,987654321

# Application
NODE_ENV=production
PORT=5000
```

### 4. Database Setup

```bash
# Push schema to database
npm run db:push

# Generate migrations (if needed)
npm run db:generate

# Apply migrations
npm run db:migrate
```

### 5. Build and Start

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## 🚀 Deployment

### Deploy to Render

1. **Create a Render Account**
   - Sign up at [render.com](https://render.com)
   - Connect your GitHub repository

2. **Create a PostgreSQL Database**
   - Go to Dashboard → New → PostgreSQL
   - Choose a plan (Free tier available)
   - Note the connection details

3. **Create a Web Service**
   - Go to Dashboard → New → Web Service
   - Connect your GitHub repository
   - Configure the service:

   **Basic Settings:**
   ```
   Name: anistream
   Environment: Node
   Region: Choose closest to your users
   Branch: main (or your deployment branch)
   ```

   **Build Settings:**
   ```
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

   **Environment Variables:**
   ```
   NODE_ENV=production
   DATABASE_URL=[Your Render PostgreSQL URL]
   PGHOST=[From Render DB info]
   PGDATABASE=[From Render DB info]
   PGUSER=[From Render DB info]
   PGPASSWORD=[From Render DB info]
   PGPORT=5432
   SESSION_SECRET=[Generate a secure random string]
   REPL_ID=[Your app identifier]
   REPLIT_DOMAINS=[your-app.onrender.com]
   TELEGRAM_BOT_TOKEN=[Optional: Your bot token]
   TELEGRAM_ADMIN_IDS=[Optional: Comma-separated admin IDs]
   ```

4. **Deploy**
   - Click "Create Web Service"
   - Render will automatically build and deploy
   - Your app will be available at `https://your-app.onrender.com`

### Deploy to Heroku

1. **Install Heroku CLI**
   ```bash
   # macOS
   brew tap heroku/brew && brew install heroku
   
   # Ubuntu/Debian
   curl https://cli-assets.heroku.com/install.sh | sh
   ```

2. **Login and Create App**
   ```bash
   heroku login
   heroku create your-app-name
   ```

3. **Add PostgreSQL Add-on**
   ```bash
   heroku addons:create heroku-postgresql:mini
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set SESSION_SECRET=your-secure-session-secret
   heroku config:set REPL_ID=your-app-identifier
   heroku config:set REPLIT_DOMAINS=your-app-name.herokuapp.com
   
   # Optional: Telegram Bot
   heroku config:set TELEGRAM_BOT_TOKEN=your-bot-token
   heroku config:set TELEGRAM_ADMIN_IDS=123456789,987654321
   ```

5. **Configure Database**
   ```bash
   # Get database URL (automatically set by Heroku)
   heroku config:get DATABASE_URL
   
   # Run database migrations
   heroku run npm run db:push
   ```

6. **Deploy**
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

7. **Open Application**
   ```bash
   heroku open
   ```

### Deploy to Railway

1. **Create Railway Account**
   - Sign up at [railway.app](https://railway.app)
   - Connect your GitHub repository

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Add PostgreSQL Database**
   - Click "New" → "Database" → "Add PostgreSQL"
   - Railway will provide connection details

4. **Configure Environment Variables**
   - Go to your service → Variables tab
   - Add all required environment variables:
   ```
   NODE_ENV=production
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   SESSION_SECRET=your-secure-session-secret
   REPL_ID=your-app-identifier
   REPLIT_DOMAINS=your-app.up.railway.app
   TELEGRAM_BOT_TOKEN=your-bot-token (optional)
   TELEGRAM_ADMIN_IDS=123456789,987654321 (optional)
   ```

5. **Deploy**
   - Railway automatically builds and deploys
   - Your app will be available at the provided railway.app URL

## 📱 Telegram Bot Setup

### 1. Create Telegram Bot
1. Message @BotFather on Telegram
2. Send `/newbot` and follow instructions
3. Save the bot token

### 2. Get Admin User IDs
1. Message @userinfobot to get your user ID
2. Add multiple admin IDs separated by commas

### 3. Configure Bot
- Add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_ADMIN_IDS` to environment variables
- Restart the application
- Bot will be available for content uploads

### 4. Bot Commands
- `/start` - Welcome message
- `/upload` - Upload anime content
- `/help` - Show help information
- `/cancel` - Cancel current operation

## 🔒 Security Configuration

### Authentication Setup
1. Configure Replit Auth or implement custom auth
2. Set secure session secrets
3. Configure HTTPS domains
4. Enable CORS protection

### Video Security
- Watermarking is enabled by default
- Developer tools blocking (optional)
- Authenticated video access required
- Session validation for all requests

### Database Security
- Use connection pooling
- Enable SSL connections
- Regular security updates
- Backup strategies

## 📊 Performance Optimization

### Frontend Optimization
- Code splitting with React lazy loading
- Image optimization and lazy loading
- Service worker for caching (optional)
- Bundle size optimization

### Backend Optimization
- Database query optimization
- Connection pooling
- Caching strategies
- CDN integration for video files

### Database Optimization
- Proper indexing on search fields
- Query optimization
- Connection pooling
- Regular maintenance

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test files
npm test -- --testPathPattern=components
```

## 📝 API Documentation

### Authentication Endpoints
- `GET /api/auth/user` - Get current user
- `GET /api/login` - Login redirect
- `GET /api/logout` - Logout user
- `GET /api/callback` - Auth callback

### Anime Endpoints
- `GET /api/anime` - List all anime
- `POST /api/anime` - Create anime (admin only)
- `GET /api/anime/:id` - Get anime details
- `PUT /api/anime/:id` - Update anime (admin only)
- `DELETE /api/anime/:id` - Delete anime (admin only)

### Episode Endpoints
- `GET /api/episodes/:animeId` - Get episodes for anime
- `POST /api/episodes` - Create episode (admin only)
- `GET /api/stream/:episodeId` - Stream video (authenticated)

### User Endpoints
- `GET /api/watchlist` - Get user watchlist
- `POST /api/watchlist` - Add to watchlist
- `DELETE /api/watchlist/:animeId` - Remove from watchlist
- `GET /api/history` - Get watch history
- `POST /api/history` - Update watch progress

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use ESLint and Prettier for code formatting
- Write tests for new features
- Update documentation for API changes
- Follow semantic versioning

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- Create an issue for bug reports
- Check existing issues before creating new ones
- Provide detailed reproduction steps
- Include system information and error logs

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - Frontend framework
- [Express.js](https://expressjs.com/) - Backend framework
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Drizzle ORM](https://orm.drizzle.team/) - Database ORM
- [Telegram Bot API](https://core.telegram.org/bots/api) - Bot integration

## 📈 Roadmap

- [ ] Video transcoding and HLS streaming
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Multi-language subtitle support
- [ ] Social features and reviews
- [ ] Recommendation system
- [ ] CDN integration for global delivery
- [ ] Advanced search with AI recommendations

---

**Built with ❤️ for anime fans worldwide**