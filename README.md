# Auto-Vision

> An agentic vehicle intelligence platform powered by AI, machine learning, conversational AI, and computer vision.

Auto-Vision is a modern vehicle intelligence platform designed to help users discover vehicles, estimate market prices, receive personalized recommendations, compare vehicles, interact with an AI automotive assistant, and inspect vehicle condition using computer vision.

The platform also provides an administrative dashboard for managing vehicles and monitoring platform usage, vehicle popularity, prediction performance, AI interactions, and computer vision analytics.

---

## Features

### Vehicle Marketplace

- Browse available vehicles
- Search and filter vehicles
- View detailed vehicle information
- Vehicle image galleries
- Vehicle specifications
- Similar vehicle recommendations
- Save and compare vehicles

### AI Price Prediction

- Predict estimated vehicle market prices
- Display prediction confidence
- Show estimated price ranges
- Explain important price factors
- Visualize prediction results
- Track model performance and accuracy

### AI Recommendations

- Personalized vehicle recommendations
- Vehicle matching scores
- Recommendation based on user preferences
- Similar vehicle discovery

### AI Automotive Chatbot

- Conversational vehicle assistant
- Natural-language vehicle search
- Vehicle recommendations through chat
- Vehicle comparison through AI
- Automotive-related questions and answers

### Computer Vision Inspection

- Upload vehicle images
- Detect visible vehicle damage
- Identify scratches, dents, and other issues
- Generate vehicle condition scores
- Display inspection results visually

### Vehicle Comparison

- Compare multiple vehicles
- Compare specifications
- Compare prices
- Compare predicted market values
- Compare vehicle conditions

### Admin Dashboard

- Vehicle management
- Add new vehicles
- Edit vehicle information
- Remove vehicles
- Vehicle image management
- Most searched vehicles
- Most liked vehicles
- Most viewed vehicles
- Popular vehicle brands
- AI chatbot usage analytics
- Computer vision analytics
- Prediction model analytics

---

## Main Pages

### Public Platform

- `/` — Landing page
- `/vehicles` — All vehicles
- `/vehicles/[id]` — Vehicle details
- `/prediction` — Vehicle price prediction
- `/recommendations` — Personalized recommendations
- `/compare` — Vehicle comparison
- `/ai-chat` — AI automotive assistant

### Admin Platform

- `/admin` — Admin dashboard
- `/admin/vehicles` — Vehicle management
- `/admin/vehicles/new` — Add vehicle
- `/admin/vehicles/[id]/edit` — Edit vehicle
- `/admin/analytics` — Platform analytics
- `/admin/predictions` — Prediction model analytics
- `/admin/vision` — Computer vision analytics
- `/admin/ai-chat` — AI chatbot analytics

---

## Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Radix UI
- Lucide React
- Motion

### Data Visualization

- Recharts
- TanStack Table

### Backend / APIs

- Next.js API Routes
- REST APIs

### AI / Machine Learning

- Price prediction model
- Conversational AI
- Recommendation engine
- Computer vision model

### Database

The database layer will store:

- Vehicles
- Vehicle specifications
- Vehicle images
- User interactions
- Searches
- Likes
- Views
- Predictions
- AI conversations
- Computer vision inspections
- Analytics

---

## Project Structure

```text
auto-vision/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── admin/
│   │   ├── api/
│   │   ├── ai-chat/
│   │   ├── compare/
│   │   ├── prediction/
│   │   ├── recommendations/
│   │   └── vehicles/
│   │
│   ├── components/
│   │   ├── admin/
│   │   ├── ai-chat/
│   │   ├── compare/
│   │   ├── landing/
│   │   ├── layout/
│   │   ├── prediction/
│   │   ├── recommendations/
│   │   ├── ui/
│   │   ├── vehicles/
│   │   └── vision/
│   │
│   ├── data/
│   ├── lib/
│   └── types/
│
├── .env.local
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```
