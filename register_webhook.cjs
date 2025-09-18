#!/usr/bin/env node

const https = require('https');

// Get environment variables
const API_KEY = process.env.TERMINAL49_API_KEY;
const WEBHOOK_URL = process.env.REPLIT_URL || 'https://workspace.muhammadali610.repl.co';
const WEBHOOK_SECRET = process.env.TERMINAL49_WEBHOOK_SECRET || 'your-webhook-secret-here';

if (!API_KEY) {
  console.error('Error: TERMINAL49_API_KEY environment variable is required');
  process.exit(1);
}

const webhookEndpoint = `${WEBHOOK_URL}/api/webhook/terminal49`;

console.log('Registering Terminal49 webhook...');
console.log('Webhook URL:', webhookEndpoint);

// List of events we want to receive
const events = [
  'tracking_request.succeeded',
  'tracking_request.failed',
  'container.updated',
  'shipment.updated',
  'container.transport.vessel_arrived',
  'container.transport.vessel_departed',
  'container.transport.vessel_discharged',
  'container.transport.vessel_loaded',
  'container.transport.rail_arrived',
  'container.transport.rail_departed',
  'container.transport.full_out',
  'container.transport.empty_in',
  'container.transport.empty_out',
  'container.transport.full_in'
];

const data = JSON.stringify({
  data: {
    type: 'webhook',
    attributes: {
      url: webhookEndpoint,
      active: true,
      events: events
    }
  }
});

const options = {
  hostname: 'api.terminal49.com',
  port: 443,
  path: '/v2/webhooks',
  method: 'POST',
  headers: {
    'Content-Type': 'application/vnd.api+json',
    'Authorization': `Token ${API_KEY}`,
    'Content-Length': data.length
  }
};

// First, let's check existing webhooks
const listOptions = {
  ...options,
  method: 'GET',
  path: '/v2/webhooks'
};

// Function to list existing webhooks
function listWebhooks() {
  return new Promise((resolve, reject) => {
    const req = https.request(listOptions, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 200) {
          const webhooks = JSON.parse(responseData);
          resolve(webhooks);
        } else {
          reject(new Error(`Failed to list webhooks: ${res.statusCode} - ${responseData}`));
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.end();
  });
}

// Function to create webhook
function createWebhook() {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 201 || res.statusCode === 200) {
          const webhook = JSON.parse(responseData);
          resolve(webhook);
        } else {
          reject(new Error(`Failed to create webhook: ${res.statusCode} - ${responseData}`));
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.write(data);
    req.end();
  });
}

// Main execution
async function main() {
  try {
    // First list existing webhooks
    console.log('Checking existing webhooks...');
    const existingWebhooks = await listWebhooks();
    const webhookList = existingWebhooks.data || [];
    
    // Check if our webhook already exists
    const existingWebhook = webhookList.find(w => 
      w.attributes && w.attributes.url === webhookEndpoint
    );
    
    if (existingWebhook) {
      console.log('✅ Webhook already exists:');
      console.log('   ID:', existingWebhook.id);
      console.log('   URL:', existingWebhook.attributes.url);
      console.log('   Active:', existingWebhook.attributes.active);
      console.log('   Secret:', existingWebhook.attributes.secret);
      console.log('\n⚠️  Save this secret in your environment as TERMINAL49_WEBHOOK_SECRET:');
      console.log('   ', existingWebhook.attributes.secret);
    } else {
      // Create new webhook
      console.log('Creating new webhook...');
      const newWebhook = await createWebhook();
      console.log('✅ Webhook created successfully!');
      console.log('   ID:', newWebhook.data.id);
      console.log('   URL:', newWebhook.data.attributes.url);
      console.log('   Secret:', newWebhook.data.attributes.secret);
      console.log('\n⚠️  Save this secret in your environment as TERMINAL49_WEBHOOK_SECRET:');
      console.log('   ', newWebhook.data.attributes.secret);
    }
    
    console.log('\n📌 Webhook endpoint is ready to receive events at:');
    console.log('   ', webhookEndpoint);
    console.log('\n🔔 Subscribed to events:');
    events.forEach(event => console.log('   -', event));
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();