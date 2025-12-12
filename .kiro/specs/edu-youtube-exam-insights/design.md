# Design Document

## Overview

The Educational YouTube Exam Insights Dashboard is a serverless web application that correlates YouTube educational content trends with standardized exam schedules. The system architecture follows a three-tier pattern: a static frontend hosted on AWS S3/CloudFront, serverless backend APIs via AWS Lambda and API Gateway, and data storage using DynamoDB and S3. The application fetches YouTube video statistics through the YouTube Data API, processes exam calendar data, performs temporal correlation analysis, and presents interactive visualizations that reveal how student video consumption patterns change as exams approach.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    User[User Browser] --> CF[CloudFront CDN]
    CF --> S3[S3 Static Hosting]
    User --> APIG[API Gateway]
    APIG --> Lambda1[YouTube Data Fetcher Lambda]
    APIG --> Lambda2[Correlation Analysis Lambda]
    APIG --> Lambda3[Insights Generator Lambda]
    Lambda1 --> YT[YouTube Data API]
    Lambda1 --> DDB[(DynamoDB)]
    Lambda2 --> DDB
    Lambda3 --> DDB
    Lambda1 --> S3Data[S3 Data Storage]
    S3Data --> ExamCal[Exam Calendar JSON]
```

### Technology Stack

**Frontend:**
- React with TypeScript for type safety and component modularity
- Recharts or D3.js for interactive timeline visualizations
- Tailwind CSS for responsive, accessible styling
- Vite for fast development and optimized production builds

**Backend:**
- AWS Lambda (Node.js 18.x runtime) for serverless compute
- AWS API Gateway (REST API) for HTTP endpoints
- AWS DynamoDB for structured data storage (video metrics, correlations)
- AWS S3 for static hosting and exam calendar JSON files
- AWS CloudFront for CDN and HTTPS

**External APIs:**
- YouTube Data API v3 (search, videos endpoints)

**Development:**
- AWS SAM or Serverless Framework for infrastructure as code
- Jest for unit testing
- fast-check for property-based testing

## Components and Interfaces

### Frontend Components

**1. DashboardContainer**
- Root component managing application state
- Handles region, subject, and date range selection
- Coordinates data fetching from backend APIs

**2. FilterPanel**
- Dropdown selectors for region, subject, date range
- Emits filter change events to parent container
- Validates filter combinations

**3. TimelineVisualization**
- Renders combined chart with YouTube metrics and exam dates
- Implements hover tooltips showing video details and exam context
- Supports zoom and pan interactions
- Displays loading states and empty data messages

**4. InsightCards**
- Displays auto-generated insight summaries
- Prioritizes insights by relevance score
- Supports dismissal and expansion for details

**5. ExportPanel**
- Provides buttons for image and data export
- Generates shareable links
- Handles download triggers

### Backend Lambda Functions

**1. YouTubeDataFetcher**
- **Endpoint:** `GET /api/youtube-data`
- **Query Parameters:** `region`, `subject`, `startDate`, `endDate`
- **Responsibilities:**
  - Query YouTube Data API with search filters
  - Aggregate view counts, likes, comments by day/week
  - Cache results in DynamoDB with TTL
  - Respect API quota limits (10,000 units/day free tier)
- **Response:** JSON array of video metrics with timestamps

**2. ExamCalendarService**
- **Endpoint:** `GET /api/exam-calendar`
- **Query Parameters:** `region`, `subject`

- **Responsibilities:**
  - Load exam calendar JSON from S3
  - Filter by region and subject
  - Return structured exam dates
- **Response:** JSON array of exam events with dates and metadata

**3. CorrelationAnalyzer**
- **Endpoint:** `POST /api/analyze-correlation`
- **Request Body:** YouTube metrics array, exam dates array
- **Responsibilities:**
  - Detect popularity spikes using statistical thresholds
  - Calculate temporal distance between spikes and exams
  - Compute correlation coefficients
  - Identify patterns (e.g., average lead time)
- **Response:** JSON object with correlation metrics and patterns

**4. InsightsGenerator**
- **Endpoint:** `GET /api/insights`
- **Query Parameters:** `region`, `subject`, `currentDate`
- **Responsibilities:**
  - Retrieve correlation data from DynamoDB
  - Generate natural language insights
  - Predict upcoming trends based on exam proximity
  - Rank insights by relevance
- **Response:** JSON array of insight objects with text and metadata

## Data Models

### YouTubeVideoMetric
```typescript
interface YouTubeVideoMetric {
  id: string;                    // Composite key: region#subject#date
  region: string;                // "India", "US", "US-CA"
  subject: string;               // "Mathematics", "Science", etc.
  date: string;                  // ISO 8601 date
  viewCount: number;             // Aggregated views
  likeCount: number;             // Aggregated likes

