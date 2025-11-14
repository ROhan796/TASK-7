const { Worker } = require('bullmq');
const { PrismaClient } = require('@prisma/client');
const redis = require('redis');
const dotenv = require('dotenv');

dotenv.config();

// Initialize Prisma Client
const prisma = new PrismaClient();

// Create Redis connection for unique user tracking
const redisOptions = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT) || 6379,
};

// If using docker-compose, REDIS_URL will be set
if (process.env.REDIS_URL) {
  const redisUrl = new URL(process.env.REDIS_URL);
  redisOptions.host = redisUrl.hostname;
  redisOptions.port = parseInt(redisUrl.port);
}

const redisClient = redis.createClient({
  socket: {
    host: redisOptions.host,
    port: redisOptions.port,
  }
});

redisClient.connect().catch(console.error);

// Create the event worker
const eventWorker = new Worker('events', async job => {
  try {
    const { site_id, event_type, timestamp, path, user_id } = job.data;
    
    console.log(`Processing event for site ${site_id}: ${event_type}`);
    
    // Store the raw event in the database
    const event = await prisma.event.create({
      data: {
        site_id,
        event_type,
        timestamp: new Date(timestamp),
        path: path || null,
        user_id: user_id || null
      }
    });
    
    // Get the date part for aggregation
    const eventDate = new Date(timestamp).toISOString().split('T')[0];
    
    // Increment total views
    await prisma.dailyAggregate.upsert({
      where: {
        site_id_date: {
          site_id,
          date: new Date(eventDate)
        }
      },
      update: {
        total_views: {
          increment: 1
        }
      },
      create: {
        site_id,
        date: new Date(eventDate),
        total_views: 1
      }
    });
    
    // Track unique users using Redis SET
    let isNewUser = false;
    if (user_id) {
      const redisKey = `unique_users:${site_id}:${eventDate}`;
      const added = await redisClient.sAdd(redisKey, user_id);
      isNewUser = added === 1;
      
      // Set expiration for the key (2 days to be safe)
      await redisClient.expire(redisKey, 172800); // 2 days in seconds
    }
    
    // Increment unique users if this is a new user
    if (isNewUser) {
      await prisma.dailyAggregate.upsert({
        where: {
          site_id_date: {
            site_id,
            date: new Date(eventDate)
          }
        },
        update: {
          unique_users: {
            increment: 1
          }
        },
        create: {
          site_id,
          date: new Date(eventDate),
          unique_users: 1
        }
      });
    }
    
    // Update path views if path exists
    if (path) {
      await prisma.pathView.upsert({
        where: {
          site_id_date_path: {
            site_id,
            date: new Date(eventDate),
            path
          }
        },
        update: {
          views: {
            increment: 1
          }
        },
        create: {
          site_id,
          date: new Date(eventDate),
          path,
          views: 1
        }
      });
    }
    
    console.log(`Processed event ${event.id} for site ${site_id}`);
    return { success: true, eventId: event.id };
  } catch (error) {
    console.error('Error processing event:', error);
    throw error; // This will trigger BullMQ's retry mechanism
  }
}, {
  connection: {
    host: redisOptions.host,
    port: redisOptions.port,
  },
  concurrency: 5, // Process up to 5 jobs concurrently
  removeOnComplete: { count: 100 }, // Keep only 100 completed jobs
  removeOnFail: { count: 100 } // Keep only 100 failed jobs
});

// Handle worker errors
eventWorker.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err);
});

eventWorker.on('completed', (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

console.log('Worker service started and waiting for events...');