import fetch from 'node-fetch';

const API_KEY = process.env.TERMINAL49_API_KEY;
const headers = {
  'Authorization': `Token ${API_KEY}`,
  'Content-Type': 'application/json'
};

async function getActiveShipments() {
  console.log('Fetching truly active shipments from Terminal49...\n');
  
  // Get shipments with specific status filters
  const url = 'https://api.terminal49.com/v2/shipments?filter[transport_state]=in_transit,discharged,transshipment&page[size]=100';
  
  try {
    const response = await fetch(url, { headers });
    const data = await response.json();
    
    if (data.data) {
      const activeShipments = data.data.filter(s => {
        const attrs = s.attributes;
        // Check if shipment has been updated recently (within 60 days)
        const lastUpdate = attrs.updated_at ? new Date(attrs.updated_at) : null;
        const daysSinceUpdate = lastUpdate ? (Date.now() - lastUpdate) / (1000 * 60 * 60 * 24) : 999;
        
        // Active if updated within 60 days and has containers
        return daysSinceUpdate < 60 && attrs.container_count > 0;
      });
      
      console.log(`Found ${activeShipments.length} active shipments out of ${data.data.length} total`);
      console.log('\nActive BOLs:');
      activeShipments.forEach(s => {
        console.log(`- ${s.attributes.bill_of_lading_number}`);
      });
      
      // Save to file for database update
      const activeBols = activeShipments.map(s => s.attributes.bill_of_lading_number);
      console.log(`\nTotal active BOLs: ${activeBols.length}`);
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

getActiveShipments();
