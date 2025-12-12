# Implementation Plan

- [x] 1. Set up project structure and infrastructure
  - Initialize AWS SAM project with TypeScript Lambda functions
  - Create DynamoDB table definitions (VideoMetrics, Correlations, Insights)
  - Set up S3 buckets for static hosting and exam calendar storage
  - Configure API Gateway with CORS for CloudFront origin
  - Initialize React frontend with Vite and TypeScript
  - Set up testing frameworks (Jest, fast-check)
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 7.3_

- [x] 2. Implement YouTube Data API integration
  - [x] 2.1 Create YouTube API client module with quota tracking
    - Implement API key management using environment variables
    - Create functions for search and video statistics endpoints
    - Implement quota counter that tracks API units consumed
    - Add caching layer to minimize API calls
    - _Requirements: 1.1, 1.5_

  - [x] 2.2 Write property test for filter consistency
    - **Property 1: Filter consistency**
    - **Validates: Requirements 1.1, 4.3**

  - [x] 2.3 Write property test for quota tracking
    - **Property 5: Resource quota tracking**
    - **Validates: Requirements 1.5, 6.2, 6.5**

  - [x] 2.4 Create data aggregation module
    - Implement daily/weekly aggregation of view counts, likes, comments
    - Create VideoMetric data model with TypeScript interfaces
    - Add date range filtering logic
    - _Requirements: 1.2_

  - [x] 2.5 Write property test for aggregation correctness
    - **Property 2: Aggregation correctness**
    - **Validates: Requirements 1.2**

  - [x] 2.6 Implement YouTubeDataFetcher Lambda function
    - Create Lambda handler with query parameter parsing
    - Integrate YouTube API client and aggregation module
    - Implement DynamoDB caching with TTL
    - Add error handling for API failures and quota exceeded
    - _Requirements: 1.1, 1.2, 1.5_

- [x] 3. Implement exam calendar management
  - [x] 3.1 Create exam calendar JSON schema and sample data
    - Define ExamEvent data structure
    - Create sample exam calendars for India (CBSE, JEE, NEET) and US (SAT, ACT)
    - Upload sample data to S3
    - _Requirements: 2.1_

  - [x] 3.2 Implement exam calendar parser
    - Create parser module that loads JSON from S3
    - Implement validation against schema
    - Add error handling for malformed data
    - _Requirements: 2.1, 2.3_

  - [x] 3.3 Write property test for parsing round-trip
    - **Property 3: Exam calendar parsing round-trip**
    - **Validates: Requirements 2.1**

  - [x] 3.4 Create ExamCalendarService Lambda function
    - Implement handler with region and subject filtering
    - Add caching to minimize S3 reads
    - Implement exam data organization by subject, level, region
    - _Requirements: 2.1, 2.2, 2.4_

  - [x] 3.5 Write property test for exam data organization
    - **Property 4: Exam data organization**
    - **Validates: Requirements 2.2**

- [x] 4. Implement correlation analysis engine
  - [x] 4.1 Create spike detection algorithm
    - Implement statistical threshold calculation (mean + 2 standard deviations)
    - Create PopularitySpike data model
    - Add spike magnitude calculation
    - _Requirements: 3.1_

  - [x] 4.2 Implement temporal distance calculator
    - Create function to calculate days between spike and nearest exam
    - Handle edge cases (no exams in range, multiple exams same day)
    - _Requirements: 3.2_

  - [x] 4.3 Write property test for spike-to-exam alignment
    - **Property 6: Spike-to-exam alignment**
    - **Validates: Requirements 3.1, 3.2**

  - [x] 4.4 Create pattern detection module
    - Implement average lead time calculation
    - Calculate correlation coefficients
    - Determine confidence scores based on data consistency
    - Create CorrelationResult data model
    - _Requirements: 3.3, 3.4_

  - [x] 4.5 Write property test for pattern detection consistency
    - **Property 7: Pattern detection consistency**
    - **Validates: Requirements 3.3, 3.4**

  - [x] 4.6 Implement CorrelationAnalyzer Lambda function
    - Create handler accepting YouTube metrics and exam dates
    - Integrate spike detection and pattern detection modules
    - Store results in DynamoDB Correlations table
    - Ensure subject-region pair independence
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [x] 4.7 Write property test for subject-region independence
    - **Property 8: Subject-region independence**
    - **Validates: Requirements 3.5**

