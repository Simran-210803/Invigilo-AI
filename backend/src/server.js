import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import {createServer} from 'node:http';
import {Server} from 'socket.io';
import {connect,verifyConfig,ports,allowedOrigins} from './config.js';
import {User,Exam,Attempt,Observation} from './models.js';
import {auth,identify,tokenFor,userView} from './auth.js';
import {HttpError,requireText,examInput,publicExam,grade,validateAnswer,validateObservation,expired} from './domain.js';

const app=express(),http=createServer(app);
const originAllowed=o=>!o||allowedOrigins.includes(o);
app.set('trust proxy',1);
app.use(helmet());
app.use(cors({origin:(o,cb)=>originAllowed(o)?cb(null,true):cb(new HttpError(403,'Origin not allowed.'))}));
app.use(express.json({limit:'128kb'}));
app.use('/api',rateLimit({windowMs:60_000,limit:300,standardHeaders:'draft-7',legacyHeaders:false}));
const io=new Server(http,{cors:{origin:allowedOrigins},allowRequest:(req,cb)=>cb(null,originAllowed(req.headers.origin)),maxHttpBufferSize:10000});
io.use(async(socket,next)=>{try{const user=await identify(socket.handshake.auth?.token);if(user.role!=='admin')throw Error();socket.data.user=user.id;next();}catch{next(new Error('Reviewer authentication required'));}});
io.on('connection',socket=>{socket.join('reviewers');});
const notify=()=>io.to('reviewers').emit('refresh');
const route=fn=>(req,res,next)=>Promise.resolve(fn(req,res)).catch(next);
const student=auth('student'),admin=auth('admin');
const validId=id=>{if(!mongoose.isValidObjectId(id))throw new HttpError(404,'Not found.');return id;};
const lookup=async(Model,id)=>{const value=await Model.findById(validId(id));if(!value)throw new HttpError(404,'Not found.');return value;};
const answersOf=a=>Object.fromEntries(a.answers||[]);
const attemptView=a=>({_id:a.id,exam:a.exam,examTitle:a.examTitle,status:a.status,deadline:a.deadline,createdAt:a.createdAt,submittedAt:a.submittedAt,
  score:a.score,total:a.total,percentage:a.percentage,submissionReason:a.submissionReason,answers:answersOf(a),
  ...(a.status==='active'?{questions:a.questions.map(q=>({text:q.text,options:q.options}))}:{}),serverNow:new Date()});
