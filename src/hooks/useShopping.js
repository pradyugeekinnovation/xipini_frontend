import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import toast from 'react-hot-toast';

// Queue mutations so an older response cannot overwrite a newer bag.
export function useShopping(path,live,empty){
  const {user,loading}=useAuth();
  const key=live&&user?.role==='customer'?user.id:null;
  const storage='xipini_guest'+path+(live?'_live':'_samples');
  const [remote,setRemote]=useState({});
  const [guest,setGuest]=useState({});
  const pending=useRef(Promise.resolve());
  const active=useRef(null);
  const read=()=>{try{return JSON.parse(localStorage.getItem(storage))||empty;}catch{return empty;}};
  const local=guest.storage===storage?guest.data:read();
  const save=data=>{
    setGuest({storage,data});
    try{localStorage.setItem(storage,JSON.stringify(data));}catch{/* Session only */}
  };
  function run(body){
    const token=active.current;
    const task=pending.current.then(async()=>{
      if(!key||token!==active.current)return false;
      try{
        const result=await api(path,body?{method:'PATCH',body}:{});
        if(token!==active.current)return false;
        setRemote({key,data:result.data});
        return true;
      }catch(error){
        if(token===active.current)toast.error(error.message);
        return false;
      }
    });
    pending.current=task;
    return task;
  }
  useEffect(()=>{
    const token={};
    active.current=token;
    setRemote({});
    if(!key)return;
    const refresh=()=>run();
    async function merge(){
      const incoming=read();
      const rows=path==='/cart'?incoming.lines:incoming;
      for(const row of rows){
        if(token!==active.current)return;
        await run(path==='/cart'?{action:'merge',id:row.productId,qty:row.qty}:{id:row,saved:true});
      }
      if(token===active.current&&await run()&&token===active.current)save(empty);
    }
    merge();
    window.addEventListener('focus',refresh);
    return ()=>{active.current=null;window.removeEventListener('focus',refresh);};
  },[key,storage]);
  return {data:key?(remote.key===key?remote.data:empty):local,save,run,signed:!!key,
    loading:loading||live==null||!!key&&remote.key!==key};
}