  commentCount: number;          // Aggregated comments
  topVideos: VideoSummary[];     // Top 5 videos for that day
  ttl: number;                   // DynamoDB TTL (30 days)
}

interface VideoSummary {
  videoId: string;
  title: string;
  channelTitle: string;
  viewCount: number;
  publishedAt: string;
}
```

### ExamEvent
```typescript
interface ExamEvent {
  id: string;                    // Unique exam identifier
  name: string;                  // "JEE Main 2024", "SAT March"
  region: string;                // "India", "US"
  subject: string;               // "Mathematics", "Science", "General"
  level: string;                 // "High School", "Undergraduate"
  date: string;                  // ISO 8601 date
  registrationDeadline?: string; // Optional
  source: string;                // URL to official announcement
}
```

### CorrelationResult
```typescript
interface CorrelationResult {
  id: string;                    // region#subject#examId
  region: string;
  subject: string;
  examId: string;
  examDate: string;
  spikes: PopularitySpike[];
  correlationScore: number;      // -1 to 1
  averageLeadTime: number;       // Days before exam
  pattern: string;               // Description of pattern
  confidence: number;            // 0 to 1
  createdAt: string;
}

interface PopularitySpike {
  date: string;
  magnitude: number;             // Percentage increase
  daysBeforeExam: number;
  topVideos: VideoSummary[];
}
```

### Insight
```typescript
interface Insight {

  id: string;
  region: string;
  subject: string;
  type: 'spike' | 'prediction' | 'pattern';
  title: string;
  description: string;
  relevanceScore: number;        // 0 to 1
  relatedExam?: string;
  createdAt: string;
}
```

### DynamoDB Table Structure

**Table: VideoMetrics**
- Partition Key: `region#subject`
- Sort Key: `date`
- GSI: `date-index` for time-range queries
- TTL: 30 days for automatic cleanup

**Table: Correlations**
- Partition Key: `region#subject`
- Sort Key: `examId`
- No TTL (historical data)

**Table: Insights**
- Partition Key: `region#subject`
- Sort Key: `createdAt`
- TTL: 90 days

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Before defining properties, let me analyze the acceptance criteria for testability:


### Core Data Processing Properties

**Property 1: Filter consistency**
*For any* YouTube data fetch request with specified region and subject filters, all returned video metrics should match both the region and subject criteria.
**Validates: Requirements 1.1, 4.3**

**Property 2: Aggregation correctness**
*For any* collection of individual video metrics over a time period, the aggregated view count, like count, and comment count should equal the sum of the individual metrics for that period.
**Validates: Requirements 1.2**

**Property 3: Exam calendar parsing round-trip**
*For any* valid exam calendar JSON structure, parsing the JSON and then serializing it back should produce an equivalent data structure with all exam events preserved.
**Validates: Requirements 2.1**

**Property 4: Exam data organization**
*For any* set of exam events stored in the system, querying by a specific region, subject, and level combination should return only events matching all three criteria.
**Validates: Requirements 2.2**

**Property 5: Resource quota tracking**
*For any* sequence of API calls or storage operations, the system's quota tracker should accurately count the total usage and prevent operations that would exceed configured limits.
**Validates: Requirements 1.5, 6.2, 6.5**

### Correlation Analysis Properties

**Property 6: Spike-to-exam alignment**
*For any* popularity spike and set of exam dates with matching subject and region, the calculated temporal distance should equal the minimum number of days between the spike date and any relevant exam date.
**Validates: Requirements 3.1, 3.2**

**Property 7: Pattern detection consistency**
*For any* set of correlation data where spikes consistently occur N days before exams, the system should identify this pattern and report N as the average lead time with appropriate confidence.
**Validates: Requirements 3.3, 3.4**

**Property 8: Subject-region independence**
*For any* two different subject-region pairs analyzed simultaneously, the correlation results for one pair should not affect the correlation results for the other pair.
**Validates: Requirements 3.5**

### Export and Serialization Properties

**Property 9: Data export completeness**
*For any* data export request, the generated CSV or JSON file should contain all selected data points and include metadata fields for date range, region, and subject filters.
**Validates: Requirements 5.2, 5.3**

**Property 10: Export format validity**
*For any* exported data file, parsing it with a standard CSV or JSON parser should succeed without errors and produce a valid data structure.
**Validates: Requirements 5.2**

