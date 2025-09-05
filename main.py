import os
import requests
import json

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
    # Make the API request
    response = requests.get(api_url, headers=headers)
    response.raise_for_status()

    # Parse the JSON response
    shipments_data = response.json()

    # Print a summary of the shipments
    print("Listing All Tracked Shipments:")
    print("----------------------------")
    for shipment in shipments_data.get("data", []):
        attributes = shipment.get("attributes", {})
        bol_number = attributes.get("bill_of_lading_number")
        origin_port = attributes.get("port_of_lading_name")
        destination_port = attributes.get("port_of_discharge_name")
        containers = shipment.get("relationships", {}).get("containers", {}).get("data", [])
        num_containers = len(containers)

        print(f"  - BOL: {bol_number}")
        print(f"    Origin: {origin_port}")
        print(f"    Destination: {destination_port}")
        print(f"    Number of Containers: {num_containers}")
        print("-" * 20)

except requests.exceptions.RequestException as e:
    print(f"An error occurred: {e}")