import fetch from 'node-fetch';

const API_KEY = process.env.TERMINAL49_API_KEY;
const headers = {
  'Authorization': `Token ${API_KEY}`,
  'Content-Type': 'application/json'
};

async function checkShipment() {
  try {
    // Try to find ZIMUSNH7824504 in Terminal49
    const searchUrl = 'https://api.terminal49.com/v2/shipments?filter[bill_of_lading_number]=ZIMUSNH7824504';
    console.log('Searching for ZIMUSNH7824504 in Terminal49...');
    
    const response = await fetch(searchUrl, { headers });
    const data = await response.json();
    
    console.log('\n=== SEARCH RESULTS ===');
    console.log('Response status:', response.status);
    console.log('Number of shipments found:', data.data?.length || 0);
    
    if (data.data && data.data.length > 0) {
      const shipment = data.data[0];
      console.log('\n=== SHIPMENT FOUND ===');
      console.log('Shipment ID:', shipment.id);
      console.log('BOL:', shipment.attributes?.bill_of_lading_number);
      console.log('Status:', shipment.attributes?.status);
      console.log('Container count:', shipment.attributes?.container_count);
      
      // Check containers
      const containerIds = shipment.relationships?.containers?.data || [];
      console.log('Container relationships:', containerIds.length);
      
      if (containerIds.length > 0) {
        console.log('\n=== FETCHING CONTAINER DETAILS ===');
        for (const containerRef of containerIds.slice(0, 5)) {
          const contUrl = `https://api.terminal49.com/v2/containers/${containerRef.id}`;
          const contResponse = await fetch(contUrl, { headers });
          const contData = await contResponse.json();
          
          if (contData.data) {
            console.log(`Container: ${contData.data.attributes?.number || 'NO NUMBER'}`);
          }
        }
      }
    } else {
      console.log('\n⚠️  ZIMUSNH7824504 NOT FOUND in Terminal49 API');
      console.log('This shipment may not exist or may not be accessible with current API credentials');
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkShipment();
