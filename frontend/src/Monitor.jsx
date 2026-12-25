import {useEffect,useRef,useState} from 'react';
import {Camera,ScanFace,Smartphone,ShieldCheck,Maximize,VideoOff} from 'lucide-react';

// Inference is local; no image or face embedding is sent to the API.
export default function Monitor({onObservation,disabled}){
 const video=useRef(null),stream=useRef(null),generation=useRef(0),report=useRef(onObservation);
 const [consent,setConsent]=useState(false),[status,setStatus]=useState('off'),[face,setFace]=useState('—'),[phone,setPhone]=useState('—'),[error,setError]=useState('');
 useEffect(()=>{report.current=onObservation;},[onObservation]);
 function stop(manual=false){generation.current++;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;if(video.current)video.current.srcObject=null;setStatus('off');setFace('—');setPhone('—');if(manual)report.current('camera_off');}
 useEffect(()=>()=>{generation.current++;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;},[]);
 useEffect(()=>{if(disabled){generation.current++;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;if(video.current)video.current.srcObject=null;setStatus('off');setFace('—');setPhone('—');}},[disabled]);
 useEffect(()=>{
  if(!consent||disabled||status!=='live')return;
  const hidden=()=>{if(document.hidden)report.current('tab_hidden')};
  const full=()=>{if(!document.fullscreenElement)report.current('fullscreen_exit')};
  document.addEventListener('visibilitychange',hidden);document.addEventListener('fullscreenchange',full);
  return()=>{document.removeEventListener('visibilitychange',hidden);document.removeEventListener('fullscreenchange',full)};
 },[consent,disabled,status]);
 async function start(){
  const run=++generation.current;setError('');setStatus('loading');
  let detector,objects;
  const dispose=()=>{detector?.dispose();objects?.dispose();};
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera requires HTTPS or localhost.');
   const media=await navigator.mediaDevices.getUserMedia({video:{width:480,height:360,facingMode:'user'},audio:false});
   if(run!==generation.current){media.getTracks().forEach(t=>t.stop());return;}
   stream.current=media;video.current.srcObject=media;await video.current.play();
   const tf=await import('@tensorflow/tfjs');await tf.ready();
   const [fd,coco]=await Promise.all([import('@tensorflow-models/face-detection'),import('@tensorflow-models/coco-ssd')]);
   // TFJS runtime loads pre-trained models from their documented model endpoints on first use.
   detector=await fd.createDetector(fd.SupportedModels.MediaPipeFaceDetector,{runtime:'tfjs',modelType:'short',maxFaces:5});
   if(run!==generation.current){dispose();return;}
   objects=await coco.load({base:'lite_mobilenet_v2'});
   if(run!==generation.current){dispose();return;}
   setStatus('live');
   let lastFace='',streak=0,lastReported='',phoneStreak=0,reportedPhone=false;
   async function cycle(){
    if(run!==generation.current){dispose();return;}
    try{
     if(video.current?.readyState>=2){
      const faces=await detector.estimateFaces(video.current,{flipHorizontal:false});
      if(run!==generation.current){dispose();return;}
      const detections=await objects.detect(video.current,15,.6);
      if(run!==generation.current){dispose();return;}
      const state=faces.length===0?'none':faces.length===1?'one':'multiple';
      setFace(state==='none'?'No face detected':state==='one'?'One face detected':'Multiple faces detected');
      streak=state===lastFace?streak+1:1;lastFace=state;
      if(streak>=3&&state!==lastReported){lastReported=state;if(state==='none')report.current('no_face');if(state==='multiple')report.current('multiple_faces');}
      const found=detections.some(d=>d.class==='cell phone'&&d.score>=.6);setPhone(found?'Possible phone':'None detected');
      phoneStreak=found?phoneStreak+1:0;if(!found)reportedPhone=false;
      if(phoneStreak>=2&&!reportedPhone){reportedPhone=true;report.current('phone');}
     }
     setTimeout(cycle,1300);
    }catch(e){dispose();if(run===generation.current){stop();setError('Detection failed. You can continue the exam without monitoring.');}}
   }
   cycle();
  }catch(e){dispose();if(run===generation.current){stop();setError('Camera/model unavailable: '+e.message);}}
 }
 return <section className="panel monitor"><div className="panel-head"><div><h3>Camera monitoring</h3><p className="fine">Optional · on-device AI</p></div><span className={'badge '+(status==='live'?'green':'neutral')}>{status==='live'?'Live':status==='loading'?'Loading models':'Off'}</span></div><div className="camera"><div className="camera-corners" aria-hidden="true"><i/><i/><i/><i/></div><video ref={video} autoPlay muted playsInline style={{visibility:status==='off'?'hidden':'visible'}}/>{status==='off'&&<div><VideoOff size={31}/><strong>Camera off</strong><small>No images transmitted</small></div>}</div><div className="metric"><span><ScanFace size={17}/> Face presence</span><strong>{face}</strong></div><div className="metric"><span><Smartphone size={17}/> Phone signal</span><strong>{phone}</strong></div><label className="check"><input type="checkbox" checked={consent} disabled={status!=='off'||disabled} onChange={e=>setConsent(e.target.checked)}/>I consent to browser camera analysis and saving timestamped observation labels, including tab/fullscreen events. No images or audio are uploaded.</label>{error&&<p className="alert">{error}</p>}{status==='off'?<button className="primary wide" disabled={!consent||disabled} onClick={start}><Camera size={17}/> Enable monitoring</button>:<button className="secondary wide" onClick={()=>stop(true)}>Stop monitoring</button>}<button className="text-btn wide" onClick={()=>document.documentElement.requestFullscreen?.().catch(()=>{})}><Maximize size={14}/> Enter fullscreen</button><p className="fine"><ShieldCheck size={13}/> Signals can be wrong; they do not affect exam scoring.</p></section>
}
