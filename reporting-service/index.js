const express = require('express');
const { PrismaClient } = require('@prisma/client');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Initialize Prisma Client
const prisma = new PrismaClient();

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'reporting-service' });
});

// Analytics reporting endpoint
app.get('/stats', async (req, res) => {
  try {
    const { site_id, date } = req.query;
    
    // Validate required parameters
    if (!site_id || !date) {
      return res.status(400).json({
        error: 'Missing required parameters: site_id and date are required'
      });
    }
    
    // Validate date format
    const reportDate = new Date(date);
    if (isNaN(reportDate.getTime())) {
      return res.status(400).json({
        error: 'Invalid date format. Use YYYY-MM-DD'
      });
    }
    
    // Fetch daily aggregate data
    const dailyAggregate = await prisma.dailyAggregate.findUnique({
      where: {
        site_id_date: {
          site_id,
          date: reportDate
        }
      }
    });
    
    // Fetch top paths
    const pathViews = await prisma.pathView.findMany({
      where: {
        site_id,
        date: reportDate
      },
      orderBy: {
        views: 'desc'
      },
      take: 10 // Limit to top 10 paths
    });
    
    // Format the response according to specifications
    const response = {
      site_id,
      date: reportDate.toISOString().split('T')[0],
      total_views: dailyAggregate?.total_views || 0,
      unique_users: dailyAggregate?.unique_users || 0,
      top_paths: pathViews.map(pv => ({
        path: pv.path,
        views: pv.views
      }))
    };
    
    console.log(`Stats retrieved for site ${site_id} on ${date}`);
    res.json(response);
  } catch (error) {
    console.error('Error retrieving stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`Reporting service listening on port ${port}`);
});