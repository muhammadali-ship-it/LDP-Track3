# Terminal49 Webhook Integration Setup Guide

## Overview
The application now supports real-time container tracking updates through Terminal49 webhooks. When Terminal49 sends webhook events, the data automatically updates in the database and dashboard without manual intervention.

## Webhook Endpoint
Your webhook endpoint is available at:
```
https://your-domain.replit.app/api/webhooks/terminal49
```

## How to Configure Terminal49 Webhooks

1. **Log into Terminal49 Dashboard**
   - Navigate to Settings → Webhooks
   
2. **Create a New Webhook**
   - Click "Add Webhook"
   - Set the URL to: `https://your-domain.replit.app/api/webhooks/terminal49`
   - Select events you want to receive:
     - Container Updates
     - Shipment Updates
     - Transport Events
     - Tracking Updates

3. **Webhook Events Supported**
   The application processes the following webhook event types:
   - `tracking_request` - Updates shipment tracking information
   - `shipment` - Updates shipment details and container associations
   - `container` - Updates container-specific information
   - `transport_event` - Updates container transport events and milestones

## Testing the Webhook

### Manual Test
You can test the webhook endpoint using curl:

```bash
curl -X POST https://your-domain.replit.app/api/webhooks/terminal49 \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "id": "test-container-001",
      "type": "container",
      "attributes": {
        "number": "TEMU1234567",
        "equipment_type": "40_HC",
        "available_for_pickup": true,
        "pod_discharged_at": "2025-01-09T10:00:00Z"
      }
    }
  }'
```

### Terminal49 Test Events
Terminal49 provides a test webhook feature:
1. Go to your webhook settings in Terminal49
2. Click "Test Webhook" 
3. Select an event type
4. Terminal49 will send a test payload to your endpoint

## Real-time Dashboard Updates

When webhook events are received:
1. The data is stored in the `webhook_events` table
2. Container information is updated in the database
3. WebSocket broadcasts the update to all connected dashboard users
4. The dashboard automatically refreshes to show new data

## Monitoring Webhook Events

### Check WebSocket Connection
The dashboard shows the real-time connection status:
- Green indicator with "Real-time Updates Active" = Connected
- Gray indicator with "Connecting..." = Not connected

### View Webhook Logs
Webhook events are logged in the server console. Check the application logs to see:
- Incoming webhook payloads
- Processing status
- Any errors during processing

### Database Verification
Webhook events are stored in the `webhook_events` table with:
- Event type and ID
- Full payload (JSON)
- Processing timestamp
- Resource type and ID

## Troubleshooting

### Webhooks Not Received
1. Verify the webhook URL is correct in Terminal49
2. Check that your application is running and accessible
3. Review Terminal49 webhook logs for delivery failures

### Data Not Updating
1. Check server logs for processing errors
2. Verify database connection is working
3. Ensure WebSocket server is running (check console for "WebSocket client connected")

### Real-time Updates Not Working
1. Check browser console for WebSocket connection errors
2. Verify WebSocket path is correct (`/ws`)
3. Ensure no firewall/proxy is blocking WebSocket connections

## Security Notes

- The webhook endpoint accepts POST requests only
- All webhook payloads are stored for audit purposes
- Consider adding webhook signature verification for production use
- Monitor webhook events table size and implement cleanup if needed

## Support

For Terminal49 webhook documentation, visit:
https://developers.terminal49.com/webhooks

For application-specific issues, check the server logs and database for error details.