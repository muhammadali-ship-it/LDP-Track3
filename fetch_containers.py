import os
import requests
import json
import csv
from datetime import datetime

# Retrieve the API key from environment
api_key = os.environ.get('TERMINAL49_API_KEY')

if not api_key:
    print("Error: TERMINAL49_API_KEY not found.")
    exit()

# Read the existing shipments CSV to get container IDs
container_mapping = {}

try:
    # Read the shipment data to get container IDs
    with open('shipments_data_20250910_145851.csv', 'r') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            shipment_bol = row['bol_number']
            container_ids_str = row.get('container_ids', '[]')
            
            # Parse container IDs (they're stored as JSON array string)
            try:
                container_ids = json.loads(container_ids_str) if container_ids_str else []
            except:
                container_ids = []
            
            if container_ids:
                # For each container ID, fetch the actual container number
                for container_id in container_ids:
                    if container_id:
                        # Fetch container details from Terminal49
                        container_url = f"https://api.terminal49.com/v2/containers/{container_id}"
                        headers = {
                            "Content-Type": "application/vnd.api+json",
                            "Authorization": f"Token {api_key}"
                        }
                        
                        try:
                            response = requests.get(container_url, headers=headers)
                            if response.status_code == 200:
                                container_data = response.json()
                                container_number = container_data.get('data', {}).get('attributes', {}).get('number')
                                if container_number:
                                    if shipment_bol not in container_mapping:
                                        container_mapping[shipment_bol] = []
                                    container_mapping[shipment_bol].append(container_number)
                                    print(f"✅ Found container {container_number} for shipment {shipment_bol}")
                            else:
                                print(f"❌ Failed to fetch container {container_id}: {response.status_code}")
                        except Exception as e:
                            print(f"❌ Error fetching container {container_id}: {str(e)}")
    
    # Save the mapping to a JSON file
    with open('container_mapping.json', 'w') as f:
        json.dump(container_mapping, f, indent=2)
    
    print(f"\n✅ Container mapping saved to container_mapping.json")
    print(f"Total shipments with containers: {len(container_mapping)}")
    
    # Show sample mapping
    print("\nSample container mappings:")
    for bol, containers in list(container_mapping.items())[:5]:
        print(f"  MBL {bol}: Containers {', '.join(containers)}")
        
except Exception as e:
    print(f"Error: {e}")