# 📊 YouTube Educational Exam Insights Dashboard

A modern, interactive dashboard that analyzes trending educational YouTube videos and correlates them with exam schedules. Built with React, TypeScript, and powered by the YouTube Data API.

![Dashboard Preview](https://img.shields.io/badge/Status-Live-success)
![React](https://img.shields.io/badge/React-18-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-black)

## ✨ Features

### 🎥 Video Gallery
- Browse trending educational videos with real-time YouTube data
- Interactive video cards with thumbnails and statistics
- Select multiple videos for comparison
- Direct links to watch on YouTube

### 📈 Analytics Dashboard
- Comprehensive data visualization with multiple chart types
- Trend analysis over time (Area charts)
- Weekly performance comparison (Bar charts)
- Engagement distribution (Pie charts)
- Export data as JSON, CSV, or PNG

### 🎯 Smart Insights
- Correlation analysis between video trends and exam dates
- Spike detection using statistical analysis
- Predictive insights for upcoming exams
- Pattern recognition across subjects and regions

### 🎨 Modern UI/UX
- Dark theme with purple/violet gradient
- Sidebar navigation
- Smooth animations and transitions
- Fully responsive (mobile, tablet, desktop)
- Accessibility compliant (WCAG AA)

## 🚀 Live Demo

**[View Live Demo](https://your-project.vercel.app)** _(Deploy to get your URL)_

## 📸 Screenshots

### Video Gallery
![Video Gallery](docs/screenshots/gallery.png)

### Analytics Dashboard
![Analytics](docs/screenshots/analytics.png)

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization

### Backend
- **Node.js** - Runtime
- **Express** - API server
- **YouTube Data API v3** - Video data
- **Vercel Serverless** - Deployment

### Testing
- **Jest** - Unit testing
- **fast-check** - Property-based testing
- 11 comprehensive test suites

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- YouTube Data API key

### Clone Repository
```bash
git clone https://github.com/akshitverma317/youtube-exam-insights.git
cd youtube-exam-insights
```

### Install Dependencies
```bash
# Install frontend dependencies
cd frontend
npm install

# Install mock server dependencies
cd ../mock-server
npm install
```

### Configure API Key
Update the YouTube API key in `mock-server/server.js`:
```javascript
const YOUTUBE_API_KEY = 'YOUR_API_KEY_HERE';
```

## 🏃 Running Locally

### Start Mock Server
```bash
cd mock-server
npm start
```
Server runs on `http://localhost:3001`

### Start Frontend
```bash
cd frontend
npm run dev
```
App runs on `http://localhost:3000`

## 🚀 Deployment

### Deploy to Vercel

1. **Via GitHub (Recommended)**
   ```bash
   # Already pushed to GitHub!
   # Just import the repo in Vercel Dashboard
   ```

2. **Via Vercel CLI**
   ```bash
   npm install -g vercel
   vercel login
   vercel --prod
   ```

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

## 📁 Project Structure

```
youtube-exam-insights/
├── .kiro/                          # Kiro spec files
│   └── specs/
│       └── edu-youtube-exam-insights/
│           ├── requirements.md     # 10 user stories, 45 criteria
│           ├── design.md          # 23 correctness properties
│           └── tasks.md           # 15 tasks, 60+ subtasks
├── frontend/                       # React application
│   ├── src/
│   │   ├── components/            # React components
│   │   │   ├── DashboardContainer.tsx
│   │   │   ├── VideoGallery.tsx
│   │   │   ├── SelectedVideoAnalytics.tsx
│   │   │   ├── AnalyticsPage.tsx
│   │   │   └── FilterPanel.tsx
│   │   ├── api/                   # API client
│   │   └── types/                 # TypeScript types
│   └── package.json
├── mock-server/                    # Express API server
│   ├── server.js                  # Main server file
│   └── package.json
├── backend/                        # AWS Lambda functions (optional)
│   ├── src/
│   │   ├── youtube-fetcher/
│   │   ├── exam-calendar/
│   │   ├── correlation-analyzer/
│   │   └── insights-generator/
│   └── exam-calendars/            # Exam data (India, US)
├── vercel.json                     # Vercel configuration
├── package.json                    # Root package file
└── README.md
```

## 🎯 Key Features Explained

### Video Selection & Analytics
- Click any video card to select it
- Click "View Analytics" to auto-scroll to analytics section
- Compare multiple videos side-by-side
- View best performing video

### Filter Options
- **Regions**: India, United States
- **Student Categories**: High School, Undergraduate, Graduate, Competitive Exam, Professional
- **Subjects**: Mathematics, Physics, Chemistry, Biology, English, History, Geography, Economics
- **Exam Types**: JEE, NEET, UPSC, SSC, Banking, SAT, ACT, GRE, GMAT, MCAT, LSAT
- **Date Range**: Custom date selection

### Analytics Metrics
- Total Views (aggregated)
- Total Likes (aggregated)
- Total Comments (aggregated)
- Engagement Rate (calculated)
- Video Comparison Table
- Best Performing Video Highlight

## 🧪 Testing

### Run Tests
```bash
cd backend
npm test
```

### Test Coverage
- 11 property-based test suites
- 100 iterations per test
- Covers all core functionality

## 📊 Data Sources

- **YouTube Data API v3** - Real-time video metrics
- **Exam Calendars** - India (CBSE, JEE, NEET) & US (SAT, ACT)
- **Statistical Analysis** - Spike detection, correlation analysis

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 👨‍💻 Author

**Akshit Verma**
- GitHub: [@akshitverma317](https://github.com/akshitverma317)

## 🙏 Acknowledgments

- YouTube Data API for video metrics
- Recharts for beautiful visualizations
- Vercel for hosting
- Tailwind CSS for styling

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for deployment help

---

**⭐ Star this repo if you find it helpful!**
