import os
import csv
import json
import psycopg2
from psycopg2.extras import execute_values
from datetime import datetime

# Get database URL from environment
DATABASE_URL = os.environ.get('DATABASE_URL')

if not DATABASE_URL:
    print("Error: DATABASE_URL not found.")
    exit()

conn = None
try:
    # Connect to database
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    
    # Read the CSV file
    with open('shipments_data_20250910_145851.csv', 'r') as csvfile:
        reader = csv.DictReader(csvfile)
        
        # Prepare data for insertion
        containers_data = []
        
        for row in reader:
            # Parse container IDs
            container_ids = []
            try:
                container_ids_str = row.get('container_ids', '[]')
                container_ids = json.loads(container_ids_str) if container_ids_str else []
            except:
                container_ids = []
            
            # For each container, create a record
            if container_ids:
                for idx, container_id in enumerate(container_ids):
                    container_data = (
                        container_id,  # id
                        row['shipment_id'],  # shipment_id
                        row['bol_number'],  # bol_number
                        f"CONT{idx+1}_{row['bol_number'][:10]}",  # container_number (placeholder)
                        row['customer_name'],  # customer_name
                        row['tags'],  # tags (as JSON string)
                        row['shipping_line_name'],  # shipping_line_name
                        row['pol_port_name'],  # pol_port_name
                        row['pod_port_name'],  # pod_port_name
                        row['destination_name'] if row['destination_name'] else row['pod_port_name'],  # destination_name
                        row['pod_eta_at'] if row['pod_eta_at'] else None,  # pod_eta_at
                        'active' if not row.get('pod_ata_at') else 'completed',  # status
                        '40HC',  # equipment_type (placeholder)
                        None,  # last_free_day_on
                        None,  # pickup_appointment_at
                        False,  # available_for_pickup
                        datetime.now(),  # created_at
                        datetime.now()  # updated_at
                    )
                    containers_data.append(container_data)
            else:
                # Create at least one container record even if no container IDs
                container_data = (
                    row['shipment_id'],  # id (use shipment_id as container id)
                    row['shipment_id'],  # shipment_id
                    row['bol_number'],  # bol_number
                    f"CONT_{row['bol_number'][:10]}",  # container_number (placeholder)
                    row['customer_name'],  # customer_name
                    row['tags'],  # tags (as JSON string)
                    row['shipping_line_name'],  # shipping_line_name
                    row['pol_port_name'],  # pol_port_name
                    row['pod_port_name'],  # pod_port_name
                    row['destination_name'] if row['destination_name'] else row['pod_port_name'],  # destination_name
                    row['pod_eta_at'] if row['pod_eta_at'] else None,  # pod_eta_at
                    'active' if not row.get('pod_ata_at') else 'completed',  # status
                    '40HC',  # equipment_type (placeholder)
                    None,  # last_free_day_on
                    None,  # pickup_appointment_at
                    False,  # available_for_pickup
                    datetime.now(),  # created_at
                    datetime.now()  # updated_at
                )
                containers_data.append(container_data)
    
    # Insert data into containers table
    insert_query = """
        INSERT INTO containers (
            id, shipment_id, bol_number, container_number, customer_name, tags,
            shipping_line_name, pol_port_name, pod_port_name, destination_name,
            pod_eta_at, status, equipment_type, last_free_day_on,
            pickup_appointment_at, available_for_pickup, created_at, updated_at
        ) VALUES %s
        ON CONFLICT (id) DO NOTHING
    """
    
    # Execute batch insert
    execute_values(cur, insert_query, containers_data)
    
    # Commit changes
    conn.commit()
    
    # Get count of inserted records
    cur.execute("SELECT COUNT(*) FROM containers")
    result = cur.fetchone()
    count = result[0] if result else 0
    
    print(f"✅ Successfully imported {len(containers_data)} container records")
    print(f"✅ Total containers in database: {count}")
    
    # Close connection
    cur.close()
    conn.close()
    
except Exception as e:
    print(f"Error: {e}")
    if conn:
        conn.rollback()
        conn.close()