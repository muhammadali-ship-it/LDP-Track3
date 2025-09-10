-- SQL script to import Terminal 49 data
-- Generated from: shipments_data_20250910_145851.csv

INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '4fb04dce-fd2d-4969-a3cd-68600e926020',
    'e23aba93-8ac5-48b5-b9d1-0e7c38718bfd',
    'HLCUKHI250741640',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '747bf21e-31fc-4fe1-980e-605108776d34',
    '1b419967-841f-4a63-9abe-82519a33e835',
    'HLCUKHI250710270',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '1f572475-0679-4277-bf35-fa78e65220b9',
    '7d71c5e9-f497-4e9f-8453-15b6ea945f6f',
    'HLCUKHI250707418',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '35ec86cf-bb01-4bf6-a3f5-674e4ec39f32',
    '33391e5d-4a09-432c-839c-066ea1d7d13d',
    'ZIMUHCM80562213',
    'CONT1_ZIMUHCM805',
    'LDP Logistics',
    '["CUS-EASY HAUL EXPRESS", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Zim American Integrated Shipping Services',
    'Vung Tau',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'ce75abd1-73e3-4898-805b-e28f4f122d4f',
    '33391e5d-4a09-432c-839c-066ea1d7d13d',
    'ZIMUHCM80562213',
    'CONT2_ZIMUHCM805',
    'LDP Logistics',
    '["CUS-EASY HAUL EXPRESS", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Zim American Integrated Shipping Services',
    'Vung Tau',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '2af980df-f879-46b4-8880-11f5b5c4eae7',
    '33391e5d-4a09-432c-839c-066ea1d7d13d',
    'ZIMUHCM80562213',
    'CONT3_ZIMUHCM805',
    'LDP Logistics',
    '["CUS-EASY HAUL EXPRESS", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Zim American Integrated Shipping Services',
    'Vung Tau',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '5e20e6e1-45d2-43da-a432-ac3d2e589cdb',
    '33391e5d-4a09-432c-839c-066ea1d7d13d',
    'ZIMUHCM80562213',
    'CONT4_ZIMUHCM805',
    'LDP Logistics',
    '["CUS-EASY HAUL EXPRESS", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Zim American Integrated Shipping Services',
    'Vung Tau',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '0e8f8e29-73f7-469f-a87d-9974b7561168',
    '9d16a2f3-656b-4bf0-af14-c15a2e8d0e84',
    'HLCUKHI250741630',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '53d31f39-490c-4648-ab54-654a9a799512',
    '682d84e4-3598-47ab-a7a1-0ff5f2e7270d',
    'ZIMUHAI80164336',
    'CONT1_ZIMUHAI801',
    'LDP Logistics',
    '["CUS-EASY HAUL EXPRESS", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Zim American Integrated Shipping Services',
    'Da-Nang',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '42565de1-e020-409c-9e18-fa1376cbeae5',
    '84627aad-b9a1-4c39-8c22-9f6109520866',
    'HLCUKHI250724160',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'f4ab5db7-7b13-4793-94f9-8b38673066a5',
    'fbcbcaff-c8ae-4137-bd14-16c590853653',
    'ONEYJKTF49752700',
    'CONT1_ONEYJKTF49',
    'LDP Logistics',
    '["CUS-INTERFREIGHT HARMONIZED LOGISTICS INC", "SR-DRAKE WEST", "CR-KYLE STONES", "OF-LOGISTICSSALES-SARAH"]',
    'Ocean Network Express',
    'Jakarta, Java',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'f1ed858e-c524-40d9-b893-e48349314c32',
    'ad9e6f36-a3e0-471e-96ea-e5340db6c5c8',
    'HDMUNKGM90884200',
    'CONT1_HDMUNKGM90',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "CR-LUKE BAKER", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Hyundai Merchant Marine',
    'Shanghai',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '207c0b90-8304-49c2-97ff-f9c12c9b1f5e',
    '99487e33-5c26-442a-9cfb-eaa3c6bcbea4',
    'YMJAE209079225',
    'CONT1_YMJAE20907',
    'LDP Logistics',
    '["CUS-ROUND THE WORLD LOGISTICS CORP", "SR-ALAN GILBERT", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICS-SALES-ALAN"]',
    'Yangming Marine Transport',
    'Kaohsiung',
    'Houston',
    'Houston',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'cd8bc832-433e-4faf-a644-13fffd4b46d7',
    'b1137955-2349-441d-b729-471082b37c3f',
    'YMJAE209079475',
    'CONT1_YMJAE20907',
    'LDP Logistics',
    '["CUS-ROUND THE WORLD LOGISTICS CORP", "SR-ALAN GILBERT", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICS-SALES-ALAN"]',
    'Yangming Marine Transport',
    'Kaohsiung',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'b441abc3-bc11-47dd-a150-992b9e3907c0',
    'a409cefa-8e36-4317-a32d-8550d58cd319',
    'CMDUDJA1384017',
    'CONT1_CMDUDJA138',
    'LDP Logistics',
    '["CUS-INTERFREIGHT HARMONIZED LOGISTICS INC", "SR-DRAKE WEST", "CR-EDD COLLINS", "OF-LOGISTICSSALES-SARAH"]',
    'CMA CGM',
    'Jakarta, Java',
    'Seattle',
    'Seattle',
    '2025-09-09T12:00:00Z',
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '299aff5d-8780-4c66-b8c0-a43ceced57cc',
    '5e398ab5-26d8-474c-b477-d83d9041f729',
    'ONEYJKTF60945400',
    'CONT1_ONEYJKTF60',
    'LDP Logistics',
    '["CUS-INTERFREIGHT HARMONIZED LOGISTICS INC", "SR-DRAKE WEST", "CR-KYLE STONES", "OF-LOGISTICSSALES-SARAH"]',
    'Ocean Network Express',
    'Jakarta, Java',
    'Houston',
    'Houston',
    '2025-09-14T09:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '94b76f48-df1b-4e15-ba08-8f2627289a73',
    'd8cb68fa-b895-4382-8f27-4242f3008533',
    'MAEU255593408',
    'CONT1_MAEU255593',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Maersk',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '6a629908-26cf-4bef-8547-528713be4dcb',
    '9a5f41c4-67c8-47ab-83b8-8aa9d821daba',
    'MAEU255593197',
    'CONT1_MAEU255593',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Maersk',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'a54af36b-686b-438f-bbc4-82fdba655246',
    '968c6ce5-0f11-416f-9715-3dfc97a1e6e1',
    'YMJAW520017844',
    'CONT1_YMJAW52001',
    'LDP Logistics',
    '["CUS-WHITE SPACE NEW YORK", "LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Yangming Marine Transport',
    'Tuticorin',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'be7536ab-2efc-4f2a-b9e5-366522f960c0',
    'a47ea7c0-8d90-42d2-b546-27d03ad7744f',
    'EGLV140558275912',
    'CONT1_EGLV140558',
    'LDP Logistics',
    '["CUS-NEW SUN LOGISTICS INC", "SR-PETER JONES", "CR-KYLE STONES", "OF-LOGISTICSSALES-MARK"]',
    'Evergreen',
    'Qingdao',
    'New York / New Jersey',
    'New York / New Jersey',
    '2025-09-11T04:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'b848e15a-058e-4827-b75b-ea622336ce08',
    'f38a5163-c864-4ea4-86da-e0ca09c4b953',
    'ZIMUSNH7824506',
    'CONT1_ZIMUSNH782',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Zim American Integrated Shipping Services',
    'Shanghai',
    'New York / New Jersey',
    'New York / New Jersey',
    '2025-09-18T10:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '9bfc2e20-2eeb-4b1a-820e-8ee546d96509',
    'f38a5163-c864-4ea4-86da-e0ca09c4b953',
    'ZIMUSNH7824506',
    'CONT2_ZIMUSNH782',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Zim American Integrated Shipping Services',
    'Shanghai',
    'New York / New Jersey',
    'New York / New Jersey',
    '2025-09-18T10:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '72b0b18e-1819-4555-86c5-ac8a64302e39',
    'f38a5163-c864-4ea4-86da-e0ca09c4b953',
    'ZIMUSNH7824506',
    'CONT3_ZIMUSNH782',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Zim American Integrated Shipping Services',
    'Shanghai',
    'New York / New Jersey',
    'New York / New Jersey',
    '2025-09-18T10:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'cb09cc42-4e61-4c69-ace7-383c46262ba5',
    'f38a5163-c864-4ea4-86da-e0ca09c4b953',
    'ZIMUSNH7824506',
    'CONT4_ZIMUSNH782',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Zim American Integrated Shipping Services',
    'Shanghai',
    'New York / New Jersey',
    'New York / New Jersey',
    '2025-09-18T10:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '82a61698-d2b6-49d5-bdad-0d437ae65816',
    'f38a5163-c864-4ea4-86da-e0ca09c4b953',
    'ZIMUSNH7824506',
    'CONT5_ZIMUSNH782',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Zim American Integrated Shipping Services',
    'Shanghai',
    'New York / New Jersey',
    'New York / New Jersey',
    '2025-09-18T10:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '288c0482-5bb4-4154-895b-9f38f89d65dd',
    'ec932f04-8676-49a8-b413-d76e10709ac7',
    'COSU6424564040',
    'CONT1_COSU642456',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-KYLE STONES", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'COSCO',
    'Karachi',
    'Long Beach',
    'Long Beach',
    '2025-09-10T23:30:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '6ab980b4-7b99-4916-b876-835674719ba2',
    '4e1372d4-0ee5-4fb4-8183-223d2d71b888',
    'YMJAE209079604',
    'CONT1_YMJAE20907',
    'LDP Logistics',
    '["CUS-ROUND THE WORLD LOGISTICS CORP", "SR-ALAN GILBERT", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICS-SALES-ALAN"]',
    'Yangming Marine Transport',
    'Kaohsiung',
    'Houston',
    'Houston',
    '2025-09-13T19:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '7032c28c-dab6-48f1-857a-8c0c35a9bbcf',
    '0ccd6945-c7ff-4745-948c-a437a7d7ab97',
    'MEDUK8725021',
    'CONT1_MEDUK87250',
    'LDP Logistics',
    '["CUS-BUMERANG FREIGHT (US)", "SR-ACE PARKER", "CR-LIAM BROOKS", "OF-LOGISTICSSALES-SARAH"]',
    'Mediterranean Shipping Company',
    'Gebze',
    'New Orleans',
    'New Orleans',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '9609ab58-def9-49ff-93bd-1e359ddfe48d',
    '8fcb36cc-fb17-4848-8908-4d8b2cf04e1a',
    'COSU6424564020',
    'CONT1_COSU642456',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-LUKE BAKER", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'COSCO',
    'Karachi',
    'Long Beach',
    'Long Beach',
    '2025-09-10T23:30:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'ce2d7a57-7562-409a-a442-ab7cd76727dd',
    'c5133a9c-0b9b-42a1-bce5-a5b7593153c6',
    'COSU6424564060',
    'CONT1_COSU642456',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-KYLE STONES", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'COSCO',
    'Karachi',
    'Long Beach',
    'Long Beach',
    '2025-09-10T23:30:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '9532e0d8-8dcd-4297-ad6c-759b8724cd11',
    '8041a3b5-62a4-49a4-af2c-b54409ea5d7e',
    'HLCUIT1250711491',
    'CONT1_HLCUIT1250',
    'LDP Logistics',
    '["CUS-AMTRANS LOGISTICA E TRANSPORTES INTER LTDA", "SR-HARRY JONES", "CR-KYLE STONES", "OF-LOGISTICSSALES-SARAH"]',
    'Hapag-Lloyd',
    'Itajai',
    'Virginia',
    'Virginia',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'da7a1591-6621-493a-a08d-79e1c753c967',
    '773b3d79-b308-4b40-85b1-8b892ca0bb77',
    'ONEYDADF07517700',
    'CONT1_ONEYDADF07',
    'LDP Logistics',
    '["CUS-EASY HAUL EXPRESS", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Ocean Network Express',
    'Da-Nang',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'f0098aa2-d1a1-417f-8509-e234a1b3c176',
    '773b3d79-b308-4b40-85b1-8b892ca0bb77',
    'ONEYDADF07517700',
    'CONT2_ONEYDADF07',
    'LDP Logistics',
    '["CUS-EASY HAUL EXPRESS", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Ocean Network Express',
    'Da-Nang',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '3971aeda-109d-4712-bf98-8c07947a011a',
    '773b3d79-b308-4b40-85b1-8b892ca0bb77',
    'ONEYDADF07517700',
    'CONT3_ONEYDADF07',
    'LDP Logistics',
    '["CUS-EASY HAUL EXPRESS", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Ocean Network Express',
    'Da-Nang',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'a51b156c-6573-4a57-8f76-650dc8bd7554',
    '773b3d79-b308-4b40-85b1-8b892ca0bb77',
    'ONEYDADF07517700',
    'CONT4_ONEYDADF07',
    'LDP Logistics',
    '["CUS-EASY HAUL EXPRESS", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Ocean Network Express',
    'Da-Nang',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '90b7297e-db65-48fe-82ec-81b671a2e330',
    'fe19b842-4ff4-4fe3-b3c8-ffbec2c37997',
    'ONEYKHIF18594800',
    'CONT1_ONEYKHIF18',
    'LDP Logistics',
    '["CUS-RZ OUTDOORS INC", "SR-MASON REED", "SR-DEAN WEST", "CR-MASON REED", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Ocean Network Express',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    '2025-09-14T20:30:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '215b9e8d-4be6-486a-a737-68f4f5009367',
    '51532332-f5ad-41cd-b681-9db12644dd38',
    'CMDUAKI0587546',
    'CONT1_CMDUAKI058',
    'LDP Logistics',
    '["CUS-COMBINED FREIGHT INTERNATIONAL", "SR-FINN ARCHER", "SR-LIAM BROOKS", "CR-LIAM BROOKS", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'CMA CGM',
    'Port Qasim',
    'Savannah',
    'Savannah',
    '2025-09-11T10:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '73ca78e3-2ca7-4c65-a690-3f4011b7b741',
    'cd2ac791-c462-4908-b301-63ca223ad367',
    'ONEYKHIF21294600',
    'CONT1_ONEYKHIF21',
    'LDP Logistics',
    '["SH-SONIC TEXTILE INDUSTRIES (PVT) LTD.", "CO-ZUNI SPORTSWEAR", "OF-GRVT"]',
    'Ocean Network Express',
    'Karachi',
    'Los Angeles',
    'Los Angeles',
    '2025-10-06T15:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '61848597-f5da-4f09-953a-677c6f903ffe',
    '7ae30ab7-34dc-482c-a20f-ec981049a751',
    'HLCUSHA2507AWSL5',
    'CONT1_HLCUSHA250',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-MASON REED", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Hapag-Lloyd',
    'Shanghai',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '23d04839-687f-4bfc-89eb-01ae16b3be81',
    '7ae30ab7-34dc-482c-a20f-ec981049a751',
    'HLCUSHA2507AWSL5',
    'CONT2_HLCUSHA250',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-MASON REED", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Hapag-Lloyd',
    'Shanghai',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'e56f1012-bd33-4d0c-8470-d3407bdc7b24',
    '7ae30ab7-34dc-482c-a20f-ec981049a751',
    'HLCUSHA2507AWSL5',
    'CONT3_HLCUSHA250',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-MASON REED", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Hapag-Lloyd',
    'Shanghai',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'ee6f8ec3-90cb-40dc-9795-069470333013',
    '7ae30ab7-34dc-482c-a20f-ec981049a751',
    'HLCUSHA2507AWSL5',
    'CONT4_HLCUSHA250',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-MASON REED", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Hapag-Lloyd',
    'Shanghai',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '673af1d3-a2b4-46de-8bcf-f86e3c28f631',
    '76c6f356-1f04-4b17-91fd-480117d61e6c',
    'HLCUKHI250724105',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '82f822ec-c92c-4e76-b6bc-f64ff2f9387f',
    '57c06d12-bfcc-4435-a31c-919df862bc64',
    'HLCUKHI250710258',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '8a20efa9-23d4-4b62-91c3-55f34b8c1284',
    'e4ab2610-a445-4adc-bcdd-13e31483ba53',
    'HLCUKHI250710214',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '875b2850-b61a-485c-ae26-90117dfe3ecf',
    '7b23668c-8c63-41b2-9423-850683ee2a51',
    'HLCUKHI250724171',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '9e26c8a4-9dcb-41e4-ad42-37028b179ee5',
    'd7af0edb-8d67-4b7f-9054-b28f2fecd5bb',
    'HLCUKHI250734218',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-KYLE STONES", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'Charleston',
    'Charleston',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'be6d6e3c-278e-430d-9ff3-7e175ef95490',
    'd2bfefe9-af34-4673-b705-8ab06e901bda',
    'HDMUSELM27953300',
    'CONT1_HDMUSELM27',
    'LDP Logistics',
    '["CUS-TRANS WORLD LOGITEC", "INC.", "SR-CHRIS WILLIAM", "CR-MASON REED", "OF-LOGISTICSSALES-MARK"]',
    'Hyundai Merchant Marine',
    'Busan',
    'Savannah',
    'Atlanta',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '5328024b-0ff1-4f4a-a796-ca60ec1145a7',
    'd2bfefe9-af34-4673-b705-8ab06e901bda',
    'HDMUSELM27953300',
    'CONT2_HDMUSELM27',
    'LDP Logistics',
    '["CUS-TRANS WORLD LOGITEC", "INC.", "SR-CHRIS WILLIAM", "CR-MASON REED", "OF-LOGISTICSSALES-MARK"]',
    'Hyundai Merchant Marine',
    'Busan',
    'Savannah',
    'Atlanta',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '22694e21-f070-48fb-8019-473a18cb4e53',
    'd2bfefe9-af34-4673-b705-8ab06e901bda',
    'HDMUSELM27953300',
    'CONT3_HDMUSELM27',
    'LDP Logistics',
    '["CUS-TRANS WORLD LOGITEC", "INC.", "SR-CHRIS WILLIAM", "CR-MASON REED", "OF-LOGISTICSSALES-MARK"]',
    'Hyundai Merchant Marine',
    'Busan',
    'Savannah',
    'Atlanta',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '5a4cb083-a394-41c0-90f5-044269369828',
    'd2bfefe9-af34-4673-b705-8ab06e901bda',
    'HDMUSELM27953300',
    'CONT4_HDMUSELM27',
    'LDP Logistics',
    '["CUS-TRANS WORLD LOGITEC", "INC.", "SR-CHRIS WILLIAM", "CR-MASON REED", "OF-LOGISTICSSALES-MARK"]',
    'Hyundai Merchant Marine',
    'Busan',
    'Savannah',
    'Atlanta',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '9acceec3-aa02-4883-88f1-01fd9fb2459f',
    'd2bfefe9-af34-4673-b705-8ab06e901bda',
    'HDMUSELM27953300',
    'CONT5_HDMUSELM27',
    'LDP Logistics',
    '["CUS-TRANS WORLD LOGITEC", "INC.", "SR-CHRIS WILLIAM", "CR-MASON REED", "OF-LOGISTICSSALES-MARK"]',
    'Hyundai Merchant Marine',
    'Busan',
    'Savannah',
    'Atlanta',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '72457a32-9f09-4691-ac7f-6690ae37d023',
    'f9d302d9-a781-4f25-85f2-0aa8d0b02393',
    'WHLC045FX12379',
    'CONT1_WHLC045FX1',
    'LDP Logistics',
    '["CUS-ROUND THE WORLD LOGISTICS CORP", "SR-ALAN GILBERT", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICS-SALES-ALAN"]',
    'Wan Hai Lines',
    'Port Klang (Pelabuhan Klang)',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'd8776fb3-288d-46d8-afc9-c752c361c447',
    'ced3b74a-1ede-4f0f-a3e7-08dcae09c52d',
    'WHLC039FX79187',
    'CONT1_WHLC039FX7',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Wan Hai Lines',
    'Cai Mep',
    'Los Angeles',
    'Los Angeles',
    '2025-09-29T16:30:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '0c97e37c-1c92-4666-9e6d-44e77f042a84',
    '0098e1ea-2f17-482e-b673-5d3b707e78dd',
    'HLCUKHI250724138',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'aba710e3-61ea-415d-85a9-e07c20a4f3ef',
    'c356ab69-f0c6-463a-8681-e6bc1cae59fb',
    'HLCUKHI250710291',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-LUKE BAKER", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '6e70c3c3-b5c2-49c7-8851-2e44bc03a39b',
    '5b7305bd-e81f-4841-87ed-e88a9e40d081',
    'WHLC039FX74656',
    'CONT1_WHLC039FX7',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Wan Hai Lines',
    'Cai Mep',
    'Los Angeles',
    'Los Angeles',
    '2025-09-29T16:30:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'ea53d026-a52f-4335-9a5e-d6cfe23bf64f',
    '79fd7722-2351-4fb5-9700-80d03af82dc3',
    'HLCUKHI250710978',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-LUKE BAKER", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'Charleston',
    'Charleston',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'efe7989b-b780-455b-95bb-5ea355790e07',
    '3d015c21-1eeb-4eb4-9fea-7615b9ed32e5',
    'HLCUKHI250710945',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-KYLE STONES", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'Charleston',
    'Charleston',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'e36bd21c-6b07-46f5-ad44-a97ea3d21d2b',
    '6a14ef42-7bb2-4ad0-aec4-eb975d866020',
    'HLCUKHI250710320',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '180afa57-30c0-4a22-8180-86b41887d2f3',
    'e5de8634-109b-4d9d-9e9c-44e239c630b4',
    'HLCUKHI250724127',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '4309d962-7df4-4439-aa80-34aaaf436cbc',
    '3b83d02b-64a2-49a8-95c7-5e201aee914d',
    'HLCUKHI250710310',
    'CONT1_HLCUKHI250',
    'LDP Logistics',
    '["CUS-VAM TRANS LLC", "SR-ALAN GILBERT", "SR-LUKE BAKER", "SR-KYLE STONES", "CR-KYLE STONES", "OF-LOGISTICS-SALES-ALAN"]',
    'Hapag-Lloyd',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '7cb00994-fb85-41a5-8fe1-599aad3319ee',
    '9c1e2e94-3322-4d78-96f0-840a31079173',
    'HLCUBO12507CBEV5',
    'CONT1_HLCUBO1250',
    'LDP Logistics',
    '["CUS-SEVEN SEAS SHIPPING USA INC", "SR-SCOTT SMITH", "CR-SCOTT SMITH", "OF-LOGISTICSSALES-MARK"]',
    'Hapag-Lloyd',
    'Nhava Sheva',
    'Virginia',
    'Chicago',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'c3da2584-8d54-45c5-b1ff-80a514478a16',
    '3e5b27a3-f7bb-4a8d-b7fa-b49c4f426220',
    'HLCURTM250812725',
    'CONT1_HLCURTM250',
    'LDP Logistics',
    '["CUS-INTERFREIGHT HARMONIZED LOGISTICS INC", "SR-DRAKE WEST", "CR-LUCAS HART", "OF-LOGISTICSSALES-SARAH"]',
    'Hapag-Lloyd',
    'Rotterdam',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '05889892-0ce5-4778-ad76-4e83508fac6a',
    '476f4fc4-0843-4b50-85ae-4df7aa63eaa7',
    'EGLV003500766474',
    'CONT1_EGLV003500',
    'LDP Logistics',
    '["CUS-ROUND THE WORLD LOGISTICS CORP", "SR-ALAN GILBERT", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICS-SALES-ALAN"]',
    'Evergreen',
    'Kaohsiung',
    'Charleston',
    'Charleston',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '188ba4c3-942b-427a-b1ea-9257fb1f1cef',
    '225007f7-c3c0-48ef-bbf8-3dc501d61f6e',
    'ZIMUNGB20247677',
    'CONT1_ZIMUNGB202',
    'LDP Logistics',
    '["CUS-TRANSMARINE LOGISTICS INC.", "SR-ZACK HOPE", "CR-EDD COLLINS", "OF-LOGISTICSSALES-MARK"]',
    'Zim American Integrated Shipping Services',
    'Ningbo',
    'Savannah',
    'Savannah',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'bc7e719a-38b5-49ff-9c43-97ebbdc0aa22',
    '5aea2a00-4aca-498e-a3c2-ac74d01bccc5',
    'EGLV003500727070',
    'CONT1_EGLV003500',
    'LDP Logistics',
    '["CUS-ROUND THE WORLD LOGISTICS CORP", "SR-ALAN GILBERT", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICS-SALES-ALAN"]',
    'Evergreen',
    'Kaohsiung',
    'Charleston',
    'Charleston',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'f42ac45d-c81e-424e-817e-c0380dadc4aa',
    '2aa99269-0aec-46de-8c3e-825953cff7fd',
    'MAEU255472213',
    'CONT1_MAEU255472',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-KYLE STONES", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Port Qasim',
    'Charleston',
    'Charleston',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '35493208-9b49-476c-b7fb-e9e852849c63',
    '4b6ef85a-da9e-40c0-b5aa-9eec310936b4',
    'MEDUOO736138',
    'CONT1_MEDUOO7361',
    'LDP Logistics',
    '["CUS-FREIGHT SYSTEMS", "INC", "SR-HARRY JONES", "CR-KYLE STONES", "OF-LOGISTICSSALES-SARAH"]',
    'Mediterranean Shipping Company',
    'Cochin',
    'New York / New Jersey',
    'Indianapolis',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '65803265-7048-4be3-bbda-1126d4238eea',
    '4421c7de-fc18-44e7-a733-9fcd72be4df9',
    'ONEYSHAFM6413700',
    'CONT1_ONEYSHAFM6',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-MASON REED", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Ocean Network Express',
    'Shanghai',
    'Los Angeles',
    'Atlanta',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '1cd261fe-a9ea-485b-bc9a-9ad53d02ab44',
    '4ef9df9b-fa0d-4798-b4ec-8bb39f577dca',
    'MAEU255471844',
    'CONT1_MAEU255471',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-LUKE BAKER", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Port Qasim',
    'Charleston',
    'Charleston',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'a4ad1330-9ce9-4d83-b8c5-cf2240059454',
    'fd28334e-f2eb-4d89-81ee-fcfe909e73ab',
    'COSU6424326170',
    'CONT1_COSU642432',
    'LDP Logistics',
    '["CUS-TRANSMARINE LOGISTICS INC.", "SR-ZACK HOPE", "CR-EDD COLLINS", "OF-LOGISTICSSALES-MARK"]',
    'COSCO',
    'Yantian',
    'Long Beach',
    'Elwood',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '36b2265a-1fc5-4c01-b703-c819749836ab',
    'fd28334e-f2eb-4d89-81ee-fcfe909e73ab',
    'COSU6424326170',
    'CONT2_COSU642432',
    'LDP Logistics',
    '["CUS-TRANSMARINE LOGISTICS INC.", "SR-ZACK HOPE", "CR-EDD COLLINS", "OF-LOGISTICSSALES-MARK"]',
    'COSCO',
    'Yantian',
    'Long Beach',
    'Elwood',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'd647fdbe-b41e-425c-b78e-3c7506afb371',
    '7b44466b-0d7c-4af4-8825-af1ae49aebd7',
    'YMJAE240170208',
    'CONT1_YMJAE24017',
    'LDP Logistics',
    '["CUS-M&A IMPORTS", "SR-DEAN WEST", "SR-MASON REED", "CR-MASON REED", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Yangming Marine Transport',
    'Qingdao',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'a072320d-cd1c-4a17-a36d-1f4d3b96f482',
    '0cb54706-b6d9-4895-83da-db9bed51bf93',
    'EGLV146500587596',
    'CONT1_EGLV146500',
    'LDP Logistics',
    '["CUS-TRANSMARINE LOGISTICS INC.", "SR-ZACK HOPE", "CR-EDD COLLINS", "OF-LOGISTICSSALES-MARK"]',
    'Evergreen',
    'Xiamen',
    'Savannah',
    'Savannah',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '0518376a-2e20-43df-9190-368de183bb4f',
    '0cb54706-b6d9-4895-83da-db9bed51bf93',
    'EGLV146500587596',
    'CONT2_EGLV146500',
    'LDP Logistics',
    '["CUS-TRANSMARINE LOGISTICS INC.", "SR-ZACK HOPE", "CR-EDD COLLINS", "OF-LOGISTICSSALES-MARK"]',
    'Evergreen',
    'Xiamen',
    'Savannah',
    'Savannah',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '41b5478d-ca90-4599-ab3f-46a603af72b6',
    '0cb54706-b6d9-4895-83da-db9bed51bf93',
    'EGLV146500587596',
    'CONT3_EGLV146500',
    'LDP Logistics',
    '["CUS-TRANSMARINE LOGISTICS INC.", "SR-ZACK HOPE", "CR-EDD COLLINS", "OF-LOGISTICSSALES-MARK"]',
    'Evergreen',
    'Xiamen',
    'Savannah',
    'Savannah',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'eda253a1-5cf1-46e8-acc6-95c3b0b47852',
    '5999f2a3-9b89-4e72-8a8c-68bfeef60aad',
    'MAEU256615072',
    'CONT1_MAEU256615',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-MASON REED", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Vung Tau',
    'Savannah',
    'Savannah',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '7986c4fd-f280-4463-b498-adb23364136a',
    '5999f2a3-9b89-4e72-8a8c-68bfeef60aad',
    'MAEU256615072',
    'CONT2_MAEU256615',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-MASON REED", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Vung Tau',
    'Savannah',
    'Savannah',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'c57dac6f-ff58-4158-b813-d48fffcffd46',
    'd838eeb6-9ff9-4693-844c-d643eb3c16ba',
    'MAEU256626951',
    'CONT1_MAEU256626',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-KYLE STONES", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Port Qasim',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '5ceab41b-b3e8-439e-8056-c7111190bef9',
    'ba07950c-7cae-47c6-a319-24c652242c93',
    'COSU6423276840',
    'CONT1_COSU642327',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-KYLE STONES", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'COSCO',
    'Karachi',
    'Long Beach',
    'Long Beach',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '2170100b-3f32-43db-9d31-3044262a2aa7',
    '5defe019-321c-46a8-8e03-9aa70894ef1d',
    'MAEU256458419',
    'CONT1_MAEU256458',
    'LDP Logistics',
    '["CUS-GRAVITAS INTERNATIONAL LOGISTICS", "SR-LUKE BAKER", "SR-FINN ARCHER", "SR-KYLE STONES", "SR-MASON REED", "SR-LIAM BROOKS", "SR-DEAN WEST", "CR-LUKE BAKER", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '1c46df98-a0ba-406a-8c59-1b43bafe783d',
    '990b3c56-0917-4d64-aa74-0e87b83e89a4',
    'COSU6423277090',
    'CONT1_COSU642327',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-LUKE BAKER", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'COSCO',
    'Karachi',
    'Long Beach',
    'Long Beach',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'd04e9144-d7cc-46ff-bca0-0e7de70c5a7d',
    'b5053def-843b-4bc1-b9c4-e3d451e981dd',
    'MAEU257645826',
    'CONT1_MAEU257645',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Yantian',
    'Los Angeles',
    'Chicago',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '42c6f277-ad98-4090-9750-5defa43d47d6',
    'ae7a33f5-2afc-425f-acb2-4047b8ab47c1',
    'MAEU256665312',
    'CONT1_MAEU256665',
    'LDP Logistics',
    '["CUS-WINDS LOGISTICS", "SR-MASON REED", "SR-DEAN WEST", "CR-MASON REED", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Port Qasim',
    'Charleston',
    'Memphis',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'a070dbbf-8dc9-4032-bacb-5ae187f9ac05',
    'f974b6df-8e0c-441f-846f-0418717771e0',
    'MAEU256627273',
    'CONT1_MAEU256627',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-LUKE BAKER", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Port Qasim',
    'Los Angeles',
    'Los Angeles',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '0e93f539-34f9-4143-aec8-3e8f2edf42e5',
    'cba119a2-342b-4a39-9a0b-1b760c326a3c',
    'ZIMUSHH31866122',
    'CONT1_ZIMUSHH318',
    'LDP Logistics',
    '["CUS-BENISON TRANSPORT INC", "SR-DEAN WEST", "SR-MASON REED", "CR-DEAN WEST", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Zim American Integrated Shipping Services',
    'Yantian',
    'Charleston',
    'Charleston',
    '2025-09-26T13:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'e4b658dc-92c2-4ce2-affa-4bb644ddb5b1',
    'cefea337-78a1-4ac1-8485-c0e75da2a253',
    'COSU6424564090',
    'CONT1_COSU642456',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-LUKE BAKER", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'COSCO',
    'Karachi',
    'Long Beach',
    'Long Beach',
    '2025-09-10T23:30:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '558636cf-a939-407f-aa02-db36ad9a4341',
    '3690a6f8-05c2-42c2-aa8b-fba7ad07712d',
    'MAEU256939157',
    'CONT1_MAEU256939',
    'LDP Logistics',
    '["CUS-SIGMATEX LANIER", "SR-SAM FISHER", "SR-FINN ARCHER", "SR-LIAM BROOKS", "CR-LIAM BROOKS", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Pipavav (Victor) Port',
    'Savannah',
    'Savannah',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '046511a9-2f89-40d6-8366-396a487388ca',
    'f3d3a764-83e9-41c2-b203-ee1d001566da',
    'MAEU255741119',
    'CONT1_MAEU255741',
    'LDP Logistics',
    '["CUS-GOLD TEXTILES GROUP INC", "SR-LUKE BAKER", "SR-KYLE STONES", "SR-SAM FISHER", "CR-KYLE STONES", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '9c17b289-22bb-4524-8b77-cb833d4efb3c',
    '27ea61b8-b4e4-4766-b5ed-e575c7fddbc3',
    'MAEU256943089',
    'CONT1_MAEU256943',
    'LDP Logistics',
    '["CUS-SIGMATEX LANIER", "SR-SAM FISHER", "SR-FINN ARCHER", "SR-LIAM BROOKS", "CR-LIAM BROOKS", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Pipavav (Victor) Port',
    'Savannah',
    'Savannah',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '5fe462cd-fa60-4622-a1c4-1636a1fc6e1b',
    'dccc19c5-4867-4fa3-8aad-ace12984c8f7',
    'MAEU257106644',
    'CONT1_MAEU257106',
    'LDP Logistics',
    '["CUS-GOLD TEXTILES GROUP INC", "SR-LUKE BAKER", "SR-KYLE STONES", "SR-SAM FISHER", "CR-LUKE BAKER", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Port Qasim',
    'New York / New Jersey',
    'New York / New Jersey',
    NULL,
    'completed',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'ba10141f-6ccd-4378-9a2b-46f062de9b49',
    '116d8945-fc4f-44ea-abd8-0f4c5710ceec',
    'MAEU257651998',
    'CONT1_MAEU257651',
    'LDP Logistics',
    '["CUS-CROWN TEXTILE", "SR-KYLE STONES", "SR-LUKE BAKER", "SR-SAM FISHER", "CR-LUKE BAKER", "OF-LOGISTICSSALES-DOMESTICOPERATIONS"]',
    'Maersk',
    'Port Qasim',
    'Charleston',
    'Charleston',
    '2025-09-12T12:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '2923aea3-3564-4f38-8f43-5993cf762b16',
    'ea362ef2-6a24-4249-9de3-e2d3e25b51b7',
    'OOLU2764998870',
    'CONT1_OOLU276499',
    'LDP Logistics',
    '["SH-PROLINE (PVT) LTD", "CO-CITADEL BRANDS LLC", "OF-GRVT"]',
    'Orient Overseas Container Line',
    'Karachi',
    'Charleston',
    'Charleston',
    '2025-11-10T11:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    'abcdb6db-07dc-4e9f-89cb-4d5cfee28e85',
    '4aa29169-3581-40ec-a26a-35f59d0e2ef0',
    'OOLU2764785100',
    'CONT1_OOLU276478',
    'LDP Logistics',
    '["SH-PROLINE (PVT) LTD", "CO-CITADEL BRANDS LLC", "OF-GRVT"]',
    'Orient Overseas Container Line',
    'Karachi',
    'Charleston',
    'Charleston',
    '2025-10-19T11:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '16d2235a-187a-4e19-ab94-9605c0da22b2',
    'e446993a-d87f-4b2a-abf1-c2064879042f',
    'ONEYKHIF20665700',
    'CONT1_ONEYKHIF20',
    'LDP Logistics',
    '["SH-SONIC TEXTILE INDUSTRIES (PVT) LTD.", "CO-ZUNI SPORTSWEAR", "OF-GRVT"]',
    'Ocean Network Express',
    'Karachi',
    'Los Angeles',
    'Los Angeles',
    '2025-10-06T15:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '531b4209-c603-41db-9b9d-af4de97d72e3',
    '28c3423f-a93f-4611-9194-b765ab96ebe8',
    'ONEYKHIF20667900',
    'CONT1_ONEYKHIF20',
    'LDP Logistics',
    '["SH-SONIC TEXTILE INDUSTRIES (PVT) LTD.", "CO-ZUNI SPORTSWEAR", "OF-GRVT"]',
    'Ocean Network Express',
    'Karachi',
    'Los Angeles',
    'Los Angeles',
    '2025-10-06T15:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '23ade7a9-649b-4efb-8327-2234596e8cc0',
    'e2c35f99-2075-4985-b53e-61fed5ac5791',
    'ONEYKHIF20664601',
    'CONT1_ONEYKHIF20',
    'LDP Logistics',
    '["SH-SONIC TEXTILE INDUSTRIES (PVT) LTD.", "CO-ZUNI SPORTSWEAR", "OF-GRVT"]',
    'Ocean Network Express',
    'Karachi',
    'Los Angeles',
    'Los Angeles',
    '2025-10-06T15:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '0c5d354b-7fb7-4d48-a038-f296b919280b',
    '148d55a0-463f-4a05-8749-798fa107c446',
    'ONEYKHIF20666800',
    'CONT1_ONEYKHIF20',
    'LDP Logistics',
    '["SH-SONIC TEXTILE INDUSTRIES (PVT) LTD.", "CO-ZUNI SPORTSWEAR", "OF-GRVT"]',
    'Ocean Network Express',
    'Karachi',
    'Los Angeles',
    'Los Angeles',
    '2025-10-06T15:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
INSERT INTO containers (
    id, shipment_id, bol_number, container_number, customer_name, tags,
    shipping_line_name, pol_port_name, pod_port_name, destination_name,
    pod_eta_at, status, equipment_type, available_for_pickup,
    created_at, updated_at
) VALUES (
    '3949f63f-cc16-4296-baa3-747868533214',
    '2e11770d-bb6b-4229-a37f-2f2b6834c716',
    'ONEYKHIF21290900',
    'CONT1_ONEYKHIF21',
    'LDP Logistics',
    '["SH-SONIC TEXTILE INDUSTRIES (PVT) LTD.", "CO-ZUNI SPORTSWEAR", "OF-GRVT"]',
    'Ocean Network Express',
    'Karachi',
    'Los Angeles',
    'Los Angeles',
    '2025-10-09T14:00:00Z',
    'active',
    '40HC',
    false,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;

-- Generated 100 INSERT statements
-- Run this SQL script to import the data
