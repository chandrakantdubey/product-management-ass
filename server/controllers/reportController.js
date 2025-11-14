const fs = require('fs');
const path = require('path');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const XLSX = require('xlsx');
const Product = require('../models/Product');
const reportQueue = require('../services/reportQueue');
const { generateReport } = require('../services/reportGenerators');

const generateProductReport = async (req, res) => {
  try {
    const { format, categoryId } = req.query;
    const reportFormat = format?.toLowerCase() || 'csv';
    
    if (!['csv', 'xlsx'].includes(reportFormat)) {
      return res.status(400).json({ message: 'Invalid format. Use csv or xlsx' });
    }

    // Generate report synchronously for smaller datasets
    const result = await generateReport('products_export', { format: reportFormat, categoryId }, (progress, message) => {
      console.log(`Report progress: ${progress}% - ${message}`);
    });

    // Set appropriate headers
    const contentType = reportFormat === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    
    // Stream the file to response
    const fileStream = fs.createReadStream(result.filepath);
    fileStream.pipe(res);

    // Clean up file after sending
    fileStream.on('end', () => {
      try {
        fs.unlinkSync(result.filepath);
      } catch (error) {
        console.error('Error cleaning up report file:', error);
      }
    });

  } catch (error) {
    console.error('Generate report error:', error);
    res.status(500).json({ message: 'Error generating report', error: error.message });
  }
};

const generateProductReportAsync = async (req, res) => {
  try {
    const { format, categoryId } = req.query;
    const reportFormat = format?.toLowerCase() || 'csv';
    
    if (!['csv', 'xlsx'].includes(reportFormat)) {
      return res.status(400).json({ message: 'Invalid format. Use csv or xlsx' });
    }

    // Add job to queue
    const job = reportQueue.addJob({
      type: 'products_export',
      params: { format: reportFormat, categoryId },
      userId: req.user.id
    });

    res.json({
      message: 'Report generation started',
      jobId: job.id,
      format: reportFormat,
      status: job.status,
      estimatedTime: '2-5 minutes'
    });

  } catch (error) {
    console.error('Initiate report generation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

async function generateCSV(products, filepath) {
  const csvWriter = createCsvWriter({
    path: filepath,
    header: [
      { id: 'unique_id', title: 'Product ID' },
      { id: 'name', title: 'Product Name' },
      { id: 'price', title: 'Price' },
      { id: 'category_name', title: 'Category' },
      { id: 'image', title: 'Image URL' },
      { id: 'created_at', title: 'Created Date' }
    ]
  });

  // Format data for CSV
  const formattedData = products.map(product => ({
    unique_id: product.unique_id,
    name: product.name,
    price: product.price.toString(),
    category_name: product.category_name || 'N/A',
    image: product.image || '',
    created_at: new Date(product.created_at).toLocaleString()
  }));

  await csvWriter.writeRecords(formattedData);
}

async function generateXLSX(products, filepath) {
  // Format data for XLSX
  const formattedData = products.map(product => ({
    'Product ID': product.unique_id,
    'Product Name': product.name,
    'Price': product.price,
    'Category': product.category_name || 'N/A',
    'Image URL': product.image || '',
    'Created Date': new Date(product.created_at).toLocaleString()
  }));

  // Create workbook
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(formattedData);

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Products Report');

  // Write file
  XLSX.writeFile(workbook, filepath);
}

async function processReportGeneration(jobId, format, categoryId) {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `products-report-${jobId}-${timestamp}.${format}`;
    const filepath = path.join(process.env.UPLOAD_PATH || './uploads', filename);

    // Get products data
    const products = await Product.getAllForExport(categoryId ? parseInt(categoryId) : null);
    
    if (products.length === 0) {
      throw new Error('No products found');
    }

    // Ensure uploads directory exists
    const uploadDir = process.env.UPLOAD_PATH || './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Generate report
    if (format === 'csv') {
      await generateCSV(products, filepath);
    } else {
      await generateXLSX(products, filepath);
    }

    return {
      jobId,
      filename,
      filepath,
      recordCount: products.length,
      format
    };

  } catch (error) {
    throw error;
  }
}

const getReportStatus = async (req, res) => {
  try {
    const { jobId } = req.params;
    
    const job = reportQueue.getJob(jobId);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Don't expose sensitive information
    const response = {
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      completedAt: job.completedAt,
      message: job.message
    };

    if (job.status === 'completed' && job.result) {
      response.downloadUrl = `/api/reports/download/${jobId}`;
      response.filename = job.result.filename;
      response.recordCount = job.result.recordCount;
      response.metrics = job.result.metrics;
    }

    if (job.status === 'failed') {
      response.error = job.error;
    }

    res.json(response);

  } catch (error) {
    console.error('Get report status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUserReports = async (req, res) => {
  try {
    const jobs = reportQueue.getUserJobs(req.user.id);
    
    const reports = jobs.map(job => ({
      jobId: job.id,
      type: job.type,
      status: job.status,
      progress: job.progress,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
      message: job.message,
      downloadUrl: job.status === 'completed' ? `/api/reports/download/${job.id}` : null,
      filename: job.result?.filename || null,
      recordCount: job.result?.recordCount || null,
      error: job.error || null
    }));

    res.json({
      reports: reports.sort((a, b) => b.createdAt - a.createdAt),
      total: reports.length
    });

  } catch (error) {
    console.error('Get user reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const downloadReport = async (req, res) => {
  try {
    const { jobId } = req.params;
    
    const job = reportQueue.getJob(jobId);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status !== 'completed' || !job.result) {
      return res.status(400).json({ message: 'Report not ready for download' });
    }

    const filepath = job.result.filepath;
    
    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ message: 'Report file not found' });
    }

    const filename = job.result.filename;
    const contentType = filename.endsWith('.csv') 
      ? 'text/csv' 
      : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const fileStream = fs.createReadStream(filepath);
    fileStream.pipe(res);

  } catch (error) {
    console.error('Download report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const generateAnalyticsReport = async (req, res) => {
  try {
    const { type } = req.query;
    const reportType = type?.toLowerCase() || 'summary_analytics';
    
    const validTypes = ['summary_analytics', 'inventory_report', 'category_performance', 'sales_simulation'];
    if (!validTypes.includes(reportType)) {
      return res.status(400).json({ 
        message: 'Invalid report type', 
        validTypes 
      });
    }

    // Add job to queue
    const job = reportQueue.addJob({
      type: reportType,
      params: {},
      userId: req.user.id
    });

    res.json({
      message: 'Analytics report generation started',
      jobId: job.id,
      type: reportType,
      status: job.status,
      estimatedTime: '3-7 minutes'
    });

  } catch (error) {
    console.error('Generate analytics report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getQueueStats = async (req, res) => {
  try {
    const stats = reportQueue.getStats();
    
    res.json({
      queue: stats,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Get queue stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const cancelJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    
    const job = reportQueue.getJob(jobId);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const cancelled = reportQueue.cancelJob(jobId);
    
    if (cancelled) {
      res.json({
        message: 'Job cancelled successfully',
        jobId: jobId,
        status: 'cancelled'
      });
    } else {
      res.status(400).json({ message: 'Job cannot be cancelled' });
    }

  } catch (error) {
    console.error('Cancel job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  generateProductReport,
  generateProductReportAsync,
  getReportStatus,
  getUserReports,
  downloadReport,
  generateAnalyticsReport,
  getQueueStats,
  cancelJob
};
