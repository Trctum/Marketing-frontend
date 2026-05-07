import { Kafka } from 'kafkajs';
import { createClient } from '@supabase/supabase-js';

// สร้างการเชื่อมต่อ Supabase โดยตรงในไฟล์นี้
const supabaseUrl = 'https://qvqyzcaiktkiiofxccje.supabase.co';
const supabaseKey = 'sb_publishable_Jo-1O5ocgGmhoXymap0oDQ_iH-WA8qH';
const supabase = createClient(supabaseUrl, supabaseKey);

const kafka = new Kafka({
    clientId: 'marketing-frontend',
    brokers: ['pkc-619z3.us-east1.gcp.confluent.cloud:9092'],
    ssl: true,
    sasl: {
        mechanism: 'plain',
        username: 'C7RBOB6XOQJ2DUYJ',
        password: 'cfltIkiCNOXNPxiCkq9aQEA5ODwLHepus2cv+f5CuDJigXr4rKyl3mGrf8YHjxjw'
    }
});

const consumer = kafka.consumer({ groupId: 'marketing-node-group' });

const topicsToSubscribe = [
    'ceo.property.survey.completed',
    'postsale.case.closed'
];

// ฟิลด์สำหรับแต่ละ Table เพื่อให้แมปข้อมูลได้ตรงและป้องกัน Error จากคอลัมน์เกิน
const TABLE_COLUMNS = {
    ceo_property_survey: [
        'unit_id', 'property_id', 'property_code', 'unit_code',
        'property_developer', 'property_name', 'property_type', 'registration',
        'location', 'city', 'property_address', 'unit_address',
        'unit_area', 'bedroom_type', 'bathrooms', 'view', 'furniture', 'facility',
        'picture_urls', 'currency', 'cost', 'min_sale_price', 'price', 'commission',
        'status', 'sale_team_lead', 'publish_date'
    ],
    close_deals: [
        'id', 'booking_id', 'customer_id', 'contract_id', 'project_name',
        'status_survey', 'payment_first_status', 'payment_second_status', 'status_delivery', 'status'
    ],
    bookings: [
        'booking_id', 'reservation_id', 'contract_id', 'property_id', 'customer_id',
        'status_kyc', 'status', 'event_timestamp'
    ],
    reservations: [
        'reservation_id', 'property_id', 'customer_id', 'unit_id', 'quotation_id',
        'status', 'booking_cost', 'payment_amount', 'event_timestamp'
    ],
    defect_cases: [
        'defect_id', 'defect_number', 'unit_id', 'status', 'resolution_notes',
        'closed_by', 'closed_at'
    ]
};

