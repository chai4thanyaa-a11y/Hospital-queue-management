const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function test() {
    try {
        console.log('1. Logging in as Admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            username: 'adminqueue',
            password: 'queue'
        });
        const token = loginRes.data.token;
        console.log('   Logged in. Token:', token.substring(0, 10) + '...');

        console.log('\n2. Adding a Patient...');
        const pRes = await axios.post(`${API_URL}/queue/add`, {
            name: 'Test Patient',
            age: 30,
            department: 'Cardiology',
            urgency: 'Stable'
        });
        const patient = pRes.data;
        console.log('   Patient Added:', patient.name, patient._id);

        console.log('\n3. Completing the Patient...');
        const updateRes = await axios.patch(`${API_URL}/queue/update/${patient._id}`,
            { status: 'completed' },
            { headers: { 'x-auth-token': token } }
        );
        console.log('   Patient Completed. CompletedAt:', updateRes.data.completedAt);

        console.log('\n4. Fetching History...');
        const histRes = await axios.get(`${API_URL}/queue/history`, {
            headers: { 'x-auth-token': token }
        });

        const output = histRes.data.map(p => ({
            name: p.name,
            status: p.status,
            completedAt: p.completedAt,
            joinedAt: p.joinedAt
        }));
        console.log('   History Data:', JSON.stringify(output, null, 2));

    } catch (err) {
        console.error('Error:', err.response ? err.response.data : err.message);
    }
}

test();
