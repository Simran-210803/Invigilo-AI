import 'dotenv/config';
import mongoose from 'mongoose';
export const ports=Number(process.env.PORT||5000);
export const allowedOrigins=(process.env.CLIENT_ORIGIN||'http://localhost:5173').split(',').map(x=>x.trim().replace(/\/$/,'')).filter(Boolean);
export function verifyConfig(){
 if(!process.env.MONGO_URI)throw Error('Set MONGO_URI in backend/.env');
 if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32||process.env.JWT_SECRET.startsWith('replace-'))throw Error('Set JWT_SECRET to a random secret of at least 32 characters.');
}
export async function connect(){await mongoose.connect(process.env.MONGO_URI,{serverSelectionTimeoutMS:10000});}
