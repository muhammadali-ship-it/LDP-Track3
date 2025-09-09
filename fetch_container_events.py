#!/usr/bin/env python3
import requests
import json
import os
import csv
from datetime import datetime

# Get API key from environment variable
api_key = os.environ.get('TERMINAL49_API_KEY')
if not api_key:
    print("Error: TERMINAL49_API_KEY not found.")
    exit(1)

print("Fetching container events from Terminal49 API...")

# Read the existing shipments data to get container IDs
container_events_data = {}

try:
    # Read the shipment data to get container IDs
    with open('shipments_data_20250905_204751.csv', 'r') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            shipment_bol = row['bol_number']
            container_ids_str = row.get('container_ids', '[]')
            
            # Parse container IDs
            try:
                container_ids = json.loads(container_ids_str) if container_ids_str else []
            except:
                container_ids = []
            
            if container_ids:
                print(f"\nProcessing shipment {shipment_bol} with {len(container_ids)} containers...")
                
                for container_id in container_ids[:5]:  # Limit to 5 containers per shipment for testing
                    if container_id:
                        # Fetch container details with events
                        container_url = f"https://api.terminal49.com/v2/containers/{container_id}?include=transport_events"
                        headers = {
                            "Content-Type": "application/vnd.api+json",
                            "Authorization": f"Token {api_key}"
                        }
                        
                        try:
                            response = requests.get(container_url, headers=headers)
                            if response.status_code == 200:
                                data = response.json()
                                container_data = data.get('data', {})
                                container_attrs = container_data.get('attributes', {})
                                
                                # Get container number
                                container_number = container_attrs.get('number')
                                
                                if container_number:
                                    # Initialize container event record
                                    event_record = {
                                        'bol_number': shipment_bol,
                                        'container_number': container_number,
                                        'container_id': container_id,
                                        'equipment_type': container_attrs.get('equipment_type'),
                                        'weight_in_lbs': container_attrs.get('weight_in_lbs'),
                                        'pickup_lfd': container_attrs.get('pickup_lfd'),
                                        'pickup_appointment_at': container_attrs.get('pickup_appointment_at'),
                                        'available_for_pickup': container_attrs.get('available_for_pickup'),
                                        'holds_at_pod_terminal': container_attrs.get('holds_at_pod_terminal'),
                                        'last_free_day_on': container_attrs.get('last_free_day_on'),
                                        'empty_terminated_at': container_attrs.get('empty_terminated_at'),
                                        'fees_at_pod_terminal': container_attrs.get('fees_at_pod_terminal'),
                                        'pod_arrived_at': container_attrs.get('pod_arrived_at'),
                                        'pod_discharged_at': container_attrs.get('pod_discharged_at'),
                                        'final_destination_full_out_at': container_attrs.get('final_destination_full_out_at'),
                                        'empty_terminated_at': container_attrs.get('empty_terminated_at'),
                                        'pod_full_out_at': container_attrs.get('pod_full_out_at'),
                                        'availability_known': container_attrs.get('availability_known'),
                                        'available_for_pickup': container_attrs.get('available_for_pickup'),
                                        'current_location_id': container_attrs.get('current_location_id'),
                                        'current_location_type': container_attrs.get('current_location_type')
                                    }
                                    
                                    # Get transport events if included
                                    included_data = data.get('included', [])
                                    events = []
                                    for item in included_data:
                                        if item.get('type') == 'transport_event':
                                            event_attrs = item.get('attributes', {})
                                            events.append({
                                                'event': event_attrs.get('event'),
                                                'created_at': event_attrs.get('created_at'),
                                                'voyage_number': event_attrs.get('voyage_number'),
                                                'location_name': event_attrs.get('location_name'),
                                                'vessel_name': event_attrs.get('vessel_name')
                                            })
                                    
                                    event_record['transport_events'] = json.dumps(events)
                                    
                                    # Store in dictionary
                                    if shipment_bol not in container_events_data:
                                        container_events_data[shipment_bol] = []
                                    
                                    container_events_data[shipment_bol].append(event_record)
                                    
                                    print(f"  ✅ Container {container_number}:")
                                    print(f"     - Equipment: {container_attrs.get('equipment_type')}")
                                    print(f"     - LFD: {container_attrs.get('pickup_lfd') or container_attrs.get('last_free_day_on')}")
                                    print(f"     - Available for pickup: {container_attrs.get('available_for_pickup')}")
                                    print(f"     - POD arrived: {container_attrs.get('pod_arrived_at')}")
                                    print(f"     - Empty returned: {container_attrs.get('empty_terminated_at')}")
                                    print(f"     - Events found: {len(events)}")
                                
                            elif response.status_code == 429:
                                print(f"  ⚠️ Rate limit reached. Waiting...")
                                import time
                                time.sleep(2)
                            else:
                                print(f"  ❌ Failed to fetch container {container_id}: {response.status_code}")
                        except Exception as e:
                            print(f"  ❌ Error fetching container {container_id}: {str(e)}")
                            
except Exception as e:
    print(f"Error reading shipment data: {str(e)}")

# Save container events data to JSON
with open('container_events.json', 'w') as f:
    json.dump(container_events_data, f, indent=2)
    print(f"\n✅ Saved container events for {len(container_events_data)} shipments to container_events.json")

# Create CSV with enhanced container data
csv_filename = f"container_events_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
with open(csv_filename, 'w', newline='') as csvfile:
    fieldnames = [
        'bol_number', 'container_number', 'container_id', 'equipment_type',
        'weight_in_lbs', 'pickup_lfd', 'pickup_appointment_at', 
        'available_for_pickup', 'holds_at_pod_terminal', 'last_free_day_on',
        'empty_terminated_at', 'fees_at_pod_terminal', 'pod_arrived_at',
        'pod_discharged_at', 'final_destination_full_out_at', 'pod_full_out_at',
        'availability_known', 'current_location_id', 'current_location_type',
        'transport_events'
    ]
    
    writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
    writer.writeheader()
    
    for bol, containers in container_events_data.items():
        for container in containers:
            writer.writerow(container)
    
    print(f"✅ Saved container events to {csv_filename}")