import fetch from 'node-fetch';

const API_KEY = process.env.TERMINAL49_API_KEY;
const headers = {
  'Authorization': `Token ${API_KEY}`,
  'Content-Type': 'application/json'
};

async function testFetch() {
  try {
    // First get shipments with containers included
    const shipmentsUrl = 'https://api.terminal49.com/v2/shipments?limit=2&include=containers';
    const shipResponse = await fetch(shipmentsUrl, { headers });
    const shipData = await shipResponse.json();
    
    console.log('=== TERMINAL49 API RESPONSE STRUCTURE ===');
    console.log('Number of shipments:', shipData.data?.length || 0);
    
    if (shipData.data && shipData.data.length > 0) {
      const firstShipment = shipData.data[0];
      console.log('\nShipment ID:', firstShipment.id);
      console.log('BOL:', firstShipment.attributes?.bill_of_lading_number);
      
      // Check included containers
      const includedContainers = shipData.included?.filter(item => item.type === 'container') || [];
      console.log('\n=== CONTAINERS IN INCLUDED SECTION ===');
      console.log('Count:', includedContainers.length);
      
      if (includedContainers.length > 0) {
        includedContainers.slice(0, 3).forEach((container, i) => {
          console.log(`\nContainer ${i + 1}:`);
          console.log('  ID:', container.id);
          console.log('  Number field:', container.attributes?.number);
          console.log('  Has number?:', !!container.attributes?.number);
        });
      }
      
      // Fetch single container details
      if (firstShipment.relationships?.containers?.data?.[0]) {
        const containerId = firstShipment.relationships.containers.data[0].id;
        console.log('\n=== FETCHING SINGLE CONTAINER ===');
        const containerUrl = `https://api.terminal49.com/v2/containers/${containerId}`;
        
        const contResponse = await fetch(containerUrl, { headers });
        const contData = await contResponse.json();
        
        console.log('Container API response:');
        console.log('  ID:', contData.data?.id);
        console.log('  Number field:', contData.data?.attributes?.number);
        console.log('  All attribute keys:', Object.keys(contData.data?.attributes || {}));
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testFetch();
