import fetch from 'node-fetch';

// Test webhook payload simulating Terminal49 container update
const webhookPayload = {
  type: 'container.updated',
  resource_type: 'container',
  data: {
    id: 'cb09cc42-4e61-4c69-ace7-383c46262ba5', // Using actual container MINU2029955
    type: 'container',
    attributes: {
      number: 'COSU6178310390',
      status: 'Arrived at Port',
      vessel_status: 'Discharged',
      equipment_type: '40HC',
      container_size: '40\' High Cube',
      available_for_pickup: true,
      last_free_day_on: '2025-01-15',
      holds_at_pod_terminal: [
        {
          name: 'freight',
          description: 'Freight charges pending'
        },
        {
          name: 'customs',
          description: 'Customs clearance required'
        },
        {
          name: 'other',
          description: 'Documentation review'
        }
      ],
      pod_eta_at: '2025-01-10T08:00:00Z',
      pod_ata_at: '2025-01-10T10:30:00Z'
    }
  }
};

async function sendTestWebhook() {
  try {
    console.log('Sending test webhook to update container...');
    console.log('Container ID:', webhookPayload.data.id);
    console.log('New Status:', webhookPayload.data.attributes.vessel_status);
    console.log('Equipment Type:', webhookPayload.data.attributes.equipment_type);
    console.log('Holds:', webhookPayload.data.attributes.holds_at_pod_terminal);
    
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
      console.log('✅ Webhook processed successfully!');
      console.log('\nCheck the Container Tracking page to see the updated container with:');
      console.log('- Status badge showing "Discharged"');
      console.log('- Size/Type badge showing "40\' High Cube"');
      console.log('- Three hold badges (Freight, Customs, Documentation)');
    } else {
      console.error('❌ Webhook failed:', result);
    }
  } catch (error) {
    console.error('Error sending webhook:', error);
  }
}

// Send the test webhook
sendTestWebhook();