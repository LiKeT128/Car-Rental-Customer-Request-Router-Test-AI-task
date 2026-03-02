
const { GoogleGenAI } = require("@google/genai");
const fs = require('fs');

const envPath = 'c:/My Projects/tesk task AI/.env';
const envContent = fs.readFileSync(envPath, 'utf-8');
const apiKey = envContent.match(/GEMINI_API_KEY=(.*)/)[1].trim();

async function run() {
    const client = new GoogleGenAI({ apiKey });
    try {
        console.log("Using gemini-3-flash-preview...");
        const result = await client.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: ["Hello! Respond with 'Ready'"]
        });
        console.log("Success:", result.text);
    } catch (err) {
        console.error("Error with gemini-3-flash-preview:", JSON.stringify(err, null, 2));

        // Try gemini-2.0-flash
        try {
            console.log("Using gemini-2.0-flash...");
            const result2 = await client.models.generateContent({
                model: "gemini-2.0-flash",
                contents: ["Hello! Respond with 'Ready'"]
            });
            console.log("Success with 2.0:", result2.text);
        } catch (err2) {
            console.error("Error with gemini-2.0-flash:", JSON.stringify(err2, null, 2));
        }
    }
}

run();
