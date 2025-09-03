# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Backend (Go)
```bash
cd backend
make build    # Build the application to bin/
make run      # Build and run the application on localhost:8080
```

### Frontend (React/TypeScript)
```bash
cd frontend
npm run dev      # Start Vite dev server on localhost:5173
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Architecture Overview

This is a real-time multiplayer gaming platform built with Go backend and React frontend, currently implementing Connect 4 with WebSocket communication.

### Technology Stack
- **Backend**: Go with Echo framework, Gorilla WebSockets, MongoDB driver
- **Frontend**: React 19 + TypeScript, Vite, Tailwind CSS, Radix UI components
- **Communication**: WebSocket-based real-time messaging
- **Database**: MongoDB Atlas (configured), Neon Postgres (configured but unused)

### Core Architecture Patterns

**WebSocket Hub Pattern**: Central `WSHub` manages game rooms and player connections. Each game creates a room supporting up to 2 players with automatic reconnection handling.

**Server-side Game Authority**: All game state (board, turns, win detection) is managed on the backend. Frontend receives complete state updates via WebSocket and renders accordingly.

**JWT-based Game Invitations**: Games are created via `/api/generate-invite-link` which returns a JWT token. Players join via `/api/join?id={gameId}&player={playerNum}` which upgrades to WebSocket.

### Key File Structure
```
backend/cmd/api/
├── main.go           # App bootstrap with graceful shutdown
├── websockets.go     # WebSocket hub, room management
├── connect4.go       # Game logic, state management, win detection
├── inviteLink.go     # JWT token handling, room joining logic
├── routes.go         # HTTP route definitions
└── middleware.go     # Context injection for DB and WebSocket hub

frontend/src/
├── main.tsx          # App entry with React Router
├── Connect4.tsx      # Main game component with WebSocket integration
├── components/ui/    # Reusable UI components (shadcn/ui pattern)
└── lib/              # Utility functions
```

### WebSocket Message Protocol
```typescript
// Frontend to Backend
interface IncMessage {
  msgType: "make_move" | "retrieve_state"
  columnIndex?: string  // For make_move
  gameId: string
  playerNum?: number
}

// Backend to Frontend  
interface WSMessage {
  gameId: string
  gameData: Connect4State  // Complete game state
}
```

### Connect4 Game State
```go
type Connect4State struct {
  GameCode      string     `json:"gameCode"`
  CurrentTurn   int        `json:"currentTurn"`  // 1 or 2
  Board         [7][6]int  `json:"board"`        // Column-major: [col][row]
  WinFound      bool       `json:"winFound"`
  WinningPlayer int        `json:"winningPlayer"`
  // ... other fields
}
```

### Database Configuration
- Uses `middleware.go` to inject DB context into handlers
- MongoDB and Postgres connections configured via environment variables
- Database operations are set up but minimal usage in current implementation

### Development Notes
- Environment variables loaded from `.env.local` in project root
- Backend runs on `:8080`, frontend dev server on `:5173`
- WebSocket connections upgrade from HTTP at `/api/join` endpoint
- Game rooms are ephemeral (not persisted to database currently)
- Win detection includes verbose debug logging (may need cleanup for production)