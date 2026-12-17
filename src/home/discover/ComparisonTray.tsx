import {useNavigate} from 'react-router-dom';
import {GitCompareArrows,X,ArrowRight} from 'lucide-react';
import {directory} from './data';
import {useBusinessComparison} from './BusinessComparisonContext';
export function ComparisonTray(){
 const navigate=useNavigate();const {selectedIds,remove,clear}=useBusinessComparison();
 const selected=selectedIds.map(id=>directory.find(business=>business.id===id)).filter((business):business is typeof directory[number]=>Boolean(business));
 if(!selected.length)return null;
 return <aside className="db-comparison" aria-label="Selected businesses for comparison"><div className="db-tray-heading"><GitCompareArrows size={20}/><strong>{selected.length} of 4 selected</strong><button onClick={clear}>Clear all</button></div><div className="db-selected-list">{selected.map(business=><span key={business.id}><b>{business.initials}</b>{business.name}<button aria-label={`Remove ${business.name} from comparison`} onClick={()=>remove(business.id)}><X size={14}/></button></span>)}</div><button className="v-button" disabled={selected.length<2} onClick={()=>navigate(`/compare?businesses=${selectedIds.join(',')}`)}>{selected.length<2?'Select one more':'Compare selected'}<ArrowRight size={16}/></button><small>{selected.length===4?'Selection limit reached. Replace or remove a business to add another.':'Compare businesses from the same category using customer experiences, not ratings alone.'}</small></aside>;
}