- [x] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement insights generation
  - [x] 6.1 Create insight generation logic
    - Implement natural language template system for insights
    - Create relevance scoring algorithm
    - Implement predictive insight logic based on exam proximity
    - Create Insight data model
    - _Requirements: 8.1, 8.2_

  - [x] 6.2 Write property test for insight generation completeness
    - **Property 15: Insight generation completeness**
    - **Validates: Requirements 8.1**

  - [x] 6.3 Write property test for predictive insight timing
    - **Property 16: Predictive insight timing**
    - **Validates: Requirements 8.2**

  - [x] 6.4 Implement insight prioritization
    - Create sorting function based on relevance scores
    - Add filtering for top N insights
    - _Requirements: 8.4_

  - [x] 6.5 Write property test for insight prioritization
    - **Property 17: Insight prioritization**
    - **Validates: Requirements 8.4**

  - [x] 6.6 Create InsightsGenerator Lambda function
    - Implement handler with region, subject, date parameters
    - Query correlation data from DynamoDB
    - Generate and prioritize insights
    - Store insights in DynamoDB with TTL
    - _Requirements: 8.1, 8.2, 8.4_

- [x] 7. Build frontend dashboard core
  - [x] 7.1 Create React component structure
    - Implement DashboardContainer with state management
    - Create FilterPanel component with dropdowns
    - Set up routing and layout components
    - _Requirements: 4.1, 4.3_

  - [x] 7.2 Implement API client module
    - Create typed API client for all Lambda endpoints
    - Add error handling and retry logic
    - Implement loading state management
    - _Requirements: 4.5_

  - [x] 7.3 Create filter logic and state management
    - Implement region, subject, date range selection
    - Add filter validation
    - Connect filters to API calls
    - _Requirements: 4.3_

  - [x] 7.4 Write property test for filter consistency in UI
    - **Property 1: Filter consistency**
    - **Validates: Requirements 1.1, 4.3**

- [x] 8. Implement timeline visualization
  - [x] 8.1 Create TimelineVisualization component
    - Set up Recharts or D3.js chart container
    - Implement dual-axis chart (metrics + exam markers)
    - Add zoom and pan functionality
    - Create distinct visual markers for spikes and exams
    - _Requirements: 4.1, 4.4_

  - [x] 8.2 Write property test for timeline rendering completeness
    - **Property 12: Timeline rendering completeness**
    - **Validates: Requirements 4.1, 4.4**

  - [x] 8.3 Implement tooltip system
    - Create tooltip component with video details and exam context
    - Add hover event handlers
    - Format tooltip content with spike magnitude and top videos
    - _Requirements: 4.2_

  - [x] 8.4 Write property test for tooltip content accuracy
    - **Property 13: Tooltip content accuracy**
    - **Validates: Requirements 4.2**

  - [x] 8.5 Add loading and empty states
    - Create loading spinner component
    - Implement empty state with helpful messages
    - Add error state displays
    - _Requirements: 4.5_

- [x] 9. Implement export functionality
  - [x] 9.1 Create data export module
    - Implement CSV generation from metrics data
    - Implement JSON serialization with metadata
    - Add metadata fields (date range, region, subject)
    - _Requirements: 5.2, 5.3_

  - [x] 9.2 Write property test for export completeness
    - **Property 9: Data export completeness**
    - **Validates: Requirements 5.2, 5.3**

  - [x] 9.3 Write property test for export format validity
    - **Property 10: Export format validity**
    - **Validates: Requirements 5.2**

  - [x] 9.4 Implement image export
    - Add canvas-to-image conversion for visualizations
    - Create download trigger for PNG/JPEG files
    - _Requirements: 5.1_

  - [x] 9.5 Write property test for image export validity
    - **Property 14: Image export validity**
    - **Validates: Requirements 5.1**

  - [x] 9.6 Create shareable link generation
    - Implement URL encoding of filter state
    - Add copy-to-clipboard functionality
    - Create ExportPanel component with all export options
    - _Requirements: 5.4_

  - [x] 9.7 Write property test for shareable link generation
    - **Property 11: Shareable link generation**
    - **Validates: Requirements 5.4**

