import os
import requests
import json
import csv
from datetime import datetime
from pprint import pprint

# Retrieve the API key from Replit Secrets
api_key = os.environ.get('TERMINAL49_API_KEY')

# Debug: Print all environment variables that start with TERMINAL
terminal_vars = {k: v for k, v in os.environ.items() if 'TERMINAL' in k.upper()}
print(f"Debug: Terminal environment variables: {terminal_vars}")
print(f"Debug: API key length: {len(api_key) if api_key else 'None'}")

if not api_key:
    print("Error: TERMINAL49_API_KEY not found. Make sure you've set it up in Replit Secrets.")
    print("Available env vars:", list(os.environ.keys())[:10])  # Show first 10 env vars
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
        
        # Debug: Print the structure of the first shipment on first page to see all available fields
        if page_count == 1 and page_data.get("data"):
            print("\n" + "=" * 50)
            print("DEBUG: Complete structure of first shipment:")
            print("=" * 50)
            first_shipment = page_data.get("data")[0]
            print("\n--- ATTRIBUTES available in the API ---")
            if "attributes" in first_shipment:
                for key in sorted(first_shipment["attributes"].keys()):
                    value = first_shipment["attributes"][key]
                    print(f"  • {key}: {value}")
            print("\n--- RELATIONSHIPS available in the API ---")
            if "relationships" in first_shipment:
                for key in sorted(first_shipment["relationships"].keys()):
                    print(f"  • {key}: {first_shipment['relationships'][key]}")
            print("=" * 50 + "\n")
        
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
        relationships = shipment.get("relationships", {})
        
        # Extract ALL available attributes from the API
        shipment_info = {
            # Core identifiers
            "shipment_id": shipment_id,
            "bol_number": attributes.get("bill_of_lading_number"),
            "normalized_number": attributes.get("normalized_number"),
            
            # Customer and reference info
            "customer_name": attributes.get("customer_name"),
            "ref_numbers": json.dumps(attributes.get("ref_numbers", [])) if attributes.get("ref_numbers") else None,
            "tags": json.dumps(attributes.get("tags", [])) if attributes.get("tags") else None,
            
            # Shipping line info
            "shipping_line_name": attributes.get("shipping_line_name"),
            "shipping_line_scac": attributes.get("shipping_line_scac"),
            "shipping_line_short_name": attributes.get("shipping_line_short_name"),
            
            # Port of Lading (Origin) info
            "pol_port_name": attributes.get("port_of_lading_name"),
            "pol_port_locode": attributes.get("port_of_lading_locode"),
            "pol_etd_at": attributes.get("pol_etd_at"),
            "pol_atd_at": attributes.get("pol_atd_at"),
            "pol_original_etd_at": attributes.get("pol_original_etd_at"),
            "pol_timezone": attributes.get("pol_timezone"),
            
            # Port of Discharge (Destination) info
            "pod_port_name": attributes.get("port_of_discharge_name"),
            "pod_port_locode": attributes.get("port_of_discharge_locode"),
            "pod_eta_at": attributes.get("pod_eta_at"),
            "pod_ata_at": attributes.get("pod_ata_at"),
            "pod_original_eta_at": attributes.get("pod_original_eta_at"),
            "pod_timezone": attributes.get("pod_timezone"),
            
            # POD Vessel info
            "pod_vessel_imo": attributes.get("pod_vessel_imo"),
            "pod_vessel_name": attributes.get("pod_vessel_name"),
            "pod_voyage_number": attributes.get("pod_voyage_number"),
            
            # Final destination info
            "destination_name": attributes.get("destination_name"),
            "destination_locode": attributes.get("destination_locode"),
            "destination_eta_at": attributes.get("destination_eta_at"),
            "destination_ata_at": attributes.get("destination_ata_at"),
            "destination_original_eta_at": attributes.get("destination_original_eta_at"),
            "destination_timezone": attributes.get("destination_timezone"),
            
            # Line tracking info
            "line_tracking_last_attempted_at": attributes.get("line_tracking_last_attempted_at"),
            "line_tracking_last_succeeded_at": attributes.get("line_tracking_last_succeeded_at"),
            "line_tracking_stopped_at": attributes.get("line_tracking_stopped_at"),
            "line_tracking_stopped_reason": attributes.get("line_tracking_stopped_reason"),
            
            # Timestamps
            "created_at": attributes.get("created_at"),
            "updated_at": attributes.get("updated_at"),
            
            # Container info
            "container_count": len(relationships.get("containers", {}).get("data", [])),
            "container_ids": json.dumps([c.get("id") for c in relationships.get("containers", {}).get("data", [])]),
            
            # Relationship IDs
            "pod_terminal_id": relationships.get("pod_terminal", {}).get("data", {}).get("id") if relationships.get("pod_terminal", {}).get("data") else None,
            "port_of_discharge_id": relationships.get("port_of_discharge", {}).get("data", {}).get("id") if relationships.get("port_of_discharge", {}).get("data") else None,
            "port_of_lading_id": relationships.get("port_of_lading", {}).get("data", {}).get("id") if relationships.get("port_of_lading", {}).get("data") else None,
            "destination_id": relationships.get("destination", {}).get("data", {}).get("id") if relationships.get("destination", {}).get("data") else None,
            "destination_terminal_id": relationships.get("destination_terminal", {}).get("data", {}).get("id") if relationships.get("destination_terminal", {}).get("data") else None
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
        origin = shipment['pol_port_name']
        destination = shipment['pod_port_name']
        line = shipment['shipping_line_name']
        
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
        print(f"  Customer: {shipment['customer_name']}")
        print(f"  Route: {shipment['pol_port_name']} → {shipment['pod_port_name']}")
        print(f"  Shipping Line: {shipment['shipping_line_name']}")
        print(f"  POD Vessel: {shipment['pod_vessel_name']}")
        print(f"  POD Voyage: {shipment['pod_voyage_number']}")
        print(f"  Containers: {shipment['container_count']}")
        print(f"  POL ETD: {shipment['pol_etd_at']}")
        print(f"  POD ETA: {shipment['pod_eta_at']}")
        print(f"  Reference Numbers: {shipment['ref_numbers']}")
        print(f"  Tags: {shipment['tags']}")

except requests.exceptions.RequestException as e:
    print(f"An error occurred: {e}")