**Property 11: Shareable link generation**
*For any* visualization state with specific filters applied, the generated shareable link should encode all filter parameters and produce a valid URL format.
**Validates: Requirements 5.4**

### UI Rendering and Interaction Properties

**Property 12: Timeline rendering completeness**
*For any* set of YouTube metrics and exam dates, the rendered timeline visualization should include visual representations of all data points with distinct markers for spikes and exam dates.
**Validates: Requirements 4.1, 4.4**

**Property 13: Tooltip content accuracy**
*For any* popularity spike with associated video data, hovering over the spike should generate a tooltip containing the spike date, magnitude, top video titles, and nearest exam information.
**Validates: Requirements 4.2**

**Property 14: Image export validity**
*For any* visualization rendered on screen, the exported image should be a valid PNG or JPEG file with dimensions matching the visualization bounds.
**Validates: Requirements 5.1**

### Insight Generation Properties

**Property 15: Insight generation completeness**
*For any* completed correlation analysis with detected patterns, the system should generate at least one insight card describing the pattern.
**Validates: Requirements 8.1**

**Property 16: Predictive insight timing**
*For any* exam scheduled within 30 days and historical correlation data showing typical lead times, the system should generate a predictive insight if the current date falls within the expected spike window.
**Validates: Requirements 8.2**

**Property 17: Insight prioritization**
*For any* set of insights with different relevance scores, displaying the insights should present them in descending order of relevance score.
**Validates: Requirements 8.4**

### Configuration and Extensibility Properties

**Property 18: Configuration-driven region support**
*For any* region added to the configuration file, the system should recognize and support that region in all filter dropdowns and API queries without code changes.
**Validates: Requirements 7.2**

### Mobile and Accessibility Properties

**Property 19: Mobile responsive rendering**
*For any* viewport width less than 768 pixels, the dashboard should render with mobile-optimized layouts and touch-friendly control sizes.
**Validates: Requirements 9.1**

**Property 20: Touch gesture support**
*For any* touch event sequence representing pinch-to-zoom or pan gestures on the timeline, the visualization should update its zoom level or pan position accordingly.
**Validates: Requirements 9.3**

**Property 21: Accessibility attribute completeness**
*For any* interactive element in the rendered dashboard, the HTML should include appropriate ARIA labels, semantic element types, and text alternatives for visual content.
**Validates: Requirements 10.1, 10.4, 10.5**

**Property 22: Keyboard navigation completeness**
*For any* sequence of Tab key presses, focus should move through all interactive elements in logical order without requiring mouse interaction.
**Validates: Requirements 10.2**

**Property 23: Color contrast compliance**
*For any* foreground-background color pair used in the visualization, the contrast ratio should meet or exceed WCAG AA standards (4.5:1 for normal text, 3:1 for large text).
**Validates: Requirements 10.3**

## Error Handling

