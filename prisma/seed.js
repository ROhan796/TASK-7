const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  // Sample data for testing
  const siteId = 'site-abc-123';
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  // Create sample daily aggregates
  await prisma.dailyAggregate.createMany({
    data: [
      {
        site_id: siteId,
        date: yesterday,
        total_views: 10898,
        unique_users: 9954
      },
      {
        site_id: siteId,
        date: today,
        total_views: 5678,
        unique_users: 4567
      }
    ],
    skipDuplicates: true
  });
  
  // Create sample path views
  await prisma.pathView.createMany({
    data: [
      {
        site_id: siteId,
        date: yesterday,
        path: '/pricing',
        views: 3489
      },
      {
        site_id: siteId,
        date: yesterday,
        path: '/contact',
        views: 2981
      },
      {
        site_id: siteId,
        date: yesterday,
        path: '/features',
        views: 1983
      },
      {
        site_id: siteId,
        date: today,
        path: '/home',
        views: 2123
      },
      {
        site_id: siteId,
        date: today,
        path: '/about',
        views: 1543
      }
    ],
    skipDuplicates: true
  });
  
  console.log('Database seeding completed.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });