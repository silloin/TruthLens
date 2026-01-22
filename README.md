# TruthLens

TruthLens is a comprehensive fake news detection platform that combines AI-powered analysis with user reporting to combat misinformation. The platform provides real-time news verification, credibility scoring, and community-driven fact-checking.

## Features

- **AI-Powered News Verification**: Advanced machine learning models analyze news content for authenticity
- **Real-Time Credibility Scoring**: Dynamic source credibility ratings based on multiple factors
- **Community Reporting**: User-submitted reports help identify and flag suspicious content
- **Daily News Aggregation**: Automated collection and analysis of news from various sources
- **Admin Dashboard**: Comprehensive analytics and source management tools
- **Responsive Web Interface**: Modern, mobile-friendly user experience

## Tech Stack

### Backend
- **Node.js** with Express.js framework
- **MongoDB** for data storage
- **AI Integration** for news analysis
- **Rate Limiting** and security middleware

### Frontend
- **React** with Vite build tool
- **Tailwind CSS** for styling
- **Axios** for API communication

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/truthlens.git
   cd truthlens
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Configure your environment variables
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## API Documentation

### News Verification
- `POST /api/news/verify` - Verify news content or URL
- `GET /api/news/daily` - Get daily news feed
- `GET /api/news/search` - Search news articles

### Admin Endpoints
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/sources` - Manage news sources
- `PUT /api/admin/sources/:id/credibility` - Update source credibility

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

For questions or support, please open an issue on GitHub.
