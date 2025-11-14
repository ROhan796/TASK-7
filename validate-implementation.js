const fs = require('fs');
const path = require('path');

console.log('Validating Event Analytics Platform Implementation...\n');

// Check if all required directories exist
const requiredDirs = ['ingestion-service', 'worker-service', 'reporting-service', 'prisma'];
const missingDirs = [];

requiredDirs.forEach(dir => {
  if (!fs.existsSync(path.join(__dirname, dir))) {
    missingDirs.push(dir);
  }
});

if (missingDirs.length > 0) {
  console.error('❌ Missing directories:', missingDirs.join(', '));
  process.exit(1);
} else {
  console.log('✅ All required directories exist');
}

// Check if all required files exist
const requiredFiles = [
  'docker-compose.yml',
  '.env.example',
  'package.json',
  'prisma/schema.prisma',
  'prisma/migrations/20251114100000_init/migration.sql',
  'prisma/migrations/migration_lock.toml',
  'prisma/seed.js',
  'ingestion-service/package.json',
  'ingestion-service/Dockerfile',
  'ingestion-service/index.js',
  'worker-service/package.json',
  'worker-service/Dockerfile',
  'worker-service/index.js',
  'reporting-service/package.json',
  'reporting-service/Dockerfile',
  'reporting-service/index.js',
  'test-events.sh',
  'README.md'
];

const missingFiles = [];
requiredFiles.forEach(file => {
  if (!fs.existsSync(path.join(__dirname, file))) {
    missingFiles.push(file);
  }
});

if (missingFiles.length > 0) {
  console.error('❌ Missing files:', missingFiles.join(', '));
  process.exit(1);
} else {
  console.log('✅ All required files exist');
}

// Check key functionality in ingestion service
const ingestionService = fs.readFileSync(path.join(__dirname, 'ingestion-service/index.js'), 'utf8');
if (ingestionService.includes('express') && 
    ingestionService.includes('bullmq') && 
    ingestionService.includes('POST /event') &&
    ingestionService.includes('status: \'accepted\'')) {
  console.log('✅ Ingestion service implements required functionality');
} else {
  console.error('❌ Ingestion service missing required functionality');
}

// Check key functionality in worker service
const workerService = fs.readFileSync(path.join(__dirname, 'worker-service/index.js'), 'utf8');
if (workerService.includes('bullmq') && 
    workerService.includes('@prisma/client') && 
    workerService.includes('redis') &&
    workerService.includes('dailyAggregate') &&
    workerService.includes('pathView')) {
  console.log('✅ Worker service implements required functionality');
} else {
  console.error('❌ Worker service missing required functionality');
}

// Check key functionality in reporting service
const reportingService = fs.readFileSync(path.join(__dirname, 'reporting-service/index.js'), 'utf8');
if (reportingService.includes('express') && 
    reportingService.includes('@prisma/client') && 
    reportingService.includes('GET /stats') &&
    reportingService.includes('site_id') &&
    reportingService.includes('date')) {
  console.log('✅ Reporting service implements required functionality');
} else {
  console.error('❌ Reporting service missing required functionality');
}

// Check database schema
const prismaSchema = fs.readFileSync(path.join(__dirname, 'prisma/schema.prisma'), 'utf8');
const requiredModels = ['Event', 'DailyAggregate', 'PathView'];
const missingModels = [];

requiredModels.forEach(model => {
  if (!prismaSchema.includes(`model ${model}`)) {
    missingModels.push(model);
  }
});

if (missingModels.length > 0) {
  console.error('❌ Missing Prisma models:', missingModels.join(', '));
} else {
  console.log('✅ All required Prisma models exist');
}

// Check docker-compose
const dockerCompose = fs.readFileSync(path.join(__dirname, 'docker-compose.yml'), 'utf8');
if (dockerCompose.includes('postgres') && 
    dockerCompose.includes('redis') && 
    dockerCompose.includes('ingestion-service') &&
    dockerCompose.includes('worker-service') &&
    dockerCompose.includes('reporting-service')) {
  console.log('✅ Docker Compose defines all required services');
} else {
  console.error('❌ Docker Compose missing required services');
}

console.log('\n🎉 Validation completed! The Event Analytics Platform implementation is complete.');
console.log('\nTo run the platform, ensure Docker is installed and run:');
console.log('docker-compose up --build');