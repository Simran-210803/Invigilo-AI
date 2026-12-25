export const API=(import.meta.env.VITE_API_URL||'http://localhost:5000').replace(/\/$/,'');
export async function api(path,token,options={}){
 const response=await fetch(API+'/api'+path,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...options.headers}});
 if(response.status===204)return null;
 let data;try{data=await response.json();}catch{throw Error('API is unavailable or returned an invalid response. Check the backend URL.');}
 if(!response.ok)throw Error(data.message||'Request failed.');
 return data;
}
export const req=(method,body)=>({method,...(body!==undefined?{body:JSON.stringify(body)}:{})});
export const dateTime=x=>x?new Date(x).toLocaleString():'—';
export function downloadCSV(name,rows){
 const cell=x=>{let s=String(x??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 const blob=new Blob([rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
