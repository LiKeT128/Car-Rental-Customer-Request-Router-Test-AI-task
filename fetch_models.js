
const https = require('https');
const fs = require('fs');

const envPath = 'c:/My Projects/tesk task AI/.env';
const envContent = fs.readFileSync(envPath, 'utf-8');
const apiKey = envContent.match(/GEMINI_API_KEY=(.*)/)[1].trim();

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

https.get(url, (res) => {
    let rawData = '';
    res.on('data', (chunk) => { rawData += chunk; });
    res.on('end', () => {
        try {
            const parsedData = JSON.parse(rawData);
            if (parsedData.models) {
                console.log("Visible Models:");
                parsedData.models.forEach(m => console.log(`- ${m.name}`));
            } else {
                console.log("Response:", JSON.stringify(parsedData, null, 2));
            }
        } catch (e) {
            console.error(e.message);
            console.log("Raw Response:", rawData);
        }
    });
}).on('error', (e) => {
    console.error(`Error: ${e.message}`);
});
