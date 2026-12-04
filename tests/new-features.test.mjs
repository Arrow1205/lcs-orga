import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {startCRM} from '../src/crm.js';

test('salon, exposants, pins, assets et couleurs des animations restent enregistrés',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const dom=new JSDOM(html,{url:'https://crm.test/'}),saved=[];
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,FormData:dom.window.FormData,Event:dom.window.Event,scrollTo:()=>{},alert:()=>{},confirm:()=>true});
 const cloud={year:2026,role:'editor',save:state=>saved.push(structuredClone(state)),putBlob:async()=>{},getBlob:async()=>new Blob(['pdf'],{type:'application/pdf'})};
 const api=startCRM(null,cloud),state=api.getState();
 state.animations=[];
 state.exhibitors=[{id:'x1',first:'Alex',last:'Martin',community:'Basket',choice1:'soccer',status:'À traiter',vendorType:'Pro',tables:2,amount:200,zone:'basket'}];
 state.partners=[{id:'p1',status:'Terminé'},{id:'p2',status:'À relancer'},{id:'p3',status:'Validé'},{id:'p4',status:'À contacter'},{id:'p5',status:'En discussion'},{id:'p6',status:'Refusé'}];
 state.assets=[{id:'a1',title:'Logo',category:'Charte'},{id:'a2',title:'Communiqué',category:'Presse'}];
 state.settings.tableFormats=[{id:'fmt',size:'160 × 60 cm',quantity:12}];
 state.settings.planPdf={blobId:'pdf-plan',fileName:'plan.pdf'};
 api.replaceState(state);
 document.querySelector('[data-view="dashboard"]').click();
 assert.equal(document.querySelectorAll('.overview-attendance > .stat').length,3);
 assert.equal(document.querySelectorAll('.zone-donut').length,4);
 assert.match(document.querySelector('.overview-attendance').textContent,/2\s*\/\s*120/);
 assert.match(document.querySelector('.overview-attendance > :last-child').textContent,/3/);
 assert.match(document.querySelector('.finance-card.balance .k').textContent,/Delta/);

 document.querySelector('[data-view="salon"]').click();
 const first=document.querySelector('[data-salon-text="contactFirst"]');first.value='Clara';first.dispatchEvent(new Event('change',{bubbles:true}));
 assert.equal(api.getState().settings.contactFirst,'Clara');
 assert.ok(document.querySelector('[data-salon-text="contactLast"]'));
 assert.ok(document.querySelector('[data-salon-text="contactPhone"]'));
 assert.ok(document.querySelector('[data-salon-text="contactEmail"]'));
 {const formatsState=api.getState();formatsState.settings.tableFormats[0].enabled=formatsState.settings.tableFormats[0].enabled===false;api.replaceState(formatsState);}
 assert.equal(api.getState().settings.tableFormats[0].enabled,false);
 assert.ok(document.querySelector('[data-salon-table-total]'));assert.equal(document.querySelector('.salon-table-types'),null);
 document.querySelector('[data-view="dashboard"]').click();
 assert.match(document.querySelector('.overview-attendance').textContent,/2\s*\/\s*108/);
 document.querySelector('[data-view="salon"]').click();{const formatsState=api.getState();formatsState.settings.tableFormats[0].enabled=formatsState.settings.tableFormats[0].enabled===false;api.replaceState(formatsState);}
 assert.equal(api.getState().settings.tableFormats[0].enabled,true);

 document.querySelector('[data-view="exhibitors"]').click();
 assert.equal(document.querySelectorAll('.exhibitor-zone-kpi').length,4);
 assert.match(document.querySelector('.exhibitor-zone-kpi').textContent,/200/);
 assert.ok(document.querySelector('.vendor-donut'));
 assert.ok(document.querySelector('[data-approve-community="x1"]'));
 document.querySelector('[data-row-edit="exhibitors:x1"]').click();
 const ex=document.getElementById('editForm');
 assert.equal(ex.elements.status.value,'À contacter');
 assert.equal(document.querySelector('#communityEditorWarning').hidden,false);
 document.querySelector('.close').click();
 document.querySelector('[data-approve-community="x1"]').click();
 assert.equal(api.getState().exhibitors[0].communityChoiceApproval,'Basket|soccer');
 assert.equal(document.querySelector('[data-approve-community="x1"]'),null);
 document.querySelector('[data-row-edit="exhibitors:x1"]').click();
 const revised=document.getElementById('editForm');revised.elements.choice1.value='tcg';revised.elements.choice1.dispatchEvent(new Event('change',{bubbles:true}));
 assert.equal(revised.elements.status.value,'À contacter');assert.equal(document.querySelector('#communityEditorWarning').hidden,false);
 revised.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));await new Promise(resolve=>setTimeout(resolve,0));
 assert.ok(document.querySelector('[data-approve-community="x1"]'));

 document.querySelector('[data-exhibitor-tab="plan"]').click();
 assert.ok(document.querySelector('.plan-comments'));
 document.getElementById('planLoading').remove();
 const canvas=document.querySelector('#planCanvas');
 canvas.getBoundingClientRect=()=>({left:100,top:200,width:400,height:200});
 canvas.dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true,clientX:300,clientY:250}));
 const pinForm=document.querySelector('#planPinForm');assert.ok(pinForm);
 pinForm.elements.comment.value='Entrée VIP';pinForm.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
 assert.equal(api.getState().settings.planPins[0].x,50);
 assert.equal(api.getState().settings.planPins[0].y,25);
 assert.equal(document.querySelectorAll('[data-plan-surface] .plan-pin').length,1);
 assert.match(document.querySelector('.plan-pin-list').textContent,/Entrée VIP/);
 document.querySelector('[data-plan-zoom="in"]').click();
 assert.equal(document.querySelector('.plan-pin').style.left,'50%');

 document.querySelector('[data-view="assets"]').click();
 assert.equal(document.querySelectorAll('tbody tr').length,2);
 document.querySelector('[data-asset-tab="Presse"]').click();
 assert.equal(document.querySelectorAll('tbody tr').length,1);
 assert.match(document.querySelector('tbody').textContent,/Communiqué/);
 document.querySelector('[data-add="assets"]').click();
 const asset=document.getElementById('editForm');assert.equal(asset.elements.category.value,'Presse');
 asset.elements.category.value='Autre';asset.elements.category.dispatchEvent(new Event('change',{bubbles:true}));
 assert.equal(asset.querySelector('[data-field="categoryOther"]').hidden,false);
 document.querySelector('.close').click();

 document.querySelector('[data-view="animations"]').click();
 document.querySelector('[data-add="animations"]').click();
 const animation=document.getElementById('editForm');
 assert.equal(animation.querySelectorAll('[name="color"]').length,5);
 animation.elements.title.value='Tournoi';animation.querySelector('[name="color"][value="#FE4F14"]').checked=true;
 animation.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));await new Promise(resolve=>setTimeout(resolve,0));
 assert.equal(api.getState().animations[0].color,'#FE4F14');
 assert.match(document.querySelector('.animation-event').getAttribute('style'),/--animation-color:#FE4F14/);
 assert.ok(saved.length>0);
 dom.window.close();
});

test('clôture annuelle : accès admin au pilotage, réouverture depuis les réglages',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const dom=new JSDOM(html,{url:'https://crm.test/'}),calls=[];
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,FormData:dom.window.FormData,Event:dom.window.Event,scrollTo:()=>{},alert:()=>{},confirm:()=>true});
 let api;
 const cloud={year:2026,role:'admin',closed:false,save:()=>{},placeAccount:()=>{},setClosed:async value=>{calls.push(value);cloud.closed=value;api.setClosed(value)}};
 api=startCRM(null,cloud);
 document.querySelector('[data-edition-close]').click();await new Promise(resolve=>setTimeout(resolve,0));
 assert.deepEqual(calls,[true]);assert.match(document.querySelector('.closed-banner').textContent,/consultation uniquement/);
 assert.equal(document.querySelector('[data-edition-close]'),null);
 document.querySelector('[data-view="settings"]').click();assert.ok(document.querySelector('[data-edition-reopen]'));
 document.querySelector('[data-edition-reopen]').click();await new Promise(resolve=>setTimeout(resolve,0));
 assert.deepEqual(calls,[true,false]);assert.equal(document.querySelector('.closed-banner'),null);
 dom.window.close();
});
