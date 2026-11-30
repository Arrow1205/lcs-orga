import {forecastExpenseCanExclude} from './forecast-expense-option.js';
import {forecastHallSelection} from './forecast.js';
import {forecastStandRentals} from './forecast-rentals.js';
export {forecastExpenseOption} from './forecast-expense-option.js';
const money=v=>Number.isFinite(Number(v))?Math.max(0,Math.round(Number(v)*100)/100):0;
export function forecastExpenseLines(f){const hall=forecastHallSelection(f);return [{id:'hall',label:hall.label,amount:hall.amount},...forecastStandRentals(f).map(row=>({id:'rental-'+row.id,label:row.label+' · '+row.quantity+' × '+row.area+' m² × '+row.price+' € TTC',amount:row.amount})),...['deco','social','press'].map((id,i)=>({id,label:['Déco','Communication réseaux sociaux','Communication presse'][i],amount:money(f[id])})),...(f.extraExpense||[]).map(row=>({id:'extra:'+row.id,label:row.name||'Autre dépense',amount:money(row.amount)}))].map(row=>({...row,canExclude:forecastExpenseCanExclude(row.id),excluded:forecastExpenseCanExclude(row.id)&&f.expenseOptions?.[row.id]===true}))}
export const forecastExpenseTotal=f=>forecastExpenseLines(f).filter(row=>!row.excluded).reduce((n,row)=>n+Math.round(row.amount*100),0)/100;
