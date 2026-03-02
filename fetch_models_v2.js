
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
                const list = parsedData.models.map(m => m.name).join('\n');
                fs.writeFileSync('models_list.txt', list, 'utf-8');
                console.log("Done");
            } else {
                console.log("Error Response:", JSON.stringify(parsedData));
            }
        } catch (e) {
            console.error(e.message);
        }
    });
});
