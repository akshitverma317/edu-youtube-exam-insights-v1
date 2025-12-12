module.exports = async (req, res) => {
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
    
    res.status(200).json(mockInsights);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch insights' });
  }
};
