import {forecastTicketLine} from './forecast.js';
export const forecastTicketTypes=[['ticketGeneral','Entrée'],['ticketVIP','VIP'],['ticketDraft','Draft'],['ticketMVP','MVP'],['ticketEarly','Early Access']];
export const forecastTicketEnabled=(f,key)=>f.ticketEnabled?.[key]??key!=='ticketEarly';
export function forecastTicketTotals(f){return forecastTicketTypes.filter(([key])=>forecastTicketEnabled(f,key)).reduce((acc,[key])=>{const t=forecastTicketLine(f,key);acc.quantity+=t.quantity;acc.cents+=Math.round(t.amount*100);return acc},{quantity:0,cents:0})}