// ฟังก์ชันแปลง CamelCase เป็น snake_case
const toSnakeCase = (str) => {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`).replace(/^_/, '');
};

// ฟังก์ชันแมป Payload เข้า Table
const mapPayloadToColumns = (payload, tableName) => {
    const columns = TABLE_COLUMNS[tableName];
    const mappedData = {};

    // แปลง Key ทั้งหมดเป็น snake_case
    for (const key in payload) {
        let snakeKey = toSnakeCase(key);

        // จัดการกรณีชนกับ Keyword
        if (key === 'timestamp' && columns?.includes('event_timestamp')) {
            snakeKey = 'event_timestamp';
        }

        // แมป id ธรรมดาไปเป็น id เฉพาะของ table
        if (key === 'id') {
            if (tableName === 'reservations') snakeKey = 'reservation_id';
            if (tableName === 'bookings') snakeKey = 'booking_id';
            if (tableName === 'defect_cases') snakeKey = 'defect_id';
        }

        // แมปฟิลด์พิเศษของ defect_cases
        if (key === 'closing_notes') {
            snakeKey = 'resolution_notes';
        }

        mappedData[snakeKey] = payload[key];
    }

    // ถ้าเป็น defect_cases และไม่มี status มาให้ ให้บังคับใส่สถานะเป็นปิด
    if (tableName === 'defect_cases' && !mappedData['status']) {
        mappedData['status'] = 'CLOSED';
    }

    // ถ้ามีคอลัมน์กำหนดไว้ ให้คัดเฉพาะคอลัมน์ที่มีในตาราง
    if (columns) {
        const filteredData = {};
        for (const key of Object.keys(mappedData)) {
            if (columns.includes(key)) {
                filteredData[key] = mappedData[key];
            }
        }
        return filteredData;
    }

    return mappedData;
};

// ฟังก์ชัน Upsert แบบกลางที่ใช้ได้ทั้ง Kafka และ API
const upsertToTable = async (tableName, mappedData) => {
    // หา Primary Key สำหรับใช้ในการค้นหาและอัปเดต
    let pkColumn = 'id';
    if (tableName === 'ceo_property_survey') pkColumn = 'property_id';
    if (tableName === 'close_deals') pkColumn = 'id';
    if (tableName === 'bookings') pkColumn = 'booking_id';
    if (tableName === 'reservations') pkColumn = 'reservation_id';
    if (tableName === 'defect_cases') pkColumn = 'defect_id';

    const pkValue = mappedData[pkColumn];

    if (!pkValue) {
        console.error(`❌ Missing identifier (${pkColumn}) for table ${tableName}. Payload:`, mappedData);
        return;
    }

    // ตรวจสอบว่ามีข้อมูลเดิมในฐานข้อมูลหรือไม่
    const { data: existingData, error: checkError } = await supabase
        .from(tableName)
        .select('*')
        .eq(pkColumn, pkValue)
        .maybeSingle();

    if (checkError) {
        console.error(`❌ Error checking existing data in ${tableName}:`, checkError.message);
        return;
    }

    if (existingData) {
        // มีข้อมูลอยู่แล้ว -> ตรวจสอบว่ามีการเปลี่ยนแปลงหรือไม่
        let hasChanges = false;
        for (const key in mappedData) {
            if (mappedData[key] !== undefined && mappedData[key] !== null) {
                if (String(mappedData[key]) !== String(existingData[key] || '')) {
                    hasChanges = true;
                    // console.log(`[Diff] ${key} changed from "${existingData[key]}" to "${mappedData[key]}"`);
                    break;
                }
            }
        }

        if (hasChanges) {
            console.log(`🔄 Changes detected for ${pkColumn}=${pkValue}. Updating...`);
            const { error: updateError } = await supabase
                .from(tableName)
                .update(mappedData)
                .eq(pkColumn, pkValue);

            if (updateError) {
                console.error(`❌ Error updating ${tableName}:`, updateError.message);
            } else {
                console.log(`✅ Successfully updated ${tableName}!`);
            }
        }
    } else {
        // ไม่มีข้อมูลเดิม -> Insert ข้อมูลใหม่
        console.log(`🆕 New record found for ${pkColumn}=${pkValue}. Inserting...`);
        const { error: insertError } = await supabase
            .from(tableName)
            .insert(mappedData);

        if (insertError) {
            console.error(`❌ Error inserting into ${tableName}:`, insertError.message);
        } else {
            console.log(`✅ Successfully inserted into ${tableName}!`);
        }
    }
};

// ฟังก์ชันสำหรับดึงข้อมูลจาก API และบันทึกลง Supabase (ตาราง ceo_property_survey แบบใหม่)
const fetchAndSaveProperty = async (propertyId) => {
    try {
        // เช็คก่อนว่ามีอยู่ในฐานข้อมูลหรือยัง
        const { data: existing, error: checkError } = await supabase
            .from('ceo_property_survey')
            .select('*')
            .eq('property_id', propertyId)
            .maybeSingle();

        if (checkError) {
            console.error(`❌ Error checking existing property ${propertyId}:`, checkError.message);
            return;
        }

        console.log(`\n--- Fetching Property [${propertyId}] from API ---`);
        const response = await fetch(`https://inventory-catalog-service.onrender.com/api/v1/properties/${propertyId}`);
        if (!response.ok) {
            throw new Error(`API fetch failed with status ${response.status}`);
        }
        const apiData = await response.json();

        console.log(`\n--- Received Data for [${propertyId}] ---`);
        console.log(JSON.stringify(apiData, null, 2));

        // แมปข้อมูลจาก API ไปยัง Schema ใหม่ของตาราง ceo_property_survey
        const mappedData = {
            property_id: apiData.propertyId,
            property_developer: apiData.propertyDeveloper || apiData.developer,
            property_name: apiData.propertyName,
            property_type: apiData.propertyType,
            property_address: apiData.fullAddress,
            unit_area: apiData.totalSquareFootage,
            currency: apiData.currency || 'THB',
            cost: apiData.purchasePrice,
            price: apiData.targetSellingPrice || apiData.agreedPrice,
            status: apiData.status
        };

        // สำหรับ API fallback ใช้ Upsert แบบง่ายๆ เลย
        if (existing) {
            let hasChanges = false;
            for (const key in mappedData) {
                if (mappedData[key] !== undefined && mappedData[key] !== null) {
                    if (String(mappedData[key]) !== String(existing[key] || '')) {
                        hasChanges = true;
                        break;
                    }
                }
            }

            if (hasChanges) {
                const { error } = await supabase.from('ceo_property_survey').update(mappedData).eq('property_id', propertyId);
                if (error) console.error(`❌ Error updating property ${propertyId} from API:`, error.message);
                else console.log(`✅ Success updating property ${propertyId} from API`);
            } else {
                console.log(`⏩ No changes for property ${propertyId} from API. Skipping.`);
            }
        } else {
            const { error } = await supabase.from('ceo_property_survey').insert(mappedData);
            if (error) {
                console.error(`❌ Error saving property ${propertyId} to Supabase:`, error.message);
            } else {
                console.log(`✅ Success saving new property ${propertyId} to Supabase from API!`);
            }
        }
    } catch (err) {
        console.error(`❌ Failed to fetch/save property ${propertyId}:`, err.message);
    }
};

