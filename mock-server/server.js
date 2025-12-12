const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const YOUTUBE_API_KEY = 'AIzaSyBuj_1aPWYYL9y7P4QiVLgONqHfnXl_Bw8';
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

// Real YouTube data - fetches current trending videos and simulates time series
app.get('/api/youtube-data', async (req, res) => {
  try {
    const { region, subject, startDate, endDate, category } = req.query;
    
    // Build better search query based on category and subject
    let searchQuery = `${subject} tutorial`;
    
    // Add category-specific keywords
    if (category && category.includes('Competitive')) {
      searchQuery += ' exam preparation';
    } else if (category && category.includes('High School')) {
      searchQuery += ' class 10 class 12';
    } else if (category && category.includes('Undergraduate')) {
      searchQuery += ' college university';
    }
    
    // Search for popular videos from last 6 months to get high-view content
    const searchResponse = await axios.get(`${YOUTUBE_API_BASE}/search`, {
      params: {
        part: 'snippet',
        q: searchQuery,
        type: 'video',
        maxResults: 50,
        order: 'viewCount',
        publishedAfter: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
        videoDuration: 'medium', // Filter for quality content (4-20 min)
        videoDefinition: 'high',
        key: YOUTUBE_API_KEY,
        relevanceLanguage: region.toLowerCase() === 'india' ? 'en' : 'en',
        regionCode: region.toLowerCase() === 'india' ? 'IN' : 'US'
      }
    });

    const videoIds = searchResponse.data.items.map(item => item.id.videoId).join(',');
    
    if (!videoIds) {
      return res.json({ metrics: [] });
    }

    // Get video statistics
    const statsResponse = await axios.get(`${YOUTUBE_API_BASE}/videos`, {
      params: {
        part: 'statistics,snippet',
        id: videoIds,
        key: YOUTUBE_API_KEY
      }
    });

    // Sort videos by view count (highest first) and filter out low-view videos
    const sortedVideos = statsResponse.data.items
      .filter(video => parseInt(video.statistics.viewCount || 0) > 50000) // Only videos with 50k+ views
      .sort((a, b) => parseInt(b.statistics.viewCount || 0) - parseInt(a.statistics.viewCount || 0))
      .slice(0, 30); // Top 30 videos

    if (sortedVideos.length === 0) {
      return res.json({ metrics: [] });
    }

    // Create one data point per video showing ACTUAL current statistics
    const metrics = sortedVideos.map((video, index) => {
      // Spread videos across the date range
      const start = new Date(startDate);
      const end = new Date(endDate);
      const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      const dayOffset = Math.floor((index / sortedVideos.length) * daysDiff);
      
      const videoDate = new Date(start);
      videoDate.setDate(start.getDate() + dayOffset);
      
      return {
        date: videoDate.toISOString().split('T')[0],
        viewCount: parseInt(video.statistics.viewCount || 0),
        likeCount: parseInt(video.statistics.likeCount || 0),
        commentCount: parseInt(video.statistics.commentCount || 0),
        videoId: video.id,
        videoTitle: video.snippet.title,
        channelTitle: video.snippet.channelTitle,
        thumbnail: video.snippet.thumbnails.default.url
      };
    });

    res.json({ metrics });
  } catch (error) {
    console.error('YouTube API Error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to fetch YouTube data',
      message: error.response?.data?.error?.message || error.message
    });
  }
});

// Mock exam calendar (using local JSON files)
app.get('/api/exam-calendar', (req, res) => {
  const { region, subject } = req.query;
  const fs = require('fs');
  const path = require('path');
  
  try {
    // Load exam calendar from backend folder
    const calendarPath = path.join(__dirname, '..', 'backend', 'exam-calendars', `${region.toLowerCase()}-2024.json`);
    
    if (fs.existsSync(calendarPath)) {
      const calendarData = JSON.parse(fs.readFileSync(calendarPath, 'utf8'));
      
      // Filter by subject if provided
      let filteredExams = calendarData.exams || [];
      if (subject) {
        filteredExams = filteredExams.filter(exam => 
          exam.subject.toLowerCase() === subject.toLowerCase() ||
          exam.subject.toLowerCase().includes(subject.toLowerCase())
        );
      }
      
      res.json({ exams: filteredExams });
    } else {
      // Fallback to mock data
      const mockExams = {
        exams: [
          {
            id: '1',
            name: region === 'india' ? 'JEE Main' : 'SAT',
            examDate: '2024-12-28',
            date: '2024-12-28',
            subject: subject,
            level: 'undergraduate',
            region: region,
            source: 'mock'
          },
          {
            id: '2',
            name: region === 'india' ? 'NEET' : 'ACT',
            examDate: '2025-01-15',
            date: '2025-01-15',
            subject: subject,
            level: 'undergraduate',
            region: region,
            source: 'mock'
          }
        ]
      };
      res.json(mockExams);
    }
  } catch (error) {
    console.error('Exam calendar error:', error);
    res.status(500).json({ error: 'Failed to load exam calendar' });
  }
});

// Mock correlation analysis
app.post('/api/analyze-correlation', (req, res) => {
  const mockCorrelations = {
    correlations: [
      {
        spikeDate: '2024-01-25',
        examDate: '2024-01-28',
        daysBeforeExam: 3,
        magnitude: 2.5,
        confidence: 0.85
      }
    ]
  };
  
  res.json(mockCorrelations);
});

// Mock insights
app.get('/api/insights', (req, res) => {
  const { region, subject } = req.query;
  
  const mockInsights = {
    insights: [
      {
        title: `${subject} video views spiking!`,
        description: `Students in ${region} are watching ${subject} tutorials 3x more than usual. Major exam approaching in 3 days.`,
        relevanceScore: 0.92,
        type: 'spike_detected'
      },
      {
        title: 'Exam preparation pattern detected',
        description: `Historical data shows students typically start intensive ${subject} revision 10 days before exams.`,
        relevanceScore: 0.78,
        type: 'pattern'
      },
      {
        title: 'Predictive insight',
        description: `Based on current trends, expect 50% increase in ${subject} content consumption next week.`,
        relevanceScore: 0.65,
        type: 'predictive'
      }
    ]
  };
  
  res.json(mockInsights);
});

app.listen(PORT, () => {
  console.log(`Mock API server running on http://localhost:${PORT}`);
});
