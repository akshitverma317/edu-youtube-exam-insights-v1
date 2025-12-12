const fs = require('fs');
const path = require('path');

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
    
    const calendarPath = path.join(process.cwd(), 'backend', 'exam-calendars', `${region.toLowerCase()}-2024.json`);
    
    if (fs.existsSync(calendarPath)) {
      const calendarData = JSON.parse(fs.readFileSync(calendarPath, 'utf8'));
      
      let filteredExams = calendarData.exams || [];
      if (subject) {
        filteredExams = filteredExams.filter(exam => 
          exam.subject.toLowerCase() === subject.toLowerCase() ||
          exam.subject.toLowerCase().includes(subject.toLowerCase())
        );
      }
      
      res.status(200).json({ exams: filteredExams });
    } else {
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
      res.status(200).json(mockExams);
    }
  } catch (error) {
    console.error('Exam calendar error:', error);
    res.status(500).json({ error: 'Failed to load exam calendar' });
  }
};