// ฟังก์ชันสำหรับเช็คและโหลด Properties ใหม่ทั้งหมดเมื่อเริ่มต้นรัน
const syncNewProperties = async () => {
    try {
        console.log('\n--- Checking for new properties from API ---');
        const response = await fetch('https://inventory-catalog-service.onrender.com/api/v1/properties');
        if (!response.ok) throw new Error(`API fetch failed with status ${response.status}`);
        const listData = await response.json();

        const apiPropertyIds = listData.properties.map(p => p.propertyId);
        console.log(`🔍 Found ${apiPropertyIds.length} properties in API.`);

        const { data: existingRecords, error } = await supabase.from('ceo_property_survey').select('property_id');
        if (error) throw new Error(`Supabase select error: ${error.message}`);

        const existingIds = existingRecords ? existingRecords.map(r => r.property_id) : [];
        console.log(`📦 Found ${existingIds.length} properties already in Supabase.`);

        const newPropertyIds = apiPropertyIds.filter(id => !existingIds.includes(id));

        if (newPropertyIds.length === 0) {
            console.log('✅ No new properties to sync. Everything is up to date!');
            return;
        }

        console.log(`📥 Syncing ${newPropertyIds.length} new properties...`);
        for (const id of newPropertyIds) {
            await fetchAndSaveProperty(id);
        }
        console.log('✅ Finished syncing new properties!');
    } catch (err) {
        console.error('❌ Error during property sync:', err.message);
    }
};

// ฟังก์ชันสำหรับเช็คและโหลด Sale Data (Reservation, Booking, Close Deals)
const syncSaleDataEndpoint = async (url, tableName) => {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`API fetch failed with status ${response.status}`);
        const result = await response.json();

        if (result && result.data && Array.isArray(result.data)) {
            const listData = result.data;
            console.log(`🔍 Found ${listData.length} records in API for ${tableName}`);
            for (const item of listData) {
                const mappedData = mapPayloadToColumns(item, tableName);
                await upsertToTable(tableName, mappedData);
            }
        }
    } catch (err) {
        console.error(`❌ Error syncing ${tableName} from API:`, err.message);
    }
};

const syncAllSaleData = async () => {
    console.log('\n--- Checking for new data from APIs ---');
    await syncSaleDataEndpoint('https://sale-booking-service.onrender.com/reservations', 'reservations');
    await syncSaleDataEndpoint('https://sale-booking-service.onrender.com/bookings', 'bookings');
    await syncSaleDataEndpoint('https://sale-booking-service.onrender.com/close-deals', 'close_deals');
    await syncSaleDataEndpoint('https://postsales-system.onrender.com/api/defects/closed-cases', 'defect_cases');
    console.log('✅ Finished syncing data!');
};

const run = async () => {
    // ซิงค์ข้อมูลใหม่ทั้งหมดจาก API ครั้งแรกเมื่อเริ่มรัน
    await syncNewProperties();
    await syncAllSaleData();

    // ตั้งเวลาให้คอยเช็คข้อมูลใหม่จาก API ทุกๆ 10 วินาที (จำลองการทำงานแบบ Real-time)
    setInterval(() => {
        syncNewProperties();
        syncAllSaleData();
    }, 10000);

    await consumer.connect();
    console.log("Connected to Kafka...");

    // Subscribe to all topics
    for (const topic of topicsToSubscribe) {
        await consumer.subscribe({ topic, fromBeginning: true });
        console.log(`Subscribed to topic: ${topic}`);
    }

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            const dataString = message.value.toString();
            console.log('\n=====================================================');
            console.log(`Received Event from Topic: ${topic}`);
            console.log('Payload:', dataString);
            console.log('=====================================================');

            try {
                const data = JSON.parse(dataString);

                console.log('\n--- Saving to Supabase Database ---');

                let tableName;

                // กำหนดชื่อ Table ตาม Topic
                if (topic === 'ceo.property.survey.completed') {
                    tableName = 'ceo_property_survey';
                } else if (topic === 'sale.reservationcreated.complete' || topic === 'sale.reservationcreated.completed') {
                    tableName = 'reservations';
                } else if (topic === 'sale.booked.complete' || topic === 'sale.booked.completed') {
                    tableName = 'bookings';
                } else if (topic === 'sale.closedeal.complete' || topic === 'sale.closedeal.completed') {
                    tableName = 'close_deals';
                } else if (topic === 'postsale.case.closed') {
                    tableName = 'defect_cases';
                } else {
                    tableName = topic.replace(/\./g, '_');
                }

                console.log(`Mapping data for table: ${tableName}`);
                const mappedData = mapPayloadToColumns(data, tableName);

                // เรียกใช้ฟังก์ชัน Upsert กลาง
                await upsertToTable(tableName, mappedData);

                // หากเป็น ceo.property.survey.completed ให้เรียก API เพื่ออัปเดตข้อมูลด้วยหากจำเป็น
                if (topic === 'ceo.property.survey.completed') {
                    const propId = data.propertyid || data.property_id;
                    if (propId) {
                        console.log('Triggering API fetch for property ID:', propId);
                        await fetchAndSaveProperty(propId);
                    }
                }

                console.log('\n=====================================================');

            } catch (err) {
                console.error('❌ Parse Error:', err);
                console.log('\n=====================================================');
            }
        },
    });
};

run().catch(console.error);