#!/usr/bin/env python3
import csv
import json
import os
import sys

# Read the CSV and generate SQL statements
csv_file = 'shipments_data_20250910_145851.csv'

print("-- SQL script to import Terminal 49 data")
print("-- Generated from:", csv_file)
print()

with open(csv_file, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    
    count = 0
    for row in reader:
        # Parse container IDs
        container_ids = []
        try:
            container_ids_str = row.get('container_ids', '[]')
            if container_ids_str and container_ids_str != '':
                container_ids = json.loads(container_ids_str)
        except:
            pass
        
        # Create at least one container record per shipment
        if not container_ids:
            container_ids = [row['shipment_id']]  # Use shipment_id as fallback
        
        for idx, container_id in enumerate(container_ids):
            # Clean up fields
            bol_number = row['bol_number'].replace("'", "''")
            customer_name = row['customer_name'].replace("'", "''") if row['customer_name'] else 'Unknown'
            tags = row['tags'].replace("'", "''") if row['tags'] else '[]'
            shipping_line = row['shipping_line_name'].replace("'", "''") if row['shipping_line_name'] else ''
            pol_port = row['pol_port_name'].replace("'", "''") if row['pol_port_name'] else ''
            pod_port = row['pod_port_name'].replace("'", "''") if row['pod_port_name'] else ''
            destination = row['destination_name'].replace("'", "''") if row['destination_name'] else pod_port
            pod_eta = row['pod_eta_at'] if row['pod_eta_at'] and row['pod_eta_at'] != '' else 'NULL'
            pod_ata = row['pod_ata_at'] if row.get('pod_ata_at') and row['pod_ata_at'] != '' else None
            
            # Generate container number (will be replaced with actual ones later)
            container_number = f"CONT{idx+1}_{bol_number[:10]}"
            
            # Determine status
            status = 'completed' if pod_ata else 'active'
            
            # Format pod_eta for SQL
            if pod_eta != 'NULL':
                pod_eta = f"'{pod_eta}'"
            
            print(f"""INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '{container_id}',
    '{row['shipment_id']}',
    '{bol_number}',
    '{container_number}',
    '{customer_name}',
    '{tags}',
    '{shipping_line}',
    '{pol_port}',
    '{pod_port}',
    '{destination}',
    {pod_eta},
    '{status}',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;""")
            
            count += 1
            
            # Limit to first 100 for testing
            if count >= 100:
                break
        
        if count >= 100:
            break

print()
print(f"-- Generated {count} INSERT statements")
print("-- Run this SQL script to import the data")