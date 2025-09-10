import fetch from 'node-fetch';

const API_KEY = process.env.TERMINAL49_API_KEY;
const headers = {
  'Authorization': `Token ${API_KEY}`,
  'Content-Type': 'application/json'
};

async function checkShipments() {
  const bolsToCheck = ['COSU6415077860', 'ZIMUSNH7824504'];
  
  for (const bol of bolsToCheck) {
    try {
      console.log(`\n=== Checking ${bol} ===`);
      
      // Search by BOL number
      const searchUrl = `https://api.terminal49.com/v2/shipments?filter[bill_of_lading_number]=${bol}`;
      const response = await fetch(searchUrl, { headers });
      const data = await response.json();
      
      if (data.data && data.data.length > 0) {
        console.log(`✓ Found ${data.data.length} shipment(s)`);
        const shipment = data.data[0];
        console.log(`  - Actual BOL: ${shipment.attributes?.bill_of_lading_number}`);
        console.log(`  - Shipment ID: ${shipment.id}`);
      } else {
        console.log(`✗ NOT FOUND in Terminal49`);
      }
    } catch (error) {
      console.error(`Error checking ${bol}:`, error.message);
    }
  }
  
  // Also check what shipments we DO have
  console.log('\n=== Sample of actual Terminal49 shipments ===');
  const allUrl = 'https://api.terminal49.com/v2/shipments?page[size]=5';
  const allResponse = await fetch(allUrl, { headers });
  const allData = await allResponse.json();
  
  if (allData.data) {
    allData.data.forEach(s => {
      console.log(`- ${s.attributes?.bill_of_lading_number || 'NO BOL'} (ID: ${s.id})`);
    });
  }
}

checkShipments();
