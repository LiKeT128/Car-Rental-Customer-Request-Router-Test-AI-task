
const { GoogleGenAI } = require("@google/genai");
require('dotenv').config({ path: 'c:/My Projects/tesk task AI/.env' });

async function testModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("GEMINI_API_KEY is missing");
        return;
    }
    const client = new GoogleGenAI({ apiKey });

    const models = ["gemini-3.1-pro-preview", "gemini-3-flash-preview", "gemini-2.0-flash"];

    for (const model of models) {
        console.log(`Testing model: ${model}...`);
        try {
            const resp = await client.models.generateContent({
                model: model,
                contents: ["Say 'hello'"]
            });
            console.log(`Success with ${model}: ${resp.text}`);
            return; // Stop at first success
        } catch (err) {
            console.error(`Error with ${model}: ${err.message}`);
        }
    }
}

testModels();
