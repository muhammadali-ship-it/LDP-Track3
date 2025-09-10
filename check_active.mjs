import fetch from 'node-fetch';

const API_KEY = process.env.TERMINAL49_API_KEY;
const headers = {
  'Authorization': `Token ${API_KEY}`,
  'Content-Type': 'application/json'
};

async function checkShipmentStatus() {
  // Check COSU6415077860 directly in Terminal49
  const shipmentId = 'ace00386-5440-4322-a849-b71c348b7980';
  const url = `https://api.terminal49.com/v2/shipments/${shipmentId}`;
  
  console.log('Checking COSU6415077860 status in Terminal49...\n');
  
  try {
    const response = await fetch(url, { headers });
    const data = await response.json();
    
    if (data.data) {
      const attrs = data.data.attributes;
      console.log('BOL:', attrs.bill_of_lading_number);
      console.log('Status:', attrs.status || 'No status');
      console.log('Transport state:', attrs.transport_state || 'No transport state');
      console.log('Port of Discharge ATA:', attrs.pod_ata_at || 'Not arrived');
      console.log('Destination ETA:', attrs.destination_eta_at || 'No ETA');
      console.log('Container count:', attrs.container_count || 0);
      console.log('Created:', attrs.created_at);
      console.log('Updated:', attrs.updated_at);
      
      // Check if this is an old/inactive shipment
      const lastUpdate = new Date(attrs.updated_at);
      const daysSinceUpdate = (Date.now() - lastUpdate) / (1000 * 60 * 60 * 24);
      console.log(`\nDays since last update: ${Math.floor(daysSinceUpdate)}`);
      
      if (daysSinceUpdate > 30) {
        console.log('⚠️  This shipment hasn\'t been updated in over 30 days - likely inactive');
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkShipmentStatus();
