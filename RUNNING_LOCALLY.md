# Running the Application Locally

## Current Status: ✅ RUNNING

Both the frontend and mock API server are currently running!

### Services Running:

1. **Mock API Server**: http://localhost:3001
   - Provides mock data for YouTube metrics, exam calendars, correlations, and insights
   - No AWS deployment needed for testing

2. **Frontend Dashboard**: http://localhost:3000
   - React application with full UI
   - Connected to mock API server

### How to Use:

1. Open your browser and navigate to: **http://localhost:3000**

2. Use the dashboard:
   - Select a region (India or US)
   - Select a subject (Math, Science, etc.)
   - Select a date range
   - View the timeline visualization with exam markers
   - See auto-generated insights
   - Export data as JSON/CSV

### Mock Data Provided:

The mock server returns realistic sample data including:
- YouTube video metrics (views, likes, comments)
- Exam schedules (JEE/NEET for India, SAT/ACT for US)
- Correlation analysis (spikes detected 3 days before exams)
- AI-generated insights about viewing patterns

### To Stop the Servers:

You can stop the servers from the Kiro IDE process manager or by pressing Ctrl+C in the terminals.

### Next Steps (Optional):

If you want to deploy to AWS with real data:
1. Configure YouTube API key in AWS Secrets Manager
2. Run `sam build && sam deploy --guided` in the backend directory
3. Update `VITE_API_BASE_URL` environment variable to point to your API Gateway URL
4. Rebuild and redeploy the frontend

### Files Modified:

- `frontend/src/api/client.ts` - Updated to use localhost:3001
- `mock-server/server.js` - Created mock API endpoints
- `mock-server/package.json` - Mock server dependencies

Enjoy testing the dashboard! 🎉
