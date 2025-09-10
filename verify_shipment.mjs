import fetch from 'node-fetch';

const API_KEY = process.env.TERMINAL49_API_KEY;
const headers = {
  'Authorization': `Token ${API_KEY}`,
  'Content-Type': 'application/json'
};

async function verifyShipments() {
  // These shipment IDs are from your database
  const shipmentChecks = [
    { id: 'ace00386-5440-4322-a849-b71c348b7980', bol: 'COSU6415077860' },
    { id: '483f931b-d6c3-4bb4-85d2-dc2312ea533a', bol: 'COSU6419071550' },
    { id: '4378fa89-3302-42e7-b4d3-3804522ad913', bol: 'COSU6418935540' }
  ];
  
  console.log('=== VERIFYING SHIPMENTS IN TERMINAL49 ===\n');
  
  for (const check of shipmentChecks) {
    try {
      // Try to fetch the shipment directly by its ID
      const url = `https://api.terminal49.com/v2/shipments/${check.id}`;
      console.log(`Checking ${check.bol} (ID: ${check.id})...`);
      
      const response = await fetch(url, { headers });
      
      if (response.status === 404) {
        console.log(`  ✗ NOT FOUND - This shipment doesn't exist in Terminal49`);
      } else if (response.status === 200) {
        const data = await response.json();
        const actualBol = data.data?.attributes?.bill_of_lading_number;
        
        if (actualBol === check.bol) {
          console.log(`  ✓ EXISTS - BOL matches: ${actualBol}`);
        } else {
          console.log(`  ⚠ MISMATCH - Expected ${check.bol}, got ${actualBol || 'NO BOL'}`);
        }
      } else {
        console.log(`  ? UNKNOWN - Status code: ${response.status}`);
      }
    } catch (error) {
      console.error(`  Error: ${error.message}`);
    }
  }
  
  console.log('\n=== CHECKING RECENT IMPORTS ===\n');
  
  // Now check what's actually in Terminal49's shipment list
  const listUrl = 'https://api.terminal49.com/v2/shipments?page[size]=100';
  const listResponse = await fetch(listUrl, { headers });
  const listData = await listResponse.json();
  
  if (listData.data) {
    const cosuShipments = listData.data.filter(s => 
      s.attributes?.bill_of_lading_number?.startsWith('COSU')
    );
    
    console.log(`Found ${cosuShipments.length} COSU shipments in Terminal49:`);
    cosuShipments.forEach(s => {
      console.log(`  - ${s.attributes.bill_of_lading_number} (ID: ${s.id})`);
    });
    
    if (cosuShipments.length === 0) {
      console.log('  No COSU shipments found in the first 100 results');
    }
  }
}

verifyShipments();
