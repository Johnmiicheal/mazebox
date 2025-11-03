
[redacted]
## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment Variables
```bash
# Copy example file
cp .env.example .env

# Edit .env and add your keys:
# - LUA_API_KEY (from lua.ai dashboard)
# - NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN (from mapbox.com)
```

### 3. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

### Required

```bash
# Server-side only (secure)
LUA_API_KEY=your_lua_api_key_here

# Public (safe to expose)
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=your_mapbox_token_here
```

### Important Notes

- **DO NOT** use `NEXT_PUBLIC_` prefix for `LUA_API_KEY`
- `NEXT_PUBLIC_*` variables are exposed to the browser
- `LUA_API_KEY` is only used in `/app/api/chat/route.ts` (server-side)

## Architecture

```
Frontend (Browser)
    ↓
    └─→ /api/chat (Next.js API Route)
           ↓
           └─→ AI.generate() from lua-cli
                  ↓
                  └─→ Lua AI API (server-side)
```

**Benefits:**
- ✅ API keys stay server-side (secure)
- ✅ Longer-lived credentials
- ✅ No constant key updates
- ✅ Same `lua-cli` library as backend

## Key Files

- `/app/api/chat/route.ts` - Server-side AI generation endpoint
- `/components/ChatInterface.tsx` - Main chat component
- `/components/CampusMap.tsx` - Interactive Mapbox map
- `/app/page.tsx` - Home page

## How It Works

1. User sends message in chat
2. Frontend calls `/api/chat` with query + location
3. API route uses `AI.generate()` from `lua-cli`
4. Response parsed for coordinates and routes
5. Map automatically displays routes/locations

## Development

```bash
# Development mode
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Features

- 💬 Real-time AI chat with campus assistant
- 🗺️ Interactive campus map with route display
- 📍 Location-aware recommendations
- 🚶 Walking/cycling/driving route options
- 🔋 Real-time charging station availability
- 🏋️ Gym equipment tracking
- 🚌 Shuttle arrival times
- 📚 Study room availability

## Tech Stack

- **Framework:** Next.js 14
- **AI:** lua-cli (AI.generate API)
- **Maps:** Mapbox GL JS, react-map-gl
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Language:** TypeScript

## Migration from Old Setup

See [MIGRATION_TO_LUACLI.md](../MIGRATION_TO_LUACLI.md) for details on migrating from the old direct API approach.

## Troubleshooting

### "LUA_API_KEY is not defined"
Create `.env` file with `LUA_API_KEY=your_key`

### "Module 'lua-cli' not found"
Run `npm install`

### Map not loading
Add `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` to `.env`

### Chat not working
Check server logs: `npm run dev` output for errors
