import fetch from 'node-fetch';

const API_KEY = process.env.TERMINAL49_API_KEY;
const headers = {
  'Authorization': `Token ${API_KEY}`,
  'Content-Type': 'application/json'
};

async function identifyActiveShipments() {
  console.log('Analyzing all shipments to identify active ones...\n');
  
  const allShipments = [];
  let page = 1;
  let hasMore = true;
  
  // Fetch first few pages to analyze
  while (hasMore && page <= 3) {
    const url = `https://api.terminal49.com/v2/shipments?page[number]=${page}&page[size]=100`;
    
    try {
      const response = await fetch(url, { headers });
      const data = await response.json();
      
      if (data.data && data.data.length > 0) {
        allShipments.push(...data.data);
        page++;
      } else {
        hasMore = false;
      }
    } catch (error) {
      console.error('Error fetching page:', error.message);
      hasMore = false;
    }
  }
  
  console.log(`Fetched ${allShipments.length} shipments to analyze\n`);
  
  // Analyze shipments
  const activeShipments = [];
  const inactiveShipments = [];
  
  allShipments.forEach(s => {
    const attrs = s.attributes;
    const bol = attrs.bill_of_lading_number;
    
    // Check various indicators of activity
    const podAta = attrs.pod_ata_at ? new Date(attrs.pod_ata_at) : null;
    const podEta = attrs.pod_eta_at ? new Date(attrs.pod_eta_at) : null;
    const updated = attrs.updated_at ? new Date(attrs.updated_at) : null;
    const created = attrs.created_at ? new Date(attrs.created_at) : null;
    
    const now = new Date();
    const daysSincePodAta = podAta ? (now - podAta) / (1000 * 60 * 60 * 24) : null;
    const daysSinceUpdate = updated ? (now - updated) / (1000 * 60 * 60 * 24) : 999;
    
    // Consider active if:
    // 1. No POD ATA yet (still in transit)
    // 2. POD ATA within last 30 days
    // 3. Updated within last 30 days
    const isActive = (!podAta || daysSincePodAta < 30) && daysSinceUpdate < 30;
    
    if (isActive) {
      activeShipments.push(bol);
    } else {
      inactiveShipments.push(bol);
    }
    
    // Show analysis for specific shipments
    if (bol === 'ZIMUSNH7774663' || bol === 'COSU6415077860') {
      console.log(`\n=== ${bol} ===`);
      console.log(`POD ATA: ${podAta ? podAta.toISOString() : 'Not arrived'}`);
      console.log(`Days since POD ATA: ${daysSincePodAta ? Math.floor(daysSincePodAta) : 'N/A'}`);
      console.log(`Last updated: ${updated ? updated.toISOString() : 'Never'}`);
      console.log(`Days since update: ${Math.floor(daysSinceUpdate)}`);
      console.log(`Status: ${isActive ? 'ACTIVE' : 'INACTIVE'}`);
    }
  });
  
  console.log(`\n=== SUMMARY ===`);
  console.log(`Active shipments: ${activeShipments.length}`);
  console.log(`Inactive shipments: ${inactiveShipments.length}`);
  
  console.log('\n=== SAMPLE ACTIVE BOLs ===');
  activeShipments.slice(0, 10).forEach(bol => console.log(`- ${bol}`));
  
  console.log('\n=== SAMPLE INACTIVE BOLs ===');
  inactiveShipments.slice(0, 10).forEach(bol => console.log(`- ${bol}`));
}

identifyActiveShipments();