### YouTube API Errors
- **Quota Exceeded:** Cache previous results, display stale data with timestamp, notify user
- **Invalid API Key:** Log error, return 500 with generic message (don't expose key issues)
- **Network Timeout:** Retry with exponential backoff (max 3 attempts), fallback to cached data
- **Invalid Query:** Validate inputs before API call, return 400 with specific validation errors

### Exam Calendar Errors
- **Missing File:** Return empty array with warning message, log to CloudWatch
- **Parse Error:** Validate JSON schema, return partial data if possible, log malformed entries
- **Outdated Data:** Display last updated timestamp, provide manual refresh option

### DynamoDB Errors
- **Throttling:** Implement exponential backoff, use on-demand billing mode
- **Item Not Found:** Return empty result set, don't treat as error
- **Validation Error:** Return 400 with field-specific error messages

### Frontend Errors
- **API Failure:** Display user-friendly error message, provide retry button
- **Empty Data:** Show empty state with helpful message and suggestions
- **Export Failure:** Log error, notify user, offer alternative export formats

## Testing Strategy

### Unit Testing
The system will use Jest for unit testing with the following focus areas:

**Data Processing:**
- Test YouTube API response parsing with sample responses
- Test aggregation functions with known input/output pairs
- Test date range filtering with boundary cases (start of month, end of year)
- Test spike detection algorithm with synthetic data containing known spikes

**Correlation Logic:**
- Test distance calculation between specific dates
- Test pattern detection with manufactured datasets showing clear patterns
- Test edge cases: no exams in range, no spikes detected, single data point

**Insight Generation:**
- Test insight text generation with sample correlation results
- Test relevance scoring with different pattern strengths
- Test prediction logic with various exam proximity scenarios

**Export Functions:**
- Test CSV generation with sample data
- Test JSON serialization with complex nested objects
- Test image export with mock canvas API

### Property-Based Testing
The system will use fast-check for property-based testing with a minimum of 100 iterations per test. Each property-based test will be tagged with a comment explicitly referencing the correctness property from this design document using the format: `**Feature: edu-youtube-exam-insights, Property {number}: {property_text}**`

**Property Test Coverage:**
- **Property 1 (Filter consistency):** Generate random regions, subjects, and video datasets; verify filtering
- **Property 2 (Aggregation correctness):** Generate random metric arrays; verify sum equals aggregate
- **Property 3 (Parsing round-trip):** Generate random exam calendar structures; verify parse-serialize identity
- **Property 4 (Exam data organization):** Generate random exam events; verify query filtering
- **Property 5 (Quota tracking):** Generate random operation sequences; verify quota counting
- **Property 6 (Spike-to-exam alignment):** Generate random spikes and exam dates; verify distance calculation
- **Property 7 (Pattern detection):** Generate datasets with known patterns; verify detection
- **Property 8 (Subject-region independence):** Generate multiple subject-region pairs; verify isolation
- **Property 9 (Export completeness):** Generate random datasets; verify exports contain all data
- **Property 10 (Export format validity):** Generate random exports; verify parseable format
- **Property 11 (Shareable link generation):** Generate random filter states; verify valid URLs
- **Property 12 (Timeline rendering):** Generate random metrics and exams; verify all rendered
- **Property 13 (Tooltip content):** Generate random spikes; verify tooltip contains required fields
- **Property 14 (Image export):** Generate random visualizations; verify valid image format
- **Property 15 (Insight generation):** Generate random correlations; verify insights created
- **Property 16 (Predictive insight timing):** Generate exam schedules; verify predictions at right time
- **Property 17 (Insight prioritization):** Generate random insights; verify sort order
- **Property 18 (Configuration-driven regions):** Generate random region configs; verify recognition
- **Property 19 (Mobile responsive):** Generate random viewport sizes; verify mobile layouts
- **Property 20 (Touch gesture support):** Generate random touch events; verify zoom/pan
- **Property 21 (Accessibility attributes):** Generate random components; verify ARIA labels present
- **Property 22 (Keyboard navigation):** Generate random UI states; verify tab order
- **Property 23 (Color contrast):** Generate random color pairs; verify contrast ratios

### Integration Testing
- Test complete data flow: YouTube API → Lambda → DynamoDB → Frontend
- Test filter changes triggering correct API calls and UI updates
- Test export functionality end-to-end with real data
- Test mobile responsive behavior across different device sizes

### Performance Testing
- Verify Lambda cold start times under 3 seconds
- Verify API response times under 2 seconds for cached data
- Verify timeline rendering with 365 data points completes under 1 second
- Verify DynamoDB queries return within 500ms

## Deployment Strategy

### Infrastructure as Code
Use AWS SAM template defining:
- Lambda functions with appropriate memory and timeout settings
- API Gateway with CORS configuration
- DynamoDB tables with on-demand billing
- S3 buckets with CloudFront distribution
- IAM roles with least-privilege permissions

### CI/CD Pipeline
1. **Build:** Run tests, lint code, build frontend bundle
2. **Deploy Backend:** SAM deploy to AWS (dev/prod environments)
3. **Deploy Frontend:** Upload static assets to S3, invalidate CloudFront cache
4. **Smoke Tests:** Verify API endpoints respond, frontend loads

### Monitoring
- CloudWatch Logs for Lambda execution logs
- CloudWatch Metrics for API Gateway request counts
- Custom metrics for quota usage tracking
- Alarms for error rates exceeding thresholds

## Security Considerations

- **API Keys:** Store YouTube API key in AWS Secrets Manager, access via Lambda environment variables
- **CORS:** Configure API Gateway to allow only CloudFront distribution origin
- **Input Validation:** Validate all user inputs on backend before processing
- **Rate Limiting:** Implement API Gateway throttling to prevent abuse
- **Data Privacy:** No user authentication means no PII collection; all data is public YouTube statistics
- **HTTPS Only:** Enforce HTTPS via CloudFront, redirect HTTP to HTTPS

## Future Enhancements

- Support for additional regions (UK, Canada, Australia)
- Support for additional subjects (Languages, Arts, Computer Science)
- Machine learning models for more accurate trend prediction
- Email notifications for predicted spikes
- Comparison mode to view multiple regions/subjects side-by-side
- Historical pattern analysis across multiple years
- Integration with additional video platforms (Khan Academy, Coursera)
