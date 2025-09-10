const fetch = require('node-fetch');

const API_KEY = process.env.TERMINAL49_API_KEY;
const headers = {
  'Authorization': `Token ${API_KEY}`,
  'Content-Type': 'application/json'
};

async function testFetch() {
  try {
    // First get shipments
    const shipmentsUrl = 'https://api.terminal49.com/v2/shipments?limit=2&include=containers';
    const shipResponse = await fetch(shipmentsUrl, { headers });
    const shipData = await shipResponse.json();
    
    console.log('=== SHIPMENTS RESPONSE ===');
    console.log('Number of shipments:', shipData.data?.length || 0);
    
    if (shipData.data && shipData.data.length > 0) {
      const firstShipment = shipData.data[0];
      console.log('\nFirst shipment ID:', firstShipment.id);
      console.log('BOL:', firstShipment.attributes?.bill_of_lading_number);
      
      // Check if containers are included
      const includedContainers = shipData.included?.filter(item => item.type === 'container') || [];
      console.log('\n=== INCLUDED CONTAINERS ===');
      console.log('Number of included containers:', includedContainers.length);
      
      if (includedContainers.length > 0) {
        console.log('\nFirst container details:');
        const container = includedContainers[0];
        console.log('- ID:', container.id);
        console.log('- Container Number:', container.attributes?.number);
        console.log('- Equipment Type:', container.attributes?.equipment_type);
        console.log('- Status:', container.attributes?.status);
      }
      
      // Now fetch containers directly for the shipment
      const containersUrl = `https://api.terminal49.com/v2/shipments/${firstShipment.id}/containers`;
      console.log('\n=== FETCHING CONTAINERS DIRECTLY ===');
      console.log('URL:', containersUrl);
      
      const contResponse = await fetch(containersUrl, { headers });
      const contData = await contResponse.json();
      
      console.log('Direct containers response:');
      console.log('Number of containers:', contData.data?.length || 0);
      
      if (contData.data && contData.data.length > 0) {
        console.log('\nContainer details from direct fetch:');
        contData.data.slice(0, 3).forEach((cont, i) => {
          console.log(`\nContainer ${i + 1}:`);
          console.log('- ID:', cont.id);
          console.log('- Number:', cont.attributes?.number);
          console.log('- Equipment Type:', cont.attributes?.equipment_type);
          console.log('- Status:', cont.attributes?.status);
        });
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testFetch();
