import os
import requests
import json
import csv
from datetime import datetime

# Retrieve the API key from Replit Secrets
api_key = os.environ.get('TERMINAL49_API_KEY')

if not api_key:
    print("Error: TERMINAL49_API_KEY not found. Make sure you've set it up in Replit Secrets.")
    exit()

# Define the API endpoint for listing shipments
api_url = "https://api.terminal49.com/v2/shipments"

# Define the headers, including your API key
headers = {
    "Content-Type": "application/vnd.api+json",
    "Authorization": f"Token {api_key}"
}

try:
    # Extract and structure the data
    extracted_shipments = []
    all_shipments_data = []
    page_url = api_url
    page_count = 0
    
    print("Extracting shipment data from all pages...")
    print("=" * 50)
    
    # Fetch all pages of data
    while page_url:
        page_count += 1
        print(f"Fetching page {page_count}...")
        
        # Make the API request
        response = requests.get(page_url, headers=headers)
        response.raise_for_status()
        
        # Parse the JSON response
        page_data = response.json()
        all_shipments_data.extend(page_data.get("data", []))
        
        # Check for next page
        links = page_data.get("links", {})
        page_url = links.get("next")
        
        # If next page exists, it might be a relative URL
        if page_url and not page_url.startswith("http"):
            page_url = f"https://api.terminal49.com{page_url}"
    
    print(f"Total pages fetched: {page_count}")
    print(f"Total shipments found: {len(all_shipments_data)}")
    print("=" * 50)
    
    for shipment in all_shipments_data:
        shipment_id = shipment.get("id", "")
        attributes = shipment.get("attributes", {})
        
        # Extract all available attributes
        shipment_info = {
            "shipment_id": shipment_id,
            "bol_number": attributes.get("bill_of_lading_number"),
            "reference_number": attributes.get("reference_number"),
            "shipping_line": attributes.get("shipping_line_name"),
            "origin_port": attributes.get("port_of_lading_name"),
            "origin_port_code": attributes.get("port_of_lading_locode"),
            "destination_port": attributes.get("port_of_discharge_name"),
            "destination_port_code": attributes.get("port_of_discharge_locode"),
            "vessel_name": attributes.get("vessel_name"),
            "voyage_number": attributes.get("voyage_number"),
            "estimated_arrival": attributes.get("pod_eta"),
            "actual_arrival": attributes.get("pod_ata"),
            "estimated_departure": attributes.get("pol_etd"),
            "actual_departure": attributes.get("pol_atd"),
            "created_at": attributes.get("created_at"),
            "updated_at": attributes.get("updated_at"),
            "status": attributes.get("transport_plan_status"),
            "container_count": len(shipment.get("relationships", {}).get("containers", {}).get("data", [])),
            "container_ids": [c.get("id") for c in shipment.get("relationships", {}).get("containers", {}).get("data", [])]
        }
        
        extracted_shipments.append(shipment_info)
    
    # Save to JSON file
    json_filename = f"shipments_data_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    with open(json_filename, 'w') as json_file:
        json.dump(extracted_shipments, json_file, indent=2)
    print(f"✅ Saved detailed JSON data to: {json_filename}")
    
    # Save to CSV file
    csv_filename = f"shipments_data_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    if extracted_shipments:
        with open(csv_filename, 'w', newline='') as csv_file:
            fieldnames = extracted_shipments[0].keys()
            writer = csv.DictWriter(csv_file, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(extracted_shipments)
        print(f"✅ Saved CSV data to: {csv_filename}")
    
    # Print summary statistics
    print("\n" + "=" * 50)
    print("EXTRACTION SUMMARY")
    print("=" * 50)
    print(f"Total shipments extracted: {len(extracted_shipments)}")
    
    # Group by origin port
    origins = {}
    destinations = {}
    shipping_lines = {}
    
    for shipment in extracted_shipments:
        origin = shipment['origin_port']
        destination = shipment['destination_port']
        line = shipment['shipping_line']
        
        origins[origin] = origins.get(origin, 0) + 1
        destinations[destination] = destinations.get(destination, 0) + 1
        if line:
            shipping_lines[line] = shipping_lines.get(line, 0) + 1
    
    print("\n📍 ORIGIN PORTS:")
    for port, count in sorted(origins.items(), key=lambda x: x[1], reverse=True):
        print(f"  • {port}: {count} shipments")
    
    print("\n📍 DESTINATION PORTS:")
    for port, count in sorted(destinations.items(), key=lambda x: x[1], reverse=True):
        print(f"  • {port}: {count} shipments")
    
    if shipping_lines:
        print("\n🚢 SHIPPING LINES:")
        for line, count in sorted(shipping_lines.items(), key=lambda x: x[1], reverse=True):
            print(f"  • {line}: {count} shipments")
    
    # Total containers
    total_containers = sum(s['container_count'] for s in extracted_shipments)
    print(f"\n📦 Total containers across all shipments: {total_containers}")
    
    # Show sample of extracted data
    print("\n" + "=" * 50)
    print("SAMPLE DATA (First 3 shipments):")
    print("=" * 50)
    for i, shipment in enumerate(extracted_shipments[:3], 1):
        print(f"\nShipment {i}:")
        print(f"  BOL: {shipment['bol_number']}")
        print(f"  Route: {shipment['origin_port']} → {shipment['destination_port']}")
        print(f"  Shipping Line: {shipment['shipping_line']}")
        print(f"  Vessel: {shipment['vessel_name']}")
        print(f"  Containers: {shipment['container_count']}")
        print(f"  ETA: {shipment['estimated_arrival']}")
        print(f"  Status: {shipment['status']}")

except requests.exceptions.RequestException as e:
    print(f"An error occurred: {e}")