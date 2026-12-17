import {createContext,useCallback,useContext,useMemo,useState,type ReactNode} from 'react';
import {directory} from './data';

type SelectionResult='added'|'removed'|'replaced'|'limit'|'incompatible'|'unavailable'|'already-selected';
interface ComparisonContextValue {
  selectedIds:string[];
  toggle:(id:string)=>SelectionResult;
  remove:(id:string)=>void;
  replace:(targetId:string,replacementId:string)=>SelectionResult;
  setSelection:(ids:string[])=>void;
  clear:()=>void;
}
const ComparisonContext=createContext<ComparisonContextValue|null>(null);

export function normalizeBusinessIds(ids:string[]){
  const businesses=ids.map(id=>directory.find(business=>business.id===id)).filter((business):business is typeof directory[number]=>Boolean(business));
  const unique=[...new Map(businesses.map(business=>[business.id,business])).values()];
  const category=unique[0]?.category;
  return unique.filter(business=>business.category===category).slice(0,4).map(business=>business.id);
}

export function BusinessComparisonProvider({children}:{children:ReactNode}){
  const [selectedIds,setSelectedIds]=useState<string[]>([]);
  const setSelection=useCallback((ids:string[])=>setSelectedIds(normalizeBusinessIds(ids)),[]);
  const remove=useCallback((id:string)=>setSelectedIds(current=>current.filter(selected=>selected!==id)),[]);
  const clear=useCallback(()=>setSelectedIds([]),[]);
  const toggle=useCallback((id:string):SelectionResult=>{
    const business=directory.find(item=>item.id===id);
    if(!business)return 'unavailable';
    if(selectedIds.includes(id)){remove(id);return 'removed';}
    if(selectedIds.length>=4)return 'limit';
    const first=directory.find(item=>item.id===selectedIds[0]);
    if(first&&first.category!==business.category)return 'incompatible';
    setSelectedIds(current=>[...current,id]);
    return 'added';
  },[remove,selectedIds]);
  const replace=useCallback((targetId:string,replacementId:string):SelectionResult=>{
    const target=directory.find(item=>item.id===targetId);
    const replacement=directory.find(item=>item.id===replacementId);
    if(!target||!replacement||!selectedIds.includes(targetId))return 'unavailable';
    if(selectedIds.includes(replacementId))return 'already-selected';
    const remaining=selectedIds.filter(id=>id!==targetId);
    const remainingCategory=directory.find(item=>item.id===remaining[0])?.category;
    if(remainingCategory&&remainingCategory!==replacement.category)return 'incompatible';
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
