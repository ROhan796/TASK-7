#!/bin/bash

# Test script for the Event Analytics Platform

echo "Testing Event Analytics Platform"

# Send a sample event to the ingestion service
echo "Sending sample event..."
curl -X POST http://localhost:3000/event \
  -H "Content-Type: application/json" \
  -d '{
    "site_id": "site-abc-123",
    "event_type": "page_view",
    "timestamp": "2025-11-14T10:30:00Z",
    "path": "/products",
    "user_id": "user-123"
  }'

echo -e "\n\nSending another event..."
curl -X POST http://localhost:3000/event \
  -H "Content-Type: application/json" \
  -d '{
    "site_id": "site-abc-123",
    "event_type": "page_view",
    "timestamp": "2025-11-14T10:31:00Z",
    "path": "/products",
    "user_id": "user-456"
  }'

echo -e "\n\nSending event without user_id..."
curl -X POST http://localhost:3000/event \
  -H "Content-Type: application/json" \
  -d '{
    "site_id": "site-abc-123",
    "event_type": "click",
    "timestamp": "2025-11-14T10:32:00Z",
    "path": "/contact"
  }'

echo -e "\n\nRetrieving stats..."
curl "http://localhost:3001/stats?site_id=site-abc-123&date=2025-11-14"

echo -e "\n\nHealth checks:"
echo "Ingestion service:"
curl http://localhost:3000/health

echo -e "\nReporting service:"
curl http://localhost:3001/health

echo -e "\n\nTest completed."