
const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

const envPath = 'c:/My Projects/tesk task AI/.env';
const envContent = fs.readFileSync(envPath, 'utf-8');
const apiKey = envContent.match(/GEMINI_API_KEY=(.*)/)[1].trim();

async function checkKey() {
    const genAI = new GoogleGenerativeAI(apiKey);
    const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.0-flash", "gemini-3.0-flash-preview"];

    for (const name of models) {
        console.log(`Trying ${name}...`);
        try {
            const model = genAI.getGenerativeModel({ model: name });
            const result = await model.generateContent("test");
            console.log(`✅ ${name} Works! Result: ${result.response.text()}`);
            return;
        } catch (e) {
            console.log(`❌ ${name} Failed: ${e.message}`);
        }
    }
}

checkKey();
