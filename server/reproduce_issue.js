const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testQueue() {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_BASE}/auth/login`, {
            username: 'adminqueue',
            password: 'queue'
        });
        const token = loginRes.data.token;
        console.log('Logged in. Token:', token ? 'Yes' : 'No');

        // 2. Get Queue
        console.log('Fetching Queue...');
        const queueRes = await axios.get(`${API_BASE}/queue`, {
            headers: { 'x-auth-token': token }
        });
        console.log('Queue Length:', queueRes.data.length);
        console.log('Queue Data:', queueRes.data);

        // 3. Add Patient
        console.log('Adding Patient...');
        const addRes = await axios.post(`${API_BASE}/queue/add`, {
            name: 'Test Patient',
            age: 30,
            department: 'general',
            urgency: 'Stable'
        });
        console.log('Patient Added:', addRes.data.token);

        // 4. Get Queue again
        console.log('Fetching Queue again...');
        const queueRes2 = await axios.get(`${API_BASE}/queue`, {
            headers: { 'x-auth-token': token }
        });
        console.log('Queue Length:', queueRes2.data.length);
        console.log('Queue Data:', queueRes2.data);

    } catch (err) {
        console.error('Error:', err.response ? err.response.data : err.message);
    }
}

testQueue();
