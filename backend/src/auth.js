import jwt from 'jsonwebtoken';
import {User} from './models.js';
import {HttpError} from './domain.js';
export function tokenFor(user){return jwt.sign({sub:user.id},process.env.JWT_SECRET,{expiresIn:'8h',algorithm:'HS256'});}
export async function identify(token){
 try{
  const payload=jwt.verify(token,process.env.JWT_SECRET,{algorithms:['HS256']});
  const user=await User.findById(payload.sub);
  if(!user)throw Error();
  return user;
 }catch{throw new HttpError(401,'Session expired or invalid. Please sign in.');}
}
export function auth(role){return async(req,res,next)=>{
 try{
  req.user=await identify((req.get('authorization')||'').replace(/^Bearer /,''));
  if(role&&req.user.role!==role)throw new HttpError(403,'Access denied.');
  next();
 }catch(e){next(e);}
};}
export const userView=u=>({id:u.id,name:u.name,email:u.email,role:u.role});
