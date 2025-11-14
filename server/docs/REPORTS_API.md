# Reports API Documentation

## Overview

The Reports API provides comprehensive data export and analytics capabilities for your product management system. It supports both synchronous and asynchronous report generation, real-time job tracking, and multiple report formats.

## Features

- **Product Exports**: Export products in CSV or Excel format
- **Analytics Reports**: Generate summary analytics, inventory reports, category performance, and sales simulations
- **Async Processing**: Background job processing for large datasets
- **Real-time Tracking**: Monitor job progress and status
- **Download Management**: Secure file downloads with automatic cleanup
- **Queue Management**: View queue statistics and manage jobs

## Authentication

All report endpoints require a valid JWT token:
```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### 1. Product Export (Synchronous)

**GET** `/api/reports/products`

Generate a product report synchronously (best for smaller datasets).

**Query Parameters:**
- `format` (optional): `csv` or `xlsx` (default: `csv`)
- `categoryId` (optional): Filter by specific category ID

**Response:** Direct file download

**Example:**
```bash
# Download all products as CSV
curl -H "Authorization: Bearer <token>" "http://localhost:3000/api/reports/products"

# Download electronics products as Excel
curl -H "Authorization: Bearer <token>" "http://localhost:3000/api/reports/products?format=xlsx&categoryId=1"
```

### 2. Product Export (Asynchronous)

**GET** `/api/reports/products/async`

Start a background job to generate a product report (recommended for large datasets).

**Query Parameters:**
- `format` (optional): `csv` or `xlsx` (default: `csv`)
- `categoryId` (optional): Filter by specific category ID

**Response:**
```json
{
  "message": "Report generation started",
  "jobId": "1234567890_abc123",
  "format": "csv",
  "status": "queued",
  "estimatedTime": "2-5 minutes"
}
```

### 3. Analytics Reports

**GET** `/api/reports/analytics`

Generate comprehensive analytics reports.

**Query Parameters:**
- `type` (optional): Report type
  - `summary_analytics` (default): Overview with statistics
  - `inventory_report`: Inventory analysis with stock levels
  - `category_performance`: Category-wise performance metrics
  - `sales_simulation`: Simulated sales data (30 days)

**Response:**
```json
{
  "message": "Analytics report generation started",
  "jobId": "1234567890_def456",
  "type": "summary_analytics",
  "status": "queued",
  "estimatedTime": "3-7 minutes"
}
```

### 4. Job Status

**GET** `/api/reports/status/:jobId`

Check the status and progress of a report generation job.

**Response:**
```json
{
  "jobId": "1234567890_def456",
  "status": "processing",
  "progress": 65,
  "createdAt": "2023-12-01T10:00:00.000Z",
  "startedAt": "2023-12-01T10:00:05.000Z",
  "completedAt": null,
  "message": "Generating analytics report..."
}
```

**Status Values:**
- `queued`: Job is waiting in queue
- `processing`: Job is currently running
- `completed`: Job finished successfully
- `failed`: Job failed with an error
- `cancelled`: Job was cancelled

### 5. User Reports

**GET** `/api/reports/my-reports`

Get all reports for the authenticated user.

**Response:**
```json
{
  "reports": [
    {
      "jobId": "1234567890_def456",
      "type": "summary_analytics",
      "status": "completed",
      "progress": 100,
      "createdAt": "2023-12-01T10:00:00.000Z",
      "completedAt": "2023-12-01T10:03:45.000Z",
      "downloadUrl": "/api/reports/download/1234567890_def456",
      "filename": "summary-analytics-2023-12-01T10-03-45-123Z.xlsx",
      "recordCount": 300,
      "error": null
    }
  ],
  "total": 1
}
```

### 6. Download Report

**GET** `/api/reports/download/:jobId`

Download a completed report file.

**Response:** Direct file download with appropriate headers

### 7. Queue Statistics

**GET** `/api/reports/queue/stats`

Get current queue statistics and system performance.

**Response:**
```json
{
  "queue": {
    "total": 5,
    "queued": 2,
    "processing": 1,
    "completed": 2,
    "failed": 0,
    "processingCapacity": 2
  },
  "timestamp": "2023-12-01T10:05:00.000Z"
}
```

### 8. Cancel Job

**DELETE** `/api/reports/jobs/:jobId`

Cancel a queued or processing job.

**Response:**
```json
{
  "message": "Job cancelled successfully",
  "jobId": "1234567890_def456",
  "status": "cancelled"
}
```

## Report Types

### Summary Analytics
- **Format**: Excel (.xlsx)
- **Sheets**: Overview, Categories, Price Distribution
- **Metrics**: Total products, categories, average price, price ranges

### Inventory Report
- **Format**: Excel (.xlsx)
- **Sheets**: Inventory, Summary
- **Metrics**: Stock levels, total value, low stock alerts

### Category Performance
- **Format**: Excel (.xlsx)
- **Sheets**: Category Performance, Chart Data
- **Metrics**: Product count per category, total value, percentages

### Sales Simulation
- **Format**: Excel (.xlsx)
- **Sheets**: Daily Sales, Summary
- **Metrics**: 30-day simulated sales data, revenue trends

## Error Handling

### Common Error Responses

**400 Bad Request:**
```json
{
  "message": "Invalid format. Use csv or xlsx"
}
```

**401 Unauthorized:**
```json
{
  "message": "No token, authorization denied"
}
```

**404 Not Found:**
```json
{
  "message": "Job not found"
}
```

**500 Server Error:**
```json
{
  "message": "Error generating report",
  "error": "Database connection failed"
}
```

## Rate Limiting

- Reports are subject to the global API rate limit (100 requests per 15 minutes)
- Maximum 3 concurrent jobs per user
- Jobs are automatically cleaned up after 24 hours

## File Management

- Generated files are temporarily stored in the uploads directory
- Files are automatically deleted after download or after 24 hours
- Maximum file size: 50MB
- Supported formats: CSV, Excel (.xlsx)

## Performance Considerations

### Synchronous vs Asynchronous

- **Synchronous**: Use for datasets < 1,000 records
- **Asynchronous**: Use for datasets > 1,000 records or complex analytics

### Queue Processing

- Jobs are processed in FIFO order
- Maximum 3 concurrent jobs system-wide
- Progress updates are logged every 10% completion

### Best Practices

1. Use async endpoints for large datasets
2. Monitor job status before attempting download
3. Clean up completed jobs regularly
4. Use appropriate file formats (CSV for data, Excel for analytics)

## Examples

### Complete Workflow

1. **Start an analytics report:**
```bash
curl -X GET "http://localhost:3000/api/reports/analytics?type=summary_analytics" \
  -H "Authorization: Bearer <token>"
