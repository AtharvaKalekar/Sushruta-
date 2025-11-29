import { exec } from 'child_process';
import dotenv from 'dotenv';

dotenv.config();

const key = process.env.GOOGLE_API_KEY;
const cmd = `curl "https://generativelanguage.googleapis.com/v1beta/models?key=${key}"`;

exec(cmd, (error, stdout, stderr) => {
    if (error) {
        console.error(`exec error: ${error}`);
        return;
    }
    console.log(stdout);
});
