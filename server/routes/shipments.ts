import { Router } from 'express';
import { parseCsvData, getShipmentsFromDatabase } from '../csv-parser.js';

const router = Router();

router.get('/shipments', async (req, res) => {
  try {
    // Try to get data from database first, fallback to CSV
    let shipments = await getShipmentsFromDatabase();
    
    if (shipments.length === 0) {
      console.log('No data in database, falling back to CSV');
      shipments = parseCsvData();
    }

    // Add real-time metadata
    const lastUpdated = shipments.length > 0 
      ? Math.max(...shipments.map(s => new Date(s.last_updated).getTime()))
      : Date.now();
    
    const minutesAgo = Math.floor((Date.now() - lastUpdated) / (1000 * 60));
    const lastUpdatedText = minutesAgo === 0 ? 'Just now' : 
                           minutesAgo === 1 ? '1 minute ago' : 
                           minutesAgo < 60 ? `${minutesAgo} minutes ago` : 
                           'Over an hour ago';

    res.json({ 
      data: shipments, 
      count: shipments.length,
      lastUpdated: new Date(lastUpdated).toISOString(),
      lastUpdatedText: lastUpdatedText
    });
  } catch (error) {
    console.error('Error fetching shipments:', error);
    res.status(500).json({ error: 'Failed to load shipment data' });
  }
});

export default router;