async function finalize(id,reason){
 // Read a snapshot then compare the version. A concurrently saved answer increments __v.
 for(let retries=0;retries<5;retries++){
  const a=await Attempt.findById(id);
  if(!a||a.status!=='active')return a;
  const result=grade(a.questions,answersOf(a));
  const updated=await Attempt.findOneAndUpdate({_id:a.id,status:'active',__v:a.__v},{$set:{...result,status:'submitted',submittedAt:new Date(),submissionReason:expired(a.deadline)?'timeout':reason},$inc:{__v:1}},{new:true});
  if(updated){notify();return updated;}
 }
 throw new HttpError(409,'Concurrent update; retry submission.');
}
async function expireAttempt(a){return a.status==='active'&&expired(a.deadline)?await finalize(a.id,'timeout'):a;}
async function ownedAttempt(req){
 const a=await Attempt.findOne({_id:validId(req.params.id),student:req.user.id});
 if(!a)throw new HttpError(404,'Attempt not found.');
 return expireAttempt(a);
}
app.get('/',(req,res)=>res.json({service:'Invigilo AI',status:'ok'}));
app.get('/api/health',(req,res)=>res.status(mongoose.connection.readyState===1?200:503).json({service:'Invigilo AI',status:mongoose.connection.readyState===1?'ok':'database unavailable'}));
const loginLimit=rateLimit({windowMs:15*60_000,limit:25,standardHeaders:'draft-7',legacyHeaders:false});
app.post('/api/auth/register',loginLimit,route(async(req,res)=>{
 const name=requireText(req.body.name,'Name',80,2),email=requireText(req.body.email,'Email',160,3).toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new HttpError(400,'Enter a valid email.');
 const password=req.body.password;
 if(typeof password!=='string'||password.length<8||Buffer.byteLength(password)>72)throw new HttpError(400,'Password must be at least 8 characters and at most 72 bytes.');
 if(await User.exists({email}))throw new HttpError(409,'Email is already registered.');
 const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,12),role:'student'});
 res.status(201).json({token:tokenFor(user),user:userView(user)});
}));
app.post('/api/auth/login',loginLimit,route(async(req,res)=>{
 const email=requireText(req.body.email,'Email',160).toLowerCase();
 if(typeof req.body.password!=='string'||Buffer.byteLength(req.body.password)>72)throw new HttpError(400,'Invalid credentials.');
 const user=await User.findOne({email}).select('+passwordHash');
 if(!user||!await bcrypt.compare(req.body.password,user.passwordHash))throw new HttpError(401,'Invalid email or password.');
 res.json({token:tokenFor(user),user:userView(user)});
}));
app.get('/api/auth/me',auth(),(req,res)=>res.json(userView(req.user)));
app.get('/api/exams',student,route(async(req,res)=>{
 const exams=await Exam.find({published:true,archived:false}).sort({createdAt:-1});
 res.json(exams.map(e=>publicExam(e)));
}));
app.get('/api/attempts',student,route(async(req,res)=>{
 const attempts=await Attempt.find({student:req.user.id}).sort({createdAt:-1});
 res.json((await Promise.all(attempts.map(expireAttempt))).map(a=>{const v=attemptView(a);delete v.questions;delete v.answers;return v;}));
}));
app.post('/api/exams/:id/start',student,route(async(req,res)=>{
 const exam=await lookup(Exam,req.params.id);
 const existing=await Attempt.findOne({exam:exam.id,student:req.user.id});
 if(existing)return res.json(attemptView(await expireAttempt(existing)));
 if(!exam.published||exam.archived)throw new HttpError(404,'Exam not available.');
 try{
  const a=await Attempt.create({exam:exam.id,student:req.user.id,examTitle:exam.title,questions:exam.questions.map(q=>({text:q.text,options:q.options,correct:q.correct})),deadline:new Date(Date.now()+exam.duration*60_000)});
  notify();res.status(201).json(attemptView(a));
 }catch(e){
  if(e.code!==11000)throw e;
  res.json(attemptView(await expireAttempt(await Attempt.findOne({exam:exam.id,student:req.user.id}))));
 }
}));
app.get('/api/attempts/:id',student,route(async(req,res)=>res.json(attemptView(await ownedAttempt(req)))));
app.put('/api/attempts/:id/answer',student,route(async(req,res)=>{
 const a=await ownedAttempt(req);if(a.status!=='active')throw new HttpError(409,'Exam already ended.');
 const {index,choice}=req.body;validateAnswer(index,choice,a.questions.length);
 const result=await Attempt.findOneAndUpdate({_id:a.id,status:'active',deadline:{$gt:new Date()}},{$set:{['answers.'+index]:choice},$inc:{__v:1}},{new:true});
 if(!result)throw new HttpError(409,'Exam time ended.');
 res.json({answers:answersOf(result)});
}));
app.post('/api/attempts/:id/submit',student,route(async(req,res)=>{
 const a=await ownedAttempt(req);res.json(attemptView(a.status==='active'?await finalize(a.id,'manual'):a));
}));
app.post('/api/attempts/:id/observations',student,route(async(req,res)=>{
 const a=await ownedAttempt(req);if(a.status!=='active')throw new HttpError(409,'Exam ended.');
 const kind=req.body.kind,label=validateObservation(kind);
 const count=await Observation.countDocuments({attempt:a.id});
 if(count>=150)throw new HttpError(429,'Observation limit reached.');
 const recent=await Observation.exists({attempt:a.id,kind,createdAt:{$gt:new Date(Date.now()-5000)}});
 if(recent)return res.status(200).json({ignored:true});
 const item=await Observation.create({attempt:a.id,kind,label});notify();res.status(201).json(item);
}));
app.get('/api/attempts/:id/observations',student,route(async(req,res)=>{
 const a=await ownedAttempt(req);res.json(await Observation.find({attempt:a.id}).sort({createdAt:-1}));
}));
app.get('/api/admin/exams',admin,route(async(req,res)=>res.json(await Exam.find().sort({createdAt:-1}))));
app.post('/api/admin/exams',admin,route(async(req,res)=>res.status(201).json(await Exam.create(examInput(req.body)))));
app.put('/api/admin/exams/:id',admin,route(async(req,res)=>{
 const exam=await lookup(Exam,req.params.id);
 // Published revisions are immutable, preserving the original exam; duplicate to make changes.
 if(exam.published||exam.archived)throw new HttpError(409,'Only drafts can be edited.');
 const updated=await Exam.findOneAndUpdate({_id:exam.id,published:false,archived:false},{$set:examInput(req.body)},{new:true});
 if(!updated)throw new HttpError(409,'Exam was published.');res.json(updated);
}));
app.post('/api/admin/exams/:id/publish',admin,route(async(req,res)=>{
 const exam=await lookup(Exam,req.params.id);if(exam.archived)throw new HttpError(409,'Archived exam.');
 examInput(exam.toObject());exam.published=true;await exam.save();res.json(exam);
}));
app.post('/api/admin/exams/:id/archive',admin,route(async(req,res)=>{
 const exam=await lookup(Exam,req.params.id);exam.archived=true;await exam.save();res.json(exam);
}));
app.delete('/api/admin/exams/:id',admin,route(async(req,res)=>{
 const deleted=await Exam.findOneAndDelete({_id:validId(req.params.id),published:false,archived:false});
 if(!deleted)throw new HttpError(409,'Only drafts may be deleted. Archive published exams instead.');
 res.status(204).end();
}));
app.get('/api/admin/students',admin,route(async(req,res)=>res.json(await User.find({role:'student'}).select('name email createdAt').sort({createdAt:-1}).limit(500))));
app.get('/api/admin/attempts',admin,route(async(req,res)=>{
 const attempts=await Attempt.find().sort({createdAt:-1}).limit(300);
 const fresh=await Promise.all(attempts.map(expireAttempt));
 await Attempt.populate(fresh,[{path:'student',select:'name email'}]);
 const grouped=await Observation.aggregate([{$match:{attempt:{$in:fresh.map(a=>a._id)}}},{$group:{_id:'$attempt',count:{$sum:1},unreviewed:{$sum:{$cond:['$reviewed',0,1]}}}}]);
 const counts=new Map(grouped.map(g=>[String(g._id),g]));
 res.json(fresh.map(a=>({_id:a.id,student:a.student,examTitle:a.examTitle,status:a.status,deadline:a.deadline,createdAt:a.createdAt,submittedAt:a.submittedAt,score:a.score,total:a.total,percentage:a.percentage,observationCount:counts.get(a.id)?.count||0,unreviewed:counts.get(a.id)?.unreviewed||0})));
}));
app.get('/api/admin/attempts/:id/observations',admin,route(async(req,res)=>{await lookup(Attempt,req.params.id);res.json(await Observation.find({attempt:req.params.id}).sort({createdAt:-1}));}));
app.patch('/api/admin/observations/:id/review',admin,route(async(req,res)=>{
 const o=await lookup(Observation,req.params.id);o.reviewed=true;o.reviewedAt=new Date();o.reviewedBy=req.user.id;await o.save();notify();res.json(o);
}));
app.use((req,res)=>res.status(404).json({message:'Route not found.'}));
app.use((err,req,res,next)=>{if(res.headersSent)return next(err);if(err.code===11000)return res.status(409).json({message:'Record already exists.'});const status=err.status||400;if(!err.status&&err.name!=='SyntaxError'){console.error(err.name,err.message);return res.status(500).json({message:'Server error.'});}res.status(status).json({message:err.message});});
try{verifyConfig();await connect();http.listen(ports,()=>console.log('Invigilo AI API running on port '+ports));
 // A closed browser does not pause the exam. Finalize expired attempts periodically.
 const timer=setInterval(async()=>{try{const list=await Attempt.find({status:'active',deadline:{$lte:new Date()}}).select('_id').limit(100);for(const a of list)await finalize(a.id,'timeout');}catch(e){console.error('Timeout sweep:',e.message);}},15000);timer.unref();
}catch(e){console.error('Startup failed:',e.message);process.exit(1);}
