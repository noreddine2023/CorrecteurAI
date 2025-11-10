const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { GoogleGenerativeAI } = require("@google/generative-ai");

admin.initializeApp();

const genAI = new GoogleGenerativeAI(functions.config().gemini.key);

exports.analyzeText = functions.https.onCall(async (data, context) => {
  const text = data.text;
  if (!text) {
    throw new functions.https.HttpsError("invalid-argument", "The function must be called with one argument 'text' containing the text to analyze.");
  }
  if (text.length > 50000) {
    throw new functions.https.HttpsError("invalid-argument", "The text must be less than 50000 characters.");
  }

  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const prompt = `Analyze the following French text for grammatical errors, spelling mistakes, conjugation issues, punctuation problems, and clarity. For each error, provide the original phrase, the corrected phrase, the category of the error (Orthographe, Grammaire, Conjugaison, Ponctuation, Clarté), a severity level (Minor, Medium, Major), and a brief explanation of the grammar rule. Return the result as a JSON object with the following structure: { "qualityScore": <number>, "errors": [ { "original": "<string>", "corrected": "<string>", "category": "<string>", "severity": "<string>", "explanation": "<string>" } ] }. Text to analyze: "${text}"`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const jsonResponse = response.text();

  return JSON.parse(jsonResponse);
});
