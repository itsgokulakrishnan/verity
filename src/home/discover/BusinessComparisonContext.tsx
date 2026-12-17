import {createContext,useCallback,useContext,useMemo,useState,type ReactNode} from 'react';
import {directory} from './data';
import {businessMemberships,parents} from '../categories/data';

export type ComparisonResult='added'|'removed'|'replaced'|'limit'|'incompatible'|'unavailable'|'already-selected';
interface ComparisonContextValue {
  selectedIds:string[];
  toggle:(id:string)=>ComparisonResult;
  remove:(id:string)=>void;
  replace:(targetId:string,replacementId:string)=>ComparisonResult;
  setSelection:(ids:string[])=>void;
  clear:()=>void;
}
const ComparisonContext=createContext<ComparisonContextValue|null>(null);

function categoryKeys(id:string){
  const memberships=businessMemberships[id];
  return memberships?.length?memberships.map(membership=>membership.split('/')[0]):[];
}
export function businessesAreCompatible(firstId:string,secondId:string){
  const first=directory.find(business=>business.id===firstId),second=directory.find(business=>business.id===secondId);
  if(!first||!second)return false;
  const firstKeys=categoryKeys(firstId),secondKeys=categoryKeys(secondId);
  return firstKeys.length&&secondKeys.length?firstKeys.some(key=>secondKeys.includes(key)):first.category===second.category;
}
export function comparisonCategoryName(businessId:string){
  const keys=[...new Set(categoryKeys(businessId))];
  const names=keys.map(key=>parents.find(parent=>parent.id===key)?.name).filter((name):name is string=>Boolean(name));
  return names.length?names.join(' / '):directory.find(business=>business.id===businessId)?.category||'';
}

export function normalizeBusinessIds(ids:string[]){
  const businesses=ids.map(id=>directory.find(business=>business.id===id)).filter((business):business is typeof directory[number]=>Boolean(business));
  const unique=[...new Map(businesses.map(business=>[business.id,business])).values()];
  const first=unique[0]?.id;
  return unique.filter(business=>!first||businessesAreCompatible(first,business.id)).slice(0,4).map(business=>business.id);
}

export function BusinessComparisonProvider({children}:{children:ReactNode}){
  const [selectedIds,setSelectedIds]=useState<string[]>([]);
  const setSelection=useCallback((ids:string[])=>setSelectedIds(normalizeBusinessIds(ids)),[]);
  const remove=useCallback((id:string)=>setSelectedIds(current=>current.filter(selected=>selected!==id)),[]);
  const clear=useCallback(()=>setSelectedIds([]),[]);
  const toggle=useCallback((id:string):ComparisonResult=>{
    const business=directory.find(item=>item.id===id);
    if(!business)return 'unavailable';
    if(selectedIds.includes(id)){remove(id);return 'removed';}
    if(selectedIds.length>=4)return 'limit';
    const firstId=selectedIds[0];
    if(firstId&&!businessesAreCompatible(firstId,id))return 'incompatible';
    setSelectedIds(current=>current.includes(id)?current:[...current,id]);
    return 'added';
  },[remove,selectedIds]);
  const replace=useCallback((targetId:string,replacementId:string):ComparisonResult=>{
    const target=directory.find(item=>item.id===targetId);
    const replacement=directory.find(item=>item.id===replacementId);
    if(!target||!replacement||!selectedIds.includes(targetId))return 'unavailable';
    if(selectedIds.includes(replacementId))return 'already-selected';
    const remaining=selectedIds.filter(id=>id!==targetId);
    const firstId=remaining[0];
    if(firstId&&!businessesAreCompatible(firstId,replacementId))return 'incompatible';
    setSelectedIds(current=>normalizeBusinessIds(current.map(id=>id===targetId?replacementId:id)));
    return 'replaced';
  },[selectedIds]);
  const value=useMemo(()=>({selectedIds,toggle,remove,replace,setSelection,clear}),[selectedIds,toggle,remove,replace,setSelection,clear]);
  return <ComparisonContext.Provider value={value}>{children}</ComparisonContext.Provider>;
}

export function useBusinessComparison(){
  const context=useContext(ComparisonContext);
  if(!context)throw new Error('useBusinessComparison must be used within BusinessComparisonProvider');
  return context;
}
