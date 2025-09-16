// Shared utilities for shipment and container formatting

// Port mapping utility
export const getPortNameFromLocode = (locode: string) => {
  const portMapping: { [key: string]: string } = {
    'PKKHI': 'Karachi, Pakistan',
    'USLAX': 'Los Angeles, USA',
    'USLGB': 'Long Beach, USA',
    'USNYC': 'New York, USA',
    'USCHS': 'Charleston, USA',
    'USOAK': 'Oakland, USA',
    'USHLC': 'Houston, USA',
    'SGSIN': 'Singapore',
    'CNSHA': 'Shanghai, China',
    'CNNGB': 'Ningbo, China',
    'CNQIN': 'Qingdao, China',
    'CNTAO': 'Qingdao, China',
    'HKHKG': 'Hong Kong',
    'JPNGO': 'Nagoya, Japan',
    'JPYOK': 'Yokohama, Japan',
    'KRINC': 'Incheon, South Korea',
    'KRPUS': 'Busan, South Korea',
    'TWKHH': 'Kaohsiung, Taiwan',
    'TWKEL': 'Keelung, Taiwan',
    'TWTPE': 'Taipei, Taiwan'
  };
  return portMapping[locode] || locode;
};

// Steamship line formatter - formats carrier name with SCAC code
export const formatSteamshipLine = (shippingLineName: string | null, scacCode: string | null) => {
  // Carrier name to proper display name mapping
  const carrierDisplayNames: { [key: string]: string } = {
    'COSCO': 'Cosco Line',
    'OOCL': 'OOCL',
    'Evergreen': 'Evergreen Line',
    'Maersk': 'Maersk Line',
    'MSC': 'MSC',
    'CMA CGM': 'CMA CGM',
    'ONE': 'Ocean Network Express',
    'Yang Ming': 'Yang Ming Line',
    'Hapag-Lloyd': 'Hapag-Lloyd',
    'HMM': 'HMM',
    'ZIM': 'Zim Line',
    'PIL': 'PIL',
    'Wan Hai': 'Wan Hai Lines',
    'IRISL': 'IRISL'
  };

  // If we have a shipping line name, check if it needs formatting
  if (shippingLineName) {
    // Clean the shipping line name
    const cleanName = shippingLineName.trim();
    
    // Find the proper display name
    let displayName = cleanName;
    for (const [key, value] of Object.entries(carrierDisplayNames)) {
      if (cleanName.toUpperCase().includes(key.toUpperCase())) {
        displayName = value;
        break;
      }
    }
    
    // If we have a SCAC code, append it
    if (scacCode && scacCode.trim()) {
      return `${displayName} ${scacCode.toUpperCase()}`;
    }
    return displayName;
  }
  
  // If we only have SCAC code
  if (scacCode) {
    // Map SCAC to carrier name
    const scacToCarrier: { [key: string]: string } = {
      'COSU': 'Cosco Line',
      'OOIL': 'OOCL',
      'OOLU': 'OOCL',
      'EGLV': 'Evergreen Line',
      'MAEU': 'Maersk Line',
      'MSCU': 'MSC',
      'CMDU': 'CMA CGM',
      'ONEY': 'Ocean Network Express',
      'YMLU': 'Yang Ming Line',
      'HLCU': 'Hapag-Lloyd',
      'HDMU': 'HMM',
      'ZIMU': 'Zim Line',
      'PILU': 'PIL',
      'WHLU': 'Wan Hai Lines',
      'IRSL': 'IRISL'
    };
    
    const scacUpper = scacCode.toUpperCase();
    const carrierName = scacToCarrier[scacUpper] || scacCode;
    return `${carrierName} ${scacUpper}`;
  }
  
  return '-';
};

// Equipment type formatter
export const formatEquipmentType = (equipmentType: string) => {
  const typeMapping: { [key: string]: string } = {
    'dry': '40\' Dry Van',
    'reefer': '40\' Reefer',
    'open_top': '40\' Open Top',
    'flat_rack': '40\' Flat Rack',
    'tank': '40\' Tank',
    'high_cube': '40\' High Cube'
  };
  return typeMapping[equipmentType] || equipmentType;
};

// Status color mapping
export const getStatusColor = (status: string | null) => {
  switch(status?.toLowerCase()) {
    case 'active': 
    case 'in transit':
    case 'on ship': return 'text-green-400 bg-green-400/10';
    case 'completed': 
    case 'delivered':
    case 'discharged': return 'text-blue-400 bg-blue-400/10';
    case 'hold': 
    case 'on hold': return 'text-yellow-400 bg-yellow-400/10';
    case 'cancelled': return 'text-red-400 bg-red-400/10';
    case 'available':
    case 'ready for pickup': return 'text-purple-400 bg-purple-400/10';
    default: return 'text-gray-400 bg-gray-400/10';
  }
};

// Date formatting utilities
export const formatDate = (dateString: string | null) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const formatETADate = (dateString: string | null) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  const month = date.toLocaleDateString('en-US', { month: 'long' });
  const day = date.getDate();
  const year = date.getFullYear();
  const timezone = date.toLocaleTimeString('en-US', { timeZoneName: 'short' }).split(' ').pop() || 'PDT';
  return `${month} ${day}, ${year} ${timezone}`;
};

export const formatDateWithTimezone = (dateString: string | null, portType: 'departure' | 'arrival') => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  const formatted = date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  
  // Determine timezone based on port type and location
  let timezone = '';
  if (portType === 'departure') {
    timezone = '+07'; // Default for most Asian ports
  } else {
    timezone = 'PDT'; // Default for US West Coast
  }
  
  return `${formatted} ${timezone}`;
};

// Get last update information
export const getLastUpdateInfo = (events: any[], primaryContainer: any) => {
  if (events.length > 0) {
    const mostRecentEvent = events.reduce((latest: any, event: any) => {
      if (!latest || !latest.timestamp) return event;
      if (!event.timestamp) return latest;
      return new Date(event.timestamp) > new Date(latest.timestamp) ? event : latest;
    }, null);
    
    if (mostRecentEvent && mostRecentEvent.timestamp) {
      const now = new Date();
      const updateTime = new Date(mostRecentEvent.timestamp);
      const diffMs = now.getTime() - updateTime.getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      
      let timeAgo = '';
      if (diffHours > 24) {
        const diffDays = Math.floor(diffHours / 24);
        timeAgo = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
      } else if (diffHours > 0) {
        timeAgo = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      } else if (diffMinutes > 0) {
        timeAgo = `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
      } else {
        timeAgo = 'Just now';
      }
      
      const carrier = primaryContainer.shipping_line_scac || 'ZIMU';
      return {
        text: `Last update: ${timeAgo} from ${carrier}`,
        timestamp: updateTime.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          timeZoneName: 'short'
        })
      };
    }
  }
  return {
    text: 'Last update: No recent updates',
    timestamp: 'No tracking data available'
  };
};