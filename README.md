# FlavorVault — Recipe Sharing Platform

## Overview
FlavorVault is a static, frontend-only recipe sharing platform for home cooks. Users can create, share, and discover recipes, leave ratings and reviews, and manage personal favorites. All data is stored in the browser's localStorage — no backend required.

## Tech Stack
- **Frontend**: React 18 (JavaScript/JSX) with Vite
- **Styling**: Tailwind CSS 3
- **Routing**: React Router v6
- **Data**: localStorage (browser-only)
- **Deployment**: Vercel (static hosting)

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```
Opens at http://localhost:5173

### Build
```bash
npm run build
```
Output in `dist/` folder.

### Preview Production Build
```bash
npm run preview
```

## Demo Credentials
- **Admin**: username `admin`, password `admin123`
- **User**: username `janecook`, password `password123`
- **User**: username `bobchef`, password `password123`

## Features
- User registration and login (simulated, no real auth)
- Recipe CRUD (create, read, update, delete)
- Tag system for categorizing recipes
- Search by title, ingredient, or tag
- Star ratings (1-5) and text reviews
- Personal favorites collection
- Responsive recipe grid with pagination and sorting
- User profile with tabs (overview, recipes, favorites, settings)
- Admin dashboard (stats, review moderation, tag management, user management)
- Toast notifications for all actions
- 404 page for missing routes
- Mobile-responsive with hamburger navigation

## Project Structure
```
flavorvault/
├── public/
├── src/
│   ├── components/
│   │   ├── ui/          # Shared UI primitives (Button, Card, Modal, etc.)
│   │   ├── Navbar.jsx
│   │   ├── SearchBar.jsx
│   │   ├── RecipeCard.jsx
│   │   ├── StarRating.jsx
│   │   ├── ReviewForm.jsx
│   │   └── Pagination.jsx
│   ├── contexts/
│   │   ├── AuthContext.jsx
│   │   └── ToastContext.jsx
│   ├── data/
│   │   ├── seed.js
│   │   ├── UserRepository.js
│   │   ├── SessionManager.js
│   │   ├── RecipeRepository.js
│   │   ├── TagRepository.js
│   │   ├── ReviewRepository.js
│   │   └── FavoriteRepository.js
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── RecipeListPage.jsx
│   │   ├── RecipeDetailPage.jsx
│   │   ├── RecipeFormPage.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── AdminDashboardPage.jsx
│   │   └── NotFoundPage.jsx
│   ├── utils/
│   │   └── localStorage.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── vercel.json
```

## Deployment
Deploy to Vercel as a static site. The `vercel.json` includes SPA rewrite rules.

## Notes
- All data is stored in localStorage. Clearing browser storage resets the app.
- All authentication is simulated — no real security is provided.
- PII in seed data uses obviously fake values.
- Reference date for mock data: 2024-06-09

## License
Private and proprietary. All rights reserved.
