import React,{createContext,useContext} from 'react';
import toast from 'react-hot-toast';
import { useShopping } from '../hooks/useShopping';
import { useStore } from './StoreContext';

const WishlistContext=createContext(null);
export function WishlistProvider({children}){
  const {realCatalog}=useStore();
  const {data:wishlistIds,signed,save,run,loading}=useShopping('/wishlist',realCatalog,[]);
  const isWishlisted=id=>wishlistIds.includes(id);
  async function toggleWishlist(id,name='item'){
    if(loading)return toast('Loading your wishlist');
    const saved=!isWishlisted(id);
    if(signed){
      if(!await run({id,saved}))return;
    }else save(saved?[id,...wishlistIds]:wishlistIds.filter(x=>x!==id));
    toast.success(saved?'Saved '+name+' to wishlist':'Removed from wishlist');
  }
  return <WishlistContext.Provider value={{wishlistIds,toggleWishlist,isWishlisted}}>{children}</WishlistContext.Provider>;
}
export const useWishlist=()=>useContext(WishlistContext);
