const https = require('https');

// Your webhook URL (replace with your actual deployed Replit URL)
const WEBHOOK_URL = 'https://your-deployment-name.replit.app/api/webhook/terminal49';
const API_KEY = process.env.TERMINAL49_API_KEY;

if (!API_KEY) {
  console.error('❌ TERMINAL49_API_KEY environment variable not found');
  process.exit(1);
}

const webhookData = {
  data: {
    type: 'webhook',
    attributes: {
      url: WEBHOOK_URL,
      events: [
        'container.transport.vessel_arrived',
        'container.transport.vessel_discharged', 
        'container.transport.vessel_loaded',
        'container.transport.vessel_departed',
        'container.transport.rail_departed',
        'container.transport.rail_arrived',
        'container.transport.empty_out',
        'container.transport.full_in',
        'container.updated',
        'tracking_request.succeeded',
        'tracking_request.failed',
        'shipment.estimated.arrival'
      ]
    }
  }
};

const postData = JSON.stringify(webhookData);

const options = {
  hostname: 'api.terminal49.com',
  port: 443,
  path: '/v2/webhooks',
  method: 'POST',
  headers: {
    'Authorization': `Token ${API_KEY}`,
    'Content-Type': 'application/vnd.api+json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log(`🚀 Registering webhook with Terminal49...`);
console.log(`📡 Webhook URL: ${WEBHOOK_URL}`);
console.log(`🎯 Events: ${webhookData.data.attributes.events.length} event types`);

const req = https.request(options, (res) => {
  console.log(`📊 Status Code: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      
      if (res.statusCode === 201) {
        console.log('✅ Webhook registered successfully!');
        console.log(`🆔 Webhook ID: ${response.data.id}`);
        console.log(`🔑 Secret: ${response.data.attributes.secret}`);
        console.log(`📅 Created: ${response.data.attributes.created_at}`);
        console.log(`🎯 Events: ${response.data.attributes.events.join(', ')}`);
        console.log('\n🎉 Your webhook is now active! Terminal49 will send notifications to your endpoint when shipment data is updated.');
      } else {
        console.log('❌ Failed to register webhook:');
        console.log(JSON.stringify(response, null, 2));
      }
    } catch (error) {
      console.log('❌ Error parsing response:');
      console.log(data);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request failed:', error.message);
});

req.write(postData);
req.end();