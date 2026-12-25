import mongoose from 'mongoose';
const {Schema,model}=mongoose;
const userSchema=new Schema({
  name:{type:String,required:true},email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  passwordHash:{type:String,required:true,select:false},role:{type:String,enum:['student','admin'],default:'student'}
},{timestamps:true});
const questionSchema=new Schema({text:String,options:[String],correct:Number},{_id:false});
const examSchema=new Schema({
  title:String,description:String,duration:Number,questions:[questionSchema],
  published:{type:Boolean,default:false},archived:{type:Boolean,default:false}
},{timestamps:true});
const attemptSchema=new Schema({
  exam:{type:Schema.Types.ObjectId,ref:'Exam',required:true},student:{type:Schema.Types.ObjectId,ref:'User',required:true},
  examTitle:String,questions:[questionSchema],answers:{type:Map,of:Number,default:()=>new Map()},
  deadline:{type:Date,required:true},status:{type:String,enum:['active','submitted'],default:'active'},
  submittedAt:Date,score:Number,total:Number,percentage:Number,submissionReason:String
},{timestamps:true});
attemptSchema.index({exam:1,student:1},{unique:true});
attemptSchema.index({status:1,deadline:1});
const observationSchema=new Schema({
  attempt:{type:Schema.Types.ObjectId,ref:'Attempt',required:true,index:true},
  kind:{type:String,required:true},label:String,reviewed:{type:Boolean,default:false},
  reviewedAt:Date,reviewedBy:{type:Schema.Types.ObjectId,ref:'User'}
},{timestamps:true});
export const User=model('User',userSchema);
export const Exam=model('Exam',examSchema);
export const Attempt=model('Attempt',attemptSchema);
export const Observation=model('Observation',observationSchema);
