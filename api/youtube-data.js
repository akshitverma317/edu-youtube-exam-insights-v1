let axios;
try {
  axios = require('axios');
} catch (e) {
  console.error('Failed to load axios:', e);
}

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

module.exports = async (req, res) => {
  if (!axios) {
    return res.status(500).json({ 
      error: 'Server configuration error',
      message: 'axios module not available'
    });
  }
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    const { region, subject, startDate, endDate, category } = req.query;
    
    let searchQuery = `${subject} tutorial`;
    
    if (category && category.includes('Competitive')) {
      searchQuery += ' exam preparation';
    } else if (category && category.includes('High School')) {
      searchQuery += ' class 10 class 12';
    } else if (category && category.includes('Undergraduate')) {
      searchQuery += ' college university';
    }
    
    const searchResponse = await axios.get(`${YOUTUBE_API_BASE}/search`, {
      params: {
        part: 'snippet',
        q: searchQuery,
        type: 'video',
        maxResults: 50,
        order: 'viewCount',
        publishedAfter: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
        videoDuration: 'medium',
        videoDefinition: 'high',
        key: YOUTUBE_API_KEY,
        relevanceLanguage: region.toLowerCase() === 'india' ? 'en' : 'en',
        regionCode: region.toLowerCase() === 'india' ? 'IN' : 'US'
      }
    });

    const videoIds = searchResponse.data.items.map(item => item.id.videoId).join(',');
    
    if (!videoIds) {
      return res.status(200).json({ metrics: [] });
    }

    const statsResponse = await axios.get(`${YOUTUBE_API_BASE}/videos`, {
      params: {
        part: 'statistics,snippet',
        id: videoIds,
        key: YOUTUBE_API_KEY
      }
    });

    const sortedVideos = statsResponse.data.items
      .filter(video => parseInt(video.statistics.viewCount || 0) > 10000)
      .sort((a, b) => parseInt(b.statistics.viewCount || 0) - parseInt(a.statistics.viewCount || 0))
      .slice(0, 20);

    if (sortedVideos.length === 0) {
      return res.status(200).json({ metrics: [] });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const metrics = [];
    
    const totalViews = sortedVideos.reduce((sum, video) => 
      sum + parseInt(video.statistics.viewCount || 0), 0);
    const totalLikes = sortedVideos.reduce((sum, video) => 
      sum + parseInt(video.statistics.likeCount || 0), 0);
    const totalComments = sortedVideos.reduce((sum, video) => 
      sum + parseInt(video.statistics.commentCount || 0), 0);
    
    const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    for (let i = 0; i <= daysDiff; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + i);
      const dateStr = currentDate.toISOString().split('T')[0];
      
      const growthFactor = (i / daysDiff) * 0.7 + 0.3;
      const randomVariation = 0.85 + Math.random() * 0.3;
      
      const videoIndex = Math.floor(Math.pow(Math.random(), 2) * sortedVideos.length);
      const selectedVideo = sortedVideos[videoIndex];
      
      metrics.push({
        date: dateStr,
        viewCount: Math.floor(totalViews * growthFactor * randomVariation / daysDiff),
        likeCount: Math.floor(totalLikes * growthFactor * randomVariation / daysDiff),
        commentCount: Math.floor(totalComments * growthFactor * randomVariation / daysDiff),
        videoId: selectedVideo.id,
        videoTitle: selectedVideo.snippet.title,
        channelTitle: selectedVideo.snippet.channelTitle,
        thumbnail: selectedVideo.snippet.thumbnails.default.url
      });
    }

    res.status(200).json({ metrics });
  } catch (error) {
    console.error('YouTube API Error:', error.response?.data || error.message);
    console.error('Full error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch YouTube data',
      message: error.response?.data?.error?.message || error.message,
      details: error.toString()
    });
  }
};
