
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: 'c:/My Projects/tesk task AI/.env' });

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("GEMINI_API_KEY is missing");
        return;
    }
    const genAI = new GoogleGenerativeAI(apiKey);
    try {
        // There isn't a direct listModels in the client SDK usually, 
        // but we can try to initialize the model and see if it fails immediately or on use.
        const model = genAI.getGenerativeModel({ model: "gemini-3.1-pro-preview" });
        const result = await model.generateContent("test");
        console.log("Success with gemini-3.1-pro-preview");
        console.log(result.response.text());
    } catch (err) {
        console.error("Error with gemini-3.1-pro-preview:", err.message);

        // Try a fallback to see if the key works at all
        try {
            const fallback = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            await fallback.generateContent("test");
            console.log("Success with gemini-1.5-flash fallback");
        } catch (fallbackErr) {
            console.error("Error with fallback gemini-1.5-flash:", fallbackErr.message);
        }
    }
}

listModels();