```

2. **Monitor progress:**
```bash
curl -X GET "http://localhost:3000/api/reports/status/1234567890_def456" \
  -H "Authorization: Bearer <token>"
```

3. **Download when complete:**
```bash
curl -X GET "http://localhost:3000/api/reports/download/1234567890_def456" \
  -H "Authorization: Bearer <token>" \
  -o "analytics-report.xlsx"
```

### Batch Operations

```javascript
// Generate multiple reports
const reportTypes = ['summary_analytics', 'inventory_report', 'category_performance'];
const jobs = [];

for (const type of reportTypes) {
  const response = await fetch(`/api/reports/analytics?type=${type}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const job = await response.json();
  jobs.push(job);
}

// Monitor all jobs
const checkJobs = async () => {
  for (const job of jobs) {
    const status = await fetch(`/api/reports/status/${job.jobId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log(await status.json());
  }
};
```

## Integration with Frontend

The reports API is designed to work seamlessly with frontend applications:

1. **Real-time Updates**: Use polling or WebSockets for job status
2. **Progress Indicators**: Display progress bars for long-running jobs
3. **Download Management**: Handle file downloads and error states
4. **User Experience**: Show appropriate loading states and notifications

## Security

- All endpoints require authentication
- File downloads are validated against job ownership
- Automatic cleanup prevents storage overflow
- Input validation prevents injection attacks
- Rate limiting prevents abuse
