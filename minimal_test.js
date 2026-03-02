
const { GoogleNetAI } = require("@google/genai"); // Wait, is it GoogleGenAI or GoogleNetAI?
// Actually, earlier search said @google/genai has GoogleGenAI.
const { GoogleGenAI } = require("@google/genai");
const fs = require('fs');

const envPath = 'c:/My Projects/tesk task AI/.env';
const envContent = fs.readFileSync(envPath, 'utf-8');
const apiKey = envContent.match(/GEMINI_API_KEY=(.*)/)[1].trim();

async function run() {
    const client = new GoogleGenAI({ apiKey });
    try {
        const result = await client.models.generateContent({
            model: "gemini-2.5-pro",
            contents: ["Hi there! Respond with 'Ready'"]
        });
        console.log("Success:", result.text);
    } catch (err) {
        console.error("Error:", JSON.stringify(err, null, 2));
    }
}
run();
