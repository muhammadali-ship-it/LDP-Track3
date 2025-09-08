import { Router } from 'express';
import { parseCsvData } from '../csv-parser.js';

const router = Router();

router.get('/shipments', (req, res) => {
  try {
    const shipments = parseCsvData();
    res.json({ data: shipments, count: shipments.length });
  } catch (error) {
    console.error('Error fetching shipments:', error);
    res.status(500).json({ error: 'Failed to load shipment data' });
  }
});

export default router;