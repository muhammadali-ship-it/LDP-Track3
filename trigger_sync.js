const { Terminal49Client } = require('./server/terminal49');

async function triggerDataSync() {
  try {
    console.log('Starting Terminal49 data sync...');
    
    const terminal49Client = new Terminal49Client();
    
    // Trigger full refresh of all shipments data
    console.log('Refreshing all shipments data from Terminal49...');
    const result = await terminal49Client.refreshAllShipmentsData();
    
    console.log('Data sync completed successfully!');
    console.log(`- Shipments processed: ${result.shipmentsProcessed}`);
    console.log(`- Containers updated: ${result.containersUpdated}`);
    console.log(`- Message: ${result.message}`);
    
    if (result.errors && result.errors.length > 0) {
      console.log('Errors encountered:');
      result.errors.forEach((error, index) => {
        console.log(`  ${index + 1}. ${error}`);
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Failed to sync data:', error.message);
    process.exit(1);
  }
}

triggerDataSync();