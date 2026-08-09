# Finder AI 🔍

> **AI-powered product discovery platform** — Search, scan, and find products across local shops using CLIP-based visual recognition, FAISS vector search, and OCR.

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────────┐
│   Frontend   │────▶│   Backend    │────▶│   AI Service     │
│   React      │     │   Express    │     │   Flask + CLIP   │
│   Port 3000  │     │   Port 5000  │     │   Port 5001      │
└──────────────┘     └──────┬───────┘     └──────────────────┘
                            │
                     ┌──────▼───────┐
                     │    MySQL     │
                     │   Database   │
                     └──────────────┘
```

## Features

- 🔍 **Smart Search** — Search products by name, category, or description across all local shops
- 📸 **Visual Scan** — Snap a photo to identify products using CLIP visual AI
- 🗺️ **Map View** — See nearby shops on Google Maps with distance calculation
- 📊 **Dashboard** — Admin panel to manage products, shops, and categories
- 💰 **Price Tracking** — Track price history and get best deals
- 📝 **Bill Scanner** — Track personal expenses
- ⭐ **Reviews** — Community product ratings and reviews
- 🔔 **Notifications** — Smart alerts for price drops and new stock
- 🔐 **Auth** — Secure JWT authentication with SHA-256 + bcrypt password hashing

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, React Router, Framer Motion, Chart.js, Google Maps API |
| Backend | Node.js, Express 5, MySQL2, JWT, Bcrypt, Multer, Helmet |
| AI Service | Python, Flask, OpenAI CLIP (ViT-B/32), FAISS, PyTesseract (OCR) |
| Database | MySQL |

## Getting Started

### Prerequisites

- **Node.js** (v18+)
- **Python** (v3.10+)
- **MySQL** (v8+)
- **Google Maps API Key**

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/Finder-AI.git
cd Finder-AI
```

### 2. Set up the Database

Create a MySQL database and run the schema:
```sql
CREATE DATABASE your_database_name;
```

Then run the table setup:
```bash
cd backend
node setup_tables.js
```

### 3. Configure Environment Variables

Copy the example env files and fill in your values:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env

# AI Service (optional — uses same DB defaults)
cp ai_service/.env.example ai_service/.env
```

### 4. Install Dependencies

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install

# AI Service
cd ../ai_service
pip install -r requirements.txt
```

### 5. Run All Services

Open 3 terminal windows:

```bash
# Terminal 1 — Backend
cd backend
node server.js

# Terminal 2 — Frontend
cd frontend
npm start

# Terminal 3 — AI Service
cd ai_service
python app.py
```

The app will be running at **http://localhost:3000**

## Project Structure

```
Finder-AI/
├── frontend/           # React frontend app
│   ├── src/
│   │   ├── pages/
│   │   │   ├── admin/  # Admin dashboard pages
│   │   │   ├── auth/   # Login & Signup
│   │   │   └── user/   # Home, ProductDetail, Expenses
│   │   └── services/   # API client
│   └── .env.example
│
├── backend/            # Express API server
│   ├── routes/         # API routes (auth, shop, food, etc.)
│   ├── middleware/     # Auth, validation, rate limiting
│   ├── config/         # App configuration
│   ├── utils/          # Logger
│   └── .env.example
│
├── ai_service/         # Python CLIP + FAISS engine
│   ├── app.py          # Flask server with all AI endpoints
│   └── requirements.txt
│
└── README.md
```

## API Categories

The platform supports these product categories:
- 🌾 Agriculture
- 🏗️ Architecture  
- ⚡ Electric
- 🍕 Food
- 💊 Medical
- 🔧 Tools
- 📦 General Products

## License

This project is for educational purposes.
