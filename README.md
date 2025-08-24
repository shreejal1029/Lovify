# Lovify Pro — Final

Modern Spotify‑style site with **private login** and a **love letter** page. Mobile‑first, smooth UI.

## Features
- React + Vite + Tailwind modern UI
- Node/Express backend with uploads (mp3/wav/m4a)
- 🔐 Login just for her (JWT auth) — configure in `.env`
- 💌 Love Letter page (server/data/loveLetter.json)
- 🎵 Player: play/pause, prev/next, shuffle, repeat, seek, volume
- 📱 Mobile bottom nav + adaptive player controls
- 🔎 Search in playlist
- 🌗 Ready for light/dark theming

## Quick Start
```bash
npm install
npm run install:all

# Set credentials (copy .env.example to .env and edit):
# GF_USERNAME=hername
# GF_PASSWORD=secretpass
# JWT_SECRET=superSecretKey

npm run dev
# Client: http://localhost:5173
# Server: http://localhost:3000

# Build and serve from server:
npm run build
npm start
# Then open http://localhost:3000
```
