# AI Product Card Generator — Full-Stack Edition

A premium, production-ready full-stack web application designed for startup founders, product managers, and developers. Transform a simple one-sentence startup premise into a high-fidelity startup branding card, complete with sophisticated brand copywriting, value projections, key capabilities, target audience matrices, and matching CSS theme colors—powered by the **Google Gemini API** (`gemini-1.5-flash`).

This project is built using a decoupled clean architecture:
- **Frontend**: Lightweight, vanilla HTML5, CSS3, and JavaScript served statically (requires zero bundler or build steps, uses native ES modules and CDN Lucide icons).
- **Backend**: Express + Node.js server wrapping API endpoints, helmet security policies, Morgan request logs, and direct Google Gen AI SDK connections.

---

## 🚀 Features

- **Decoupled Architecture**: Google Gemini API keys remain exclusively on the server, secure from client-side sniffing or leakages.
- **Dual Runtime Support**: If a Gemini API key is missing or unconfigured in `.env`, the server automatically switches to **Demo Mode** using a local rules-based keyword synthesis engine.
- **Stepped Transition Loader**: Implements linear progress timing and thinking notifications to maintain high-value UX engagement during API round-trips.
- **Apple-Grade Polish**: Hardware-accelerated 3D card tilt transformations, responsive glassmorphism blur layers, and dynamic floating canvas confetti particles.
- **Secure API Connectivity Testing**: Securely ping the Gemini API from the server through the interactive Settings Modal.

---

## 📁 Folder Structure

```
ai-product-generator/
│
├── client/                     # Statically served frontend assets
│   ├── index.html              # Main dashboard HTML
│   ├── style.css               # Styling and theme systems
│   ├── script.js               # Interactive frontend controllers
│   ├── confetti.js             # Canvas particle physics engine
│   ├── assets/                 # Brand images and icons
│   │   ├── images/
│   │   │   └── hero.png        # Landing preview mockup
│   │   └── icons/
│   └── favicon.ico             # Client browser icon
│
├── server/                     # Backend API layer
│   ├── server.js               # Express application listener
│   ├── config/
│   │   └── env.js              # Environment variable configurations
│   ├── routes/
│   │   └── gemini.js           # Express routers
│   ├── controllers/
│   │   └── geminiController.js # Endpoint coordination
│   ├── services/
│   │   └── geminiService.js    # Gemini SDK & Mock fallback service
│   ├── middleware/
│   │   ├── errorHandler.js     # Centralized error handler
│   │   └── validateRequest.js  # Request payload validations
│   └── utils/
│       └── jsonParser.js       # Safe AI response JSON cleaner
│
├── .env                        # Local credentials (git-ignored)
├── .env.example                # Example variables template
├── .gitignore                  # Git exclusions configuration
├── package.json                # Server scripts and dependencies
└── README.md                   # Full-stack documentation
```

---

## 🔧 Installation & Setup

### Prerequisites
- **Node.js**: Version 18.x or higher installed.
- **NPM**: Package manager (comes bundled with Node.js).

### 1. Install Dependencies
In the root directory of the project, run:
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` into a new file named `.env`:
```bash
cp .env.example .env
```
Open `.env` in your editor and input your Google Gemini API key:
```env
GEMINI_API_KEY=AIzaSyYourActualKeyHere
PORT=5000
NODE_ENV=development
```

#### How to Obtain a Gemini API Key:
1. Head over to [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Sign in with your Google Account.
3. Click the **"Create API Key"** button.
4. Copy your key (starts with `AIzaSy`) and paste it into `.env`.

---

## 💻 Running the Server

### Development Mode (with Hot Reloading)
Launches the server with `nodemon` for auto-restarts on save:
```bash
npm run dev
```

### Production Mode
Launches the server with standard node execution:
```bash
npm start
```

Once started, open your web browser and navigate to:
**`http://localhost:5000/`**

---

## 📡 API Documentation

All routes are served under the `/api` prefix:

### 1. Retrieve Server Configuration Status
Check if the server is active and if a key is loaded.
- **Endpoint**: `GET /api/status`
- **Response (Success)**:
```json
{
  "success": true,
  "status": "online",
  "configured": true
}
```

### 2. Test Backend API Connection
Verifies the validity of the server's `GEMINI_API_KEY` by querying Google AI Studio.
- **Endpoint**: `POST /api/test-connection`
- **Response (Success)**:
```json
{
  "success": true,
  "message": "Connection successful. Server is active and API key has been verified."
}
```

### 3. Generate Startup Concept Card
Takes a description and returns a generated concept card object.
- **Endpoint**: `POST /api/generate`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
```json
{
  "idea": "An AI fitness coach that adjusts workouts based on heart rate"
}
```
- **Response (Success)**:
```json
{
  "success": true,
  "data": {
    "name": "PulseFit",
    "tagline": "Realtime biometric workout adjustments.",
    "description": "PulseFit continuously monitors your heart rate to calibrate workout intensity on the fly. Maximize athletic output, prevent exhaustion, and reach goals safely.",
    "emoji": "⚡",
    "industry": "HealthTech AI",
    "color": "#22C55E",
    "features": [
      "Realtime Calibrate: Heart rate workout adjustments.",
      "Wearable Sync: Connects with standard wearables.",
      "Progress Dash: Detailed workout analysis."
    ],
    "stats": [
      { "label": "Fatigue Cut", "value": "42%" },
      { "label": "Avg Pace Gain", "value": "1.8x" }
    ],
    "targetUser": "Athletes & High-Performance Professionals"
  }
}
```

---

## 🔒 Security Practices

- **Helmet**: Enforces a strict Content Security Policy (CSP) blocking unauthorized scripts, styles, and frames while keeping support for Google Fonts and Lucide CDN.
- **CORS**: Handles origin filtering for CORS requests.
- **Data Validation**: Reject requests with empty, invalid, or oversized inputs (length limit: 300 characters) before sending them to the service layer.
- **Centralized Error Handling**: Hides database stacks and file system logs from clients.

---

## 🔮 Future Improvements

- **Interactive Card Editing**: Let users customize specific text cards manually.
- **MongoDB Persistence**: Implement saving and viewing a historic timeline of generated product cards.
- **Image Export**: Canvas rendering support to download generated product cards as premium PNG files.

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
