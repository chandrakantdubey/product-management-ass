const EventEmitter = require('events');
const fs = require('fs');
const path = require('path');

class ReportQueue extends EventEmitter {
  constructor() {
    super();
    this.jobs = new Map();
    this.processing = new Set();
    this.maxConcurrentJobs = 3;
    this.isProcessing = false;
  }

  // Add a new job to the queue
  addJob(jobData) {
    const job = {
      id: jobData.id || Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type: jobData.type,
      status: 'queued',
      progress: 0,
      createdAt: new Date(),
      startedAt: null,
      completedAt: null,
      error: null,
      result: null,
      params: jobData.params || {},
      userId: jobData.userId
    };

    this.jobs.set(job.id, job);
    this.emit('jobAdded', job);
    
    // Start processing if not already running
    this.processQueue();
    
    return job;
  }

  // Get job by ID
  getJob(jobId) {
    return this.jobs.get(jobId);
  }

  // Get all jobs for a user
  getUserJobs(userId) {
    return Array.from(this.jobs.values()).filter(job => job.userId === userId);
  }

  // Update job progress
  updateJobProgress(jobId, progress, message = '') {
    const job = this.jobs.get(jobId);
    if (job) {
      job.progress = Math.min(100, Math.max(0, progress));
      if (message) job.message = message;
      this.emit('jobProgress', job);
    }
  }

  // Mark job as completed
  completeJob(jobId, result) {
    const job = this.jobs.get(jobId);
    if (job) {
      job.status = 'completed';
      job.progress = 100;
      job.completedAt = new Date();
      job.result = result;
      this.processing.delete(jobId);
      this.emit('jobCompleted', job);
    }
  }

  // Mark job as failed
  failJob(jobId, error) {
    const job = this.jobs.get(jobId);
    if (job) {
      job.status = 'failed';
      job.error = error.message || error;
      job.completedAt = new Date();
      this.processing.delete(jobId);
      this.emit('jobFailed', job);
    }
  }

  // Process the queue
  async processQueue() {
    if (this.isProcessing) return;
    
    this.isProcessing = true;

    while (true) {
      // Get queued jobs
      const queuedJobs = Array.from(this.jobs.values())
        .filter(job => job.status === 'queued')
        .sort((a, b) => a.createdAt - b.createdAt);

      if (queuedJobs.length === 0) {
        this.isProcessing = false;
        break;
      }

      // Check if we can process more jobs
      if (this.processing.size >= this.maxConcurrentJobs) {
        this.isProcessing = false;
        break;
      }

      // Get next job
      const job = queuedJobs[0];
      this.processing.add(job.id);
      
      // Start job processing
      this.processJob(job);
    }
  }

  // Process individual job
  async processJob(job) {
    try {
      job.status = 'processing';
      job.startedAt = new Date();
      this.emit('jobStarted', job);

      // Import and run appropriate report generator
      const { generateReport } = require('./reportGenerators');
      const result = await generateReport(job.type, job.params, (progress, message) => {
        this.updateJobProgress(job.id, progress, message);
      });

      this.completeJob(job.id, result);
    } catch (error) {
      console.error(`Job ${job.id} failed:`, error);
      this.failJob(job.id, error);
    }
  }

  // Clean up old jobs (older than 24 hours)
  cleanupOldJobs() {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    for (const [jobId, job] of this.jobs.entries()) {
      if (job.createdAt < twentyFourHoursAgo && job.status !== 'processing') {
        // Clean up generated files
        if (job.result && job.result.filepath) {
          try {
            fs.unlinkSync(job.result.filepath);
          } catch (error) {
            console.error('Error cleaning up job file:', error);
          }
        }
        
        this.jobs.delete(jobId);
        this.emit('jobCleaned', job);
      }
    }
  }

  // Get queue statistics
  getStats() {
    const jobs = Array.from(this.jobs.values());
    return {
      total: jobs.length,
      queued: jobs.filter(j => j.status === 'queued').length,
      processing: jobs.filter(j => j.status === 'processing').length,
      completed: jobs.filter(j => j.status === 'completed').length,
      failed: jobs.filter(j => j.status === 'failed').length,
      processingCapacity: this.maxConcurrentJobs - this.processing.size
    };
  }

  // Cancel a job
  cancelJob(jobId) {
    const job = this.jobs.get(jobId);
    if (job && (job.status === 'queued' || job.status === 'processing')) {
      job.status = 'cancelled';
      job.completedAt = new Date();
      this.processing.delete(jobId);
      this.emit('jobCancelled', job);
      return true;
    }
    return false;
  }

  // Retry a failed job
  retryJob(jobId) {
    const job = this.jobs.get(jobId);
    if (job && job.status === 'failed') {
      job.status = 'queued';
      job.progress = 0;
      job.error = null;
      job.startedAt = null;
      job.completedAt = null;
      job.result = null;
      this.emit('jobRetried', job);
      this.processQueue();
      return true;
    }
    return false;
  }
}

// Create singleton instance
const reportQueue = new ReportQueue();

// Clean up old jobs every hour
setInterval(() => {
  reportQueue.cleanupOldJobs();
}, 60 * 60 * 1000);

module.exports = reportQueue;
