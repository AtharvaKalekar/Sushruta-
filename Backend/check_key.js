import dotenv from 'dotenv';
dotenv.config();

const key = process.env.GOOGLE_GENAI_API_KEY;
if (key) {
    console.log(`Key loaded: ${key.substring(0, 4)}...${key.substring(key.length - 4)}`);
} else {
    console.log("Key NOT loaded");
}
