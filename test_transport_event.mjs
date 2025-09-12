import fetch from 'node-fetch';

// Test transport event webhook payload
const webhookPayload = {
  type: 'transport_event.created',
  resource_type: 'transport_event',
  data: {
    id: 'event-' + Date.now(),
    type: 'transport_event',
    attributes: {
      event_type: 'container.transport.available_for_pickup',
      event_description: 'Container is now available for pickup',
      location: 'Los Angeles, CA',
      timestamp: new Date().toISOString(),
      vessel: {
        name: 'COSCO SHIPPING DENALI',
        imo: '9783438',
        voyage_number: '123W'
      },
      terminal: {
        name: 'APM Terminal',
        firms_code: 'Y357'
      }
    },
    relationships: {
      container: {
        data: {
          id: 'cb09cc42-4e61-4c69-ace7-383c46262ba5',
          type: 'container'
        }
      },
      shipment: {
        data: {
          id: '5999f2a3-9b89-4e72-8a8c-68bfeef60aad',
          type: 'shipment'
        }
      }
    }
  }
};

async function sendTestWebhook() {
  try {
    console.log('Sending transport event webhook...');
    console.log('Event Type:', webhookPayload.data.attributes.event_type);
    console.log('Container ID:', webhookPayload.data.relationships.container.data.id);
    console.log('Location:', webhookPayload.data.attributes.location);
    
    const response = await fetch('http://localhost:5000/api/webhook/terminal49', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(webhookPayload)
    });

    const result = await response.json();
    console.log('\nWebhook Response:', result);
    
    if (response.ok) {
      console.log('✅ Transport event webhook processed successfully!');
      console.log('\nThe container status should now show "Available for Pickup"');
    } else {
      console.error('❌ Webhook failed:', result);
    }
  } catch (error) {
    console.error('Error sending webhook:', error);
  }
}

// Send the test webhook
sendTestWebhook();