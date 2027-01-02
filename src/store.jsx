import { createContext, useContext, useEffect, useState } from 'react';
const KEY='najah:v2';
export const CATEGORIES=['Worship','Study and Work','Health and Habits','Personal Tasks'];
export const dateKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const fromKey=k=>new Date(`${k}T12:00:00`);
const uid=()=>globalThis.crypto?.randomUUID?.()||`n${Date.now()}${Math.random().toString(16).slice(2)}`;
const seed=()=>({name:'',mode:'dark',language:'ar',logs:{},tasks:[...['Fajr','Dhuhr','Asr','Maghrib','Isha'].map(title=>({id:uid(),title,category:'Worship',repeat:'daily',from:dateKey(),prayer:true,demo:true})),{id:uid(),title:'Quran reading',category:'Worship',repeat:'daily',from:dateKey(),demo:true},{id:uid(),title:'Study session',category:'Study and Work',repeat:'daily',from:dateKey(),time:'09:00',demo:true}],goals:[],finance:{balance:null,receivables:[],payables:[]},chat:[],suggestions:[]});
export const tasksOn=(s,k)=>s.tasks.filter(t=>t.repeat==='once'?t.from===k:t.from<=k&&(!t.until||k<t.until));
export const dayStats=(s,k)=>{const list=tasksOn(s,k),done=list.filter(t=>s.logs[k]?.done?.[t.id]).length;return{list,done,total:list.length,pct:list.length&&(s.logs[k]||k===dateKey())?Math.round(done/list.length*100):null};};
const C=createContext(); export const useStore=()=>useContext(C);
export function StoreProvider({children}){
 const [state,setState]=useState(()=>{try{const v=JSON.parse(localStorage.getItem(KEY))||JSON.parse(localStorage.getItem('najah:v1'));if(v?.tasks&&v.logs)return{...seed(),...v,finance:{receivables:[],payables:[],...v.finance},goals:(v.goals||[]).map(g=>({...g,parentId:g.parentId||null})),chat:v.chat||[],suggestions:v.suggestions||[]};}catch{}return seed();});
 const [error,setError]=useState(false);useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(state));setError(false)}catch{setError(true)}},[state]);
 const patch=p=>setState(s=>({...s,...p}));
 const logItem=(k,f,id,value)=>setState(s=>({...s,logs:{...s.logs,[k]:{...s.logs[k],[f]:{...s.logs[k]?.[f],[id]:value}}}}));
 const saveTask=t=>setState(s=>({...s,tasks:t.id?s.tasks.map(x=>x.id===t.id?{...t,demo:false}:x):[...s.tasks,{...t,id:uid(),demo:false}]}));
 const removeTask=(t,k)=>setState(s=>({...s,tasks:t.repeat==='daily'&&t.from<k?s.tasks.map(x=>x.id===t.id?{...x,until:k}:x):s.tasks.filter(x=>x.id!==t.id)}));
 const clearDemo=()=>patch({tasks:state.tasks.filter(t=>!t.demo)});
 const saveGoal=g=>patch({goals:g.id?state.goals.map(x=>x.id===g.id?g:x):[...state.goals,{...g,id:uid(),createdAt:dateKey()}]});
 const deleteGoal=id=>patch({goals:state.goals.filter(g=>g.id!==id).map(g=>g.parentId===id?{...g,parentId:null}:g)});
 const saveFinance=f=>patch({finance:f});
 return <C.Provider value={{state,error,patch,logItem,saveTask,removeTask,clearDemo,saveGoal,deleteGoal,saveFinance}}>{children}</C.Provider>;
}
