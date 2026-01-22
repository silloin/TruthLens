# TruthLens Frontend

React.js frontend for TruthLens - Smart News Verification Platform.

## 🚀 Quick Start

```bash
npm install
cp .env.example .env
# Edit .env with your backend API URL
npm run dev
```

Frontend runs on: `http://localhost:3000`

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/    # Reusable components
│   ├── pages/         # Page components
│   ├── services/      # API services
│   ├── App.jsx        # Main app
│   └── main.jsx       # Entry point
├── public/            # Static assets
└── index.html         # HTML template
```

## 🎨 Tech Stack

- **React 18**: UI library
- **React Router**: Routing
- **Tailwind CSS**: Styling
- **Vite**: Build tool
- **Axios**: HTTP client
- **React Hot Toast**: Notifications
- **Lucide React**: Icons

## 🔧 Environment Variables

See `.env.example`:

- `VITE_API_URL`: Backend API URL (default: http://localhost:5000/api)
- `VITE_APP_NAME`: App name (default: TruthLens)

## 📱 Pages

- **Home** (`/`): News feed, search, filters
- **Verify** (`/verify`): News verification (text/URL)
- **Login** (`/login`): User authentication
- **Dashboard** (`/dashboard`): User dashboard
- **Admin** (`/admin`): Admin analytics (admin only)

## 🎯 Features

- ✅ Responsive design (mobile + desktop)
- ✅ Real-time news ticker
- ✅ News verification with AI analysis
- ✅ Trust score visualization
- ✅ Source credibility badges
- ✅ User reporting system
- ✅ Admin dashboard
- ✅ Search and filters

## 🚀 Build for Production

```bash
npm run build
```

Output: `dist/` directory

## 🚀 Deployment

See [DEPLOYMENT.md](../DEPLOYMENT.md) for Vercel deployment instructions.

## 🎨 Styling

Uses Tailwind CSS with custom configuration:
- Primary color: Blue (#0ea5e9)
- Responsive breakpoints
- Custom components in `index.css`

## 📦 Key Dependencies

- react: UI library
- react-router-dom: Routing
- axios: HTTP client
- react-hot-toast: Notifications
- tailwindcss: CSS framework
- vite: Build tool

## 🔄 Development

```bash
npm run dev    # Development server
npm run build  # Production build
npm run preview # Preview production build
```

## 🐛 Troubleshooting

### API connection fails
- Check `VITE_API_URL` in `.env`
- Ensure backend is running
- Check CORS settings

### Build fails
- Clear `node_modules` and reinstall
- Check Node.js version (16+)
- Verify all dependencies in `package.json`
