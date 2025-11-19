# Oldowan.ai Static Website

## Overview
This is a pure static HTML website for Oldowan.ai - a product, engineering, and AI delivery studio. The site contains no JavaScript framework, just clean HTML with inline CSS.

## Project Structure
```
client/
  ├── index.html          # Single source of truth - pure static HTML with inline CSS
  └── public/             # Static assets folder
      ├── README.md       # Asset documentation
      ├── ASSETS_INFO.txt # Instructions for image placement
      ├── favicon.png     # Site favicon
      └── (place your images here)

server/
  └── index.ts            # Express server configured to serve from client/
```

## Technology Stack
- **Frontend**: Pure HTML/CSS (no framework, no JavaScript)
- **Server**: Express.js serving static files from client directory
- **Port**: 5000

## Single Source Architecture
The server serves `client/index.html` directly - there are no build steps, no transformations, and no duplicate files. Edit `client/index.html` and your changes are immediately live.

## Adding Image Assets

Place your image files in `client/public/`:
- `oldowan-icon.png` - Logo/icon asset  
- `building-photo.jpg` - Photo asset

These will be accessible at:
- `/oldowan-icon.png`
- `/building-photo.jpg`

To use in your HTML:
```html
<img src="/oldowan-icon.png" alt="Oldowan Icon">
<img src="/building-photo.jpg" alt="Building Photo">
```

## Design
The site features a dark, minimalist tech aesthetic:
- Dark background (#050608) with light text (#f3f3f3)
- Subtle radial gradients on cards
- System font stack for clean typography
- Responsive grid layout (auto-fit, min 260px columns)
- Deep card shadows (0 18px 35px rgba(0,0,0,0.45))
- Mobile breakpoint at 560px

## Component Styles
- **Header**: Border bottom separator, circular logo badge
- **Hero**: Large title (40px), max-width constraints
- **Cards**: 14px border-radius, 18px padding, 140px min-height
- **Footer**: Border top separator, contact email link

## Running Locally
```bash
npm run dev
```
The server will start on http://localhost:5000

## Deployment
Click "Publish" in Replit to deploy your static site. The deployed version serves the same clean HTML with no framework overhead.

## Recent Changes
- **2024-11-19**: Converted from React template to pure static HTML
  - Replaced client/index.html with provided Oldowan.ai HTML
  - Created public assets folder structure  
  - Removed all React source files
  - Modified server to serve client/ directory directly (single source of truth)
  - Bypassed Vite completely for clean static serving

## User Preferences
- ✅ Pure static HTML (no React, no framework, no build step)
- ✅ All styling inline as provided
- ✅ Single source of truth architecture (client/index.html)
- ✅ Zero script injection in served HTML
- ✅ Minimal server configuration