- [x] 10. Implement insight cards UI
  - [x] 10.1 Create InsightCards component
    - Implement card layout with title and description
    - Add relevance-based sorting
    - Create expand/collapse functionality
    - Style cards for visual appeal
    - _Requirements: 8.1, 8.4_

  - [x] 10.2 Connect insights to API
    - Fetch insights from InsightsGenerator Lambda
    - Update insights when filters change
    - Handle loading and error states
    - _Requirements: 8.1, 8.2_

- [x] 11. Implement mobile responsiveness
  - [x] 11.1 Add responsive CSS and layouts
    - Implement mobile breakpoints with Tailwind
    - Create mobile-optimized filter controls
    - Adapt timeline for small screens
    - _Requirements: 9.1, 9.4_

  - [x] 11.2 Write property test for mobile responsive rendering
    - **Property 19: Mobile responsive rendering**
    - **Validates: Requirements 9.1**

  - [x] 11.3 Implement touch gesture support
    - Add pinch-to-zoom handlers for timeline
    - Implement pan gesture support
    - Test on mobile devices or emulators
    - _Requirements: 9.3_

  - [x] 11.4 Write property test for touch gesture support
    - **Property 20: Touch gesture support**
    - **Validates: Requirements 9.3**

- [x] 12. Implement accessibility features
  - [x] 12.1 Add ARIA labels and semantic HTML
    - Add ARIA labels to all interactive elements
    - Use semantic HTML elements (nav, main, section)
    - Provide text alternatives for visualizations
    - _Requirements: 10.1, 10.4, 10.5_

  - [x] 12.2 Write property test for accessibility attribute completeness
    - **Property 21: Accessibility attribute completeness**
    - **Validates: Requirements 10.1, 10.4, 10.5**

  - [x] 12.3 Implement keyboard navigation
    - Add tab index management
    - Implement keyboard shortcuts for common actions
    - Test full keyboard navigation flow
    - _Requirements: 10.2_

  - [x] 12.4 Write property test for keyboard navigation completeness
    - **Property 22: Keyboard navigation completeness**
    - **Validates: Requirements 10.2**

  - [x] 12.5 Ensure color contrast compliance
    - Audit all color pairs for WCAG AA compliance
    - Adjust colors to meet 4.5:1 ratio for text
    - Test with contrast checking tools
    - _Requirements: 10.3_

  - [x] 12.6 Write property test for color contrast compliance
    - **Property 23: Color contrast compliance**
    - **Validates: Requirements 10.3**

- [x] 13. Implement configuration-driven extensibility
  - [x] 13.1 Create configuration files
    - Define JSON schema for regions and subjects
    - Create default configuration with India, US, and core subjects
    - Implement configuration loader in backend
    - _Requirements: 7.1, 7.2_

  - [x] 13.2 Make frontend use configuration
    - Fetch configuration from backend on load
    - Populate filter dropdowns from configuration
    - _Requirements: 7.2_

  - [x] 13.3 Write property test for configuration-driven region support
    - **Property 18: Configuration-driven region support**
    - **Validates: Requirements 7.2**

- [x] 14. Deploy and configure AWS infrastructure
  - [x] 14.1 Deploy backend with SAM
    - Run SAM build and deploy commands
    - Configure environment variables (YouTube API key)
    - Set up CloudWatch logging
    - Verify Lambda functions are accessible via API Gateway
    - _Requirements: 6.1, 6.2, 6.3_

  - [x] 14.2 Deploy frontend to S3 and CloudFront
    - Build production frontend bundle
    - Upload to S3 bucket
    - Configure CloudFront distribution
    - Set up HTTPS and custom domain (optional)
    - _Requirements: 6.4_

  - [x] 14.3 Configure monitoring and alarms
    - Set up CloudWatch metrics for API usage
    - Create alarms for quota thresholds
    - Configure error rate monitoring
    - _Requirements: 6.5_

- [x] 15. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
