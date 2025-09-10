import fetch from 'node-fetch';

const API_KEY = process.env.TERMINAL49_API_KEY;
const headers = {
  'Authorization': `Token ${API_KEY}`,
  'Content-Type': 'application/json'
};

// Test fetching a specific container to see what data we get
async function testContainerFetch() {
  try {
    // Get a shipment first
    const shipUrl = 'https://api.terminal49.com/v2/shipments?limit=1&include=containers';
    const shipResponse = await fetch(shipUrl, { headers });
    const shipData = await shipResponse.json();
    
    if (shipData.data && shipData.data.length > 0) {
      const shipment = shipData.data[0];
      console.log('Testing with shipment BOL:', shipment.attributes?.bill_of_lading_number);
      
      // Get first container ID from relationships
      const containerRef = shipment.relationships?.containers?.data?.[0];
      if (containerRef) {
        const containerId = containerRef.id;
        console.log('Container ID to fetch:', containerId);
        
        // Fetch the container using the same method as our code
        const containerUrl = `https://api.terminal49.com/v2/containers/${containerId}?include=transport_events`;
        const contResponse = await fetch(containerUrl, { headers });
        const contData = await contResponse.json();
        
        console.log('\n=== CONTAINER FETCH RESULT ===');
        console.log('Container data.data exists?', !!contData.data);
        console.log('Container attributes exist?', !!contData.data?.attributes);
        console.log('Container number field:', contData.data?.attributes?.number);
        console.log('Container number is null?', contData.data?.attributes?.number === null);
        console.log('Container number is undefined?', contData.data?.attributes?.number === undefined);
        console.log('Container number is empty string?', contData.data?.attributes?.number === '');
        
        // Log what our code would generate
        const containerAttrs = contData.data?.attributes || {};
        const generatedNumber = containerAttrs.number || `CONT_${containerId.substring(0, 10)}`;
        console.log('\n=== WHAT OUR CODE WOULD USE ===');
        console.log('Generated container number:', generatedNumber);
        console.log('Is it a CONT_ placeholder?', generatedNumber.startsWith('CONT_'));
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testContainerFetch();
