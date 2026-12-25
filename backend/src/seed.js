import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import {verifyConfig,connect} from './config.js';
import {User,Exam} from './models.js';
try{
 verifyConfig();
 const email=process.env.ADMIN_EMAIL?.trim().toLowerCase(),password=process.env.ADMIN_PASSWORD;
 if(!email||!password||password.startsWith('replace-')||password.length<10||Buffer.byteLength(password)>72)throw Error('Set ADMIN_EMAIL and a private ADMIN_PASSWORD (10–72 bytes).');
 await connect();
 const existing=await User.findOne({email});
 if(existing&&existing.role!=='admin')throw Error('Admin email already belongs to a student. Choose another email.');
 if(!existing){await User.create({name:process.env.ADMIN_NAME||'Invigilo Admin',email,passwordHash:await bcrypt.hash(password,12),role:'admin'});console.log('Admin created.');}
 else console.log('Admin already exists; password unchanged.');
 const title='Software Engineering Fundamentals';
 if(!await Exam.exists({title})){
 await Exam.create({title,description:'Practice REST APIs, React, databases and data structures.',duration:10,published:true,questions:[
 {text:'Which HTTP method normally retrieves a resource?',options:['POST','GET','DELETE','PATCH'],correct:1},
 {text:'What does a primary key identify?',options:['A unique row','A port','An HTTP header','A CSS selector'],correct:0},
 {text:'Which data structure follows LIFO?',options:['Queue','Graph','Stack','Tree'],correct:2},
 {text:'Which React hook manages component state?',options:['useRef','useEffect','useContext','useState'],correct:3},
 {text:'Which MongoDB operation inserts one document?',options:['findOne','insertOne','deleteOne','aggregate'],correct:1}
 ]});console.log('Practice exam published.');
 }
}catch(e){console.error(e.message);process.exitCode=1;}finally{await mongoose.disconnect();}
