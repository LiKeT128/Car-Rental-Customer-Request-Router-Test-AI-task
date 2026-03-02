
const http = require('http');

const data = JSON.stringify({
    message: "I had a minor accident. The front bumper is cracked and the left headlight is broken.",
    customerId: "TEST-123",
    bookingId: "B-TEST-789"
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/process',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    console.log('Status Code:', res.statusCode);
    let body = '';
    res.on('data', (d) => { body += d; });
    res.on('end', () => {
        try {
            console.log('Response Body:', JSON.stringify(JSON.parse(body), null, 2));
        } catch {
            console.log('Raw Body:', body);
        }
    });
});

req.on('error', (e) => {
    console.error(`problem with request: ${e.message}`);
});

req.write(data);
req.end();
