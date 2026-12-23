import React,{createContext,useContext,useEffect,useState,useRef} from 'react';
import { useAuth } from './AuthContext';
import { api } from '../utils/api';
import toast from 'react-hot-toast';

const NotificationContext=createContext(null);
export function NotificationProvider({children}){
  const {user}=useAuth();
  const [state,setState]=useState({});
  const version=useRef(0);
  async function load(id){
    if(!user)return;
    const current=++version.current;
    try{
      const {data}=await api('/notification'+(id?'/'+id:''),id?{method:'PATCH',body:{}}:{});
      if(current===version.current)setState({id:user.id,rows:data.map(n=>({...n,time:new Date(n.time).toLocaleString()}))});
    }catch(error){if(id)toast.error(error.message);}
  }
  useEffect(()=>{
    if(!user)return;
    const refresh=()=>load();
    refresh();
    window.addEventListener('focus',refresh);
    window.addEventListener('activity-changed',refresh);
    const interval=setInterval(()=>{if(!document.hidden)refresh();},60000);
    return ()=>{
      version.current++;
      clearInterval(interval);
      window.removeEventListener('focus',refresh);
      window.removeEventListener('activity-changed',refresh);
    };
  },[user?.id,user?.role]);
  const notifications=user&&state.id===user.id?state.rows:[];
  const getByRole=role=>notifications.filter(n=>n.role===role);
  return <NotificationContext.Provider value={{notifications,getByRole,markAsRead:load,markAllRead:()=>load('all'),
    unreadCount:role=>getByRole(role).filter(n=>!n.read).length}}>{children}</NotificationContext.Provider>;
}
export const useNotifications=()=>useContext(NotificationContext);
