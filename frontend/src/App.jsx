import {useEffect,useState,useCallback} from 'react';
import {Link,NavLink,Navigate,Routes,Route,useNavigate,useLocation} from 'react-router-dom';
import {ShieldCheck,LayoutDashboard,BookOpen,ClipboardList,Users,LogOut,Activity,ChevronRight,Menu,X,ArrowRight,Eye,EyeOff,LockKeyhole,ScanFace,MonitorCheck} from 'lucide-react';
import {API,api,req} from './api';
import {StudentHome,AttemptPage} from './Student';
import {AdminHome,ExamManager,Students,Review} from './Admin';

export function Alert({error}){return error?<div className="alert" role="alert">{error}</div>:null;}
export function Empty({title,children}){return <div className="empty"><BookOpen size={30}/><h3>{title}</h3><p>{children}</p></div>}
export function Loading(){return <div className="loading"><span className="spinner"/> Loading…</div>}
export function PageTitle({title,subtitle,action}){return <div className="page-title"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>}
export function Badge({children,tone='neutral'}){return <span className={'badge '+tone}>{children}</span>}
export function Logo(){return <div className="brand"><span className="logo"><ShieldCheck size={29}/></span><div>Invigilo<span className="mint"> AI</span><small>Assessment workspace</small></div></div>}
function AuthPage({onLogin}){
 const [register,setRegister]=useState(false),[showPassword,setShowPassword]=useState(false),[form,setForm]=useState({name:'',email:'',password:''}),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const navigate=useNavigate();
 function change(e){setForm(f=>({...f,[e.target.name]:e.target.value}));}
 async function submit(e){e.preventDefault();setBusy(true);setError('');try{const data=await api('/auth/'+(register?'register':'login'),null,req('POST',form));onLogin(data);navigate(data.user.role==='admin'?'/admin':'/student',{replace:true});}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <div className="auth-layout">
  <section className="auth-story"><Logo/>
   <div className="story-content">
    <div className="visual-orbit" aria-hidden="true">
     <div className="orbit-ring orbit-outer"/><div className="orbit-ring orbit-middle"/><div className="orbit-ring orbit-inner"/>
     <div className="scan-core"><ShieldCheck size={88} strokeWidth={1.3}/></div>
     <div className="orbit-node orbit-node-one"><ScanFace size={22}/></div>
     <div className="orbit-node orbit-node-two"><MonitorCheck size={22}/></div>
     <div className="orbit-node orbit-node-three"><LockKeyhole size={21}/></div>
     <div className="orbit-point point-one"/><div className="orbit-point point-two"/>
    </div>
    <h1>Online exams.<br/><span>Human oversight.</span></h1>
    <p>Take timed assessments with optional on-device AI observations.</p>
   </div>
   <small>Invigilo AI · Portfolio prototype</small>
  </section>
  <section className="auth-main"><div className="auth-form">
    <div className="auth-form-icon"><LockKeyhole size={23}/></div>
    <h1>{register?'Create your account':'Welcome back'}</h1>
    <p className="muted">{register?'Register as a student to start practicing.':'Sign in to your student or administrator account.'}</p>
    <Alert error={error}/>
    <form onSubmit={submit} className="form-stack">
      {register&&<label>Full name<input required name="name" placeholder="Your name" value={form.name} onChange={change} autoComplete="name"/></label>}
      <label>Email<input type="email" required name="email" placeholder="you@example.com" value={form.email} onChange={change} autoComplete="email"/></label>
      <label>Password<div className="password-input"><input name="password" type={showPassword?'text':'password'} placeholder="Enter your password" minLength={8} required value={form.password} onChange={change} autoComplete={register?'new-password':'current-password'}/><button type="button" className="icon-btn" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={19}/>:<Eye size={19}/>}</button></div></label>
      <button className="primary auth-submit" disabled={busy}>{busy?'Please wait…':register?'Create student account':'Sign in'} <ArrowRight size={17}/></button>
    </form>
    <p className="auth-switch">{register?'Already registered?':'New student?'} <button className="text-btn" onClick={()=>{setRegister(v=>!v);setShowPassword(false);setError('')}}>{register?'Sign in':'Create account'}</button></p>
    <div className="auth-note"><ShieldCheck size={17}/><span>Students and administrators use the same sign-in page.</span></div>
  </div></section>
 </div>
}
function Shell({user,onLogout,children}){
 const [open,setOpen]=useState(false),location=useLocation();
 useEffect(()=>setOpen(false),[location.pathname]);
 const links=user.role==='admin'?[['/admin','Overview',LayoutDashboard],['/admin/exams','Assessments',BookOpen],['/admin/review','Review & results',Activity],['/admin/students','Students',Users]]:[['/student','My assessments',BookOpen],['/student/history','My results',ClipboardList]];
 const currentLabel=links.find(([to])=>to===location.pathname)?.[1]||(location.pathname.includes("/attempt/")?"Assessment":"Workspace");
 return <div className="layout"><aside className={'sidebar '+(open?'open':'')}><Logo/><div className="side-caption">{user.role==='admin'?'ADMIN WORKSPACE':'STUDENT WORKSPACE'}</div><nav>{links.map(([to,label,Icon])=><NavLink key={to} to={to} end><Icon size={19}/>{label}</NavLink>)}</nav><div className="side-bottom"><div className="identity"><span className="avatar">{user.name.slice(0,1).toUpperCase()}</span><div><b>{user.name}</b><small>{user.role==='admin'?'Administrator':'Student'}</small></div></div><button className="logout" onClick={onLogout}><LogOut size={17}/> Sign out</button></div></aside>{open&&<button className="overlay" onClick={()=>setOpen(false)} aria-label="Close navigation"/>}<div className="main-layout"><header className="topbar"><button className="icon-btn hamburger" aria-label="Open navigation" onClick={()=>setOpen(v=>!v)}>{open?<X/>:<Menu/>}</button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{currentLabel}</strong></div><div className="top-right"><span className="role-chip"><span className="status-dot"/>{user.role==='admin'?'Administrator':'Student'}</span><span className="avatar top-avatar" aria-hidden="true">{user.name.slice(0,1).toUpperCase()}</span></div></header><main className="content">{children}</main><footer>Invigilo AI · Portfolio demonstration · Observations require human context</footer></div></div>
}
export default function App(){
 const [token,setToken]=useState(()=>sessionStorage.getItem('invigilo-token')||''),[user,setUser]=useState(null),[checking,setChecking]=useState(!!token);
 const logout=useCallback(()=>{sessionStorage.removeItem('invigilo-token');setToken('');setUser(null);setChecking(false);},[]);
 useEffect(()=>{if(!token)return;let alive=true;api('/auth/me',token).then(u=>{if(alive)setUser(u)}).catch(()=>{if(alive)logout()}).finally(()=>{if(alive)setChecking(false)});return()=>{alive=false};},[token,logout]);
 function login(data){sessionStorage.setItem('invigilo-token',data.token);setToken(data.token);setUser(data.user);setChecking(false);}
 if(checking)return <Loading/>;
 if(!user)return <AuthPage onLogin={login}/>;
 const common={token,user};
 return <Shell user={user} onLogout={logout}><Routes>{user.role==='admin'?<><Route path="/admin" element={<AdminHome {...common}/>}/><Route path="/admin/exams" element={<ExamManager {...common}/>}/><Route path="/admin/review" element={<Review {...common}/>}/><Route path="/admin/students" element={<Students {...common}/>}/><Route path="*" element={<Navigate to="/admin" replace/>}/></>:<><Route path="/student" element={<StudentHome {...common}/>}/><Route path="/student/history" element={<StudentHome {...common} historyOnly/>}/><Route path="/student/attempt/:id" element={<AttemptPage {...common}/>}/><Route path="*" element={<Navigate to="/student" replace/>}/></>}</Routes></Shell>
}
