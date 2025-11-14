const express = require('express');
const { Queue } = require('bullmq');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Create a Redis connection for the queue
const redisOptions = {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
  }
};

// If using docker-compose, REDIS_URL will be set
if (process.env.REDIS_URL) {
  const redisUrl = new URL(process.env.REDIS_URL);
  redisOptions.connection.host = redisUrl.hostname;
  redisOptions.connection.port = parseInt(redisUrl.port);
}

// Create the event queue
const eventQueue = new Queue('events', redisOptions);

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'ingestion-service' });
});

// Event ingestion endpoint
app.post('/event', async (req, res) => {
  try {
    const { site_id, event_type, timestamp, path, user_id } = req.body;

    // Validate required fields
    if (!site_id || !event_type || !timestamp) {
      return res.status(400).json({
        error: 'Missing required fields: site_id, event_type, and timestamp are required'
      });
    }

    // Validate timestamp format
    const eventTimestamp = new Date(timestamp);
    if (isNaN(eventTimestamp.getTime())) {
      return res.status(400).json({
        error: 'Invalid timestamp format'
      });
    }

    // Add event to the queue
    await eventQueue.add('event', {
      site_id,
      event_type,
      timestamp: eventTimestamp.toISOString(),
      path,
      user_id
    });

    console.log(`Event queued for site ${site_id}: ${event_type}`);

    // Return fast acknowledgment
    res.status(202).json({ status: 'accepted' });
  } catch (error) {
    console.error('Error processing event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`Ingestion service listening on port ${port}`);
});