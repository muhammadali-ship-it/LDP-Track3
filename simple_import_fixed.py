#!/usr/bin/env python3
import csv
import json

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
            # Clean up fields and handle quotes
            def clean_field(value):
                if value is None or value == '':
                    return ''
                return value.replace("'", "''")
            
            # Generate container number (will be replaced with actual ones later)
            container_number = f"CONT{idx+1}_{row['bol_number'][:10]}"
            
            # Determine status
            pod_ata = row.get('pod_ata_at', '')
            status = 'completed' if pod_ata and pod_ata != '' else 'active'
            
            # Build SQL
            print(f"""INSERT INTO containers (
    id, shipment_id, bol_number, normalized_number, customer_name, ref_numbers, tags,
    shipping_line_name, shipping_line_scac, shipping_line_short_name,
    pol_port_name, pol_port_locode, pol_etd_at, pol_atd_at, pol_original_etd_at, pol_timezone,
    pod_port_name, pod_port_locode, pod_eta_at, pod_ata_at, pod_original_eta_at, pod_timezone,
    pod_vessel_imo, pod_vessel_name, pod_voyage_number,
    destination_name, destination_locode, destination_eta_at, destination_ata_at, 
    destination_original_eta_at, destination_timezone,
    line_tracking_last_attempted_at, line_tracking_last_succeeded_at,
    line_tracking_stopped_at, line_tracking_stopped_reason,
    container_count, container_ids,
    pod_terminal_id, port_of_discharge_id, port_of_lading_id, destination_id, destination_terminal_id,
    created_at_original, updated_at_original,
    container_number, equipment_type, status, available_for_pickup
) VALUES (
    '{container_id}',
    '{clean_field(row.get('shipment_id', ''))}',
    '{clean_field(row.get('bol_number', ''))}',
    '{clean_field(row.get('normalized_number', ''))}',
    '{clean_field(row.get('customer_name', ''))}',
    '{clean_field(row.get('ref_numbers', ''))}',
    '{clean_field(row.get('tags', ''))}',
    '{clean_field(row.get('shipping_line_name', ''))}',
    '{clean_field(row.get('shipping_line_scac', ''))}',
    '{clean_field(row.get('shipping_line_short_name', ''))}',
    '{clean_field(row.get('pol_port_name', ''))}',
    '{clean_field(row.get('pol_port_locode', ''))}',
    '{clean_field(row.get('pol_etd_at', ''))}',
    '{clean_field(row.get('pol_atd_at', ''))}',
    '{clean_field(row.get('pol_original_etd_at', ''))}',
    '{clean_field(row.get('pol_timezone', ''))}',
    '{clean_field(row.get('pod_port_name', ''))}',
    '{clean_field(row.get('pod_port_locode', ''))}',
    '{clean_field(row.get('pod_eta_at', ''))}',
    '{clean_field(row.get('pod_ata_at', ''))}',
    '{clean_field(row.get('pod_original_eta_at', ''))}',
    '{clean_field(row.get('pod_timezone', ''))}',
    '{clean_field(row.get('pod_vessel_imo', ''))}',
    '{clean_field(row.get('pod_vessel_name', ''))}',
    '{clean_field(row.get('pod_voyage_number', ''))}',
    '{clean_field(row.get('destination_name', ''))}',
    '{clean_field(row.get('destination_locode', ''))}',
    '{clean_field(row.get('destination_eta_at', ''))}',
    '{clean_field(row.get('destination_ata_at', ''))}',
    '{clean_field(row.get('destination_original_eta_at', ''))}',
    '{clean_field(row.get('destination_timezone', ''))}',
    '{clean_field(row.get('line_tracking_last_attempted_at', ''))}',
    '{clean_field(row.get('line_tracking_last_succeeded_at', ''))}',
    '{clean_field(row.get('line_tracking_stopped_at', ''))}',
    '{clean_field(row.get('line_tracking_stopped_reason', ''))}',
    '{clean_field(row.get('container_count', '1'))}',
    '{clean_field(row.get('container_ids', '[]'))}',
    '{clean_field(row.get('pod_terminal_id', ''))}',
    '{clean_field(row.get('port_of_discharge_id', ''))}',
    '{clean_field(row.get('port_of_lading_id', ''))}',
    '{clean_field(row.get('destination_id', ''))}',
    '{clean_field(row.get('destination_terminal_id', ''))}',
    '{clean_field(row.get('created_at', ''))}',
    '{clean_field(row.get('updated_at', ''))}',
    '{container_number}',
    '40HC',
    '{status}',
    false
) ON CONFLICT (id) DO NOTHING;""")
            
            count += 1
            
            # Import all data
            if count >= 1000:  # Limit to 1000 records for now
                break
        
        if count >= 1000:
            break

print()
print(f"-- Generated {count} INSERT statements")
print("-- Run this SQL script to import the data")