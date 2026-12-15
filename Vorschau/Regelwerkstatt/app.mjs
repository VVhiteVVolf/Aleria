import { escapeHtml as e } from '../shared/country-workbench/render.mjs';
import { newEntry, freshId, title } from './entries.mjs';
import { editEntry, editEffects } from './editing.mjs';
import { openStore } from './draft-store.mjs';
import { downloadEntries } from './draft-file.mjs';
import { editor, preview, readCard, renderPage } from './editor.mjs';
import { renderShelf, startPage, options, phaseOptions, typeOptions } from './workshop-view.mjs';
import { createDialogs } from './dialogs.mjs';
import { fromExample } from './examples.mjs';
import { openIconPicker } from './icons.mjs';
import { addDie, diceHint } from './dice.mjs';

function mount(root) {
  const find=s=>root.querySelector(s);
  const store=openStore(), dialogs=createDialogs(find('[data-dialog]'));
  const main=find('main'), upload=find('[data-file]'), list=find('[data-list]');
  let active=store.entries[0] || null, step='entry';
  const filters={query:'',phase:'',kind:''};
  find('[data-filter=kind]').innerHTML=options([{id:'',name:'Alle Arten'},...typeOptions],'');
  find('[data-filter=phase]').innerHTML=options([{id:'',name:'Alle Stände'},...phaseOptions],'');

  function shelf() {
    const y=list.querySelector('.drafts')?.scrollTop || 0;
    list.innerHTML=renderShelf(store.entries,active?.id,filters);
    if (y && list.querySelector('.drafts')) list.querySelector('.drafts').scrollTop=y;
    find('[data-filters]').hidden=!store.entries.length;
    find('[data-action=export-all]').disabled=!store.entries.length;
    const status=find('[data-save]');
    status.textContent=store.error || (store.entries.length?'In diesem Browser gespeichert.':'Entwürfe bleiben in diesem Browser.');
    status.classList.toggle('unsaved',Boolean(store.error));
  }
  function clearFilters() {
    for (const control of root.querySelectorAll('[data-filter]')) control.value=filters[control.dataset.filter]='';
  }
  function open(d,focus=true) {
    active=d;
    step='entry';
    shelf();
    main.innerHTML=active ? editor(active,step) : startPage();
    if (focus) {
      main.scrollIntoView({block:'start'});
      (find('[data-field=name]') || main).focus({preventScroll:true});
    }
  }
  function insert(items) {
    store.save([...items,...store.entries]);
    clearFilters();
    open(items[0]);
  }
  function update(d) {
    active=d;
    store.save(store.entries.map(entry=>entry.id===d.id?d:entry));
    shelf();
    find('[data-preview]').innerHTML=preview(active);
    find('[data-count]').textContent='('+d.effects.length+')';
  }
  function refreshPage(selector,inside=true) {
    const page=find('[data-page]');
    const expanded=inside ? Array.from(page.querySelectorAll('details[open]'),el=>el.dataset.ruleGroup) : [];
    const selected=inside && find('[data-add-type]')?.value;
    page.innerHTML=renderPage(active,step);
    for(const node of page.querySelectorAll('[data-rule-group]')) if(expanded.includes(node.dataset.ruleGroup))node.open=true;
    if (selected && find('[data-add-type]')) find('[data-add-type]').value=selected;
    const focus=selector && find(selector);
    if (focus) focus.focus({preventScroll:true});
  }
  function setStep(value) {
    step=value;
    for(const el of root.querySelectorAll('.tabs [data-tab]')) el.setAttribute('aria-pressed',String(el.dataset.tab===step));
    refreshPage('#chapter',false);
    find('.tabs').scrollIntoView({block:'nearest'});
  }
  function fieldEvent(event) {
    const target=event.target;
    const {filter,field,rule,effectField,effectIndex}=target.dataset;
    if (filter && event.type==='input') {
      filters[filter]=target.value;
      shelf();
      return;
    }
    if (!active || !(field || rule || effectField)) return;
    const change=target.matches('select,[type=checkbox]');
    if (event.type!==(change?'change':'input')) return;
    if (field==='kind' && (active.group || active.customSection)) {
      const desired=target.value;
      target.value=active.kind;
      dialogs.show('Art wechseln?','<p>Die bisherige Gruppenzuordnung wird zurückgesetzt. Beschreibung und Wirkungen bleiben erhalten. Prüfe danach die neue Aktivierung, die Kosten und die Stufe.</p>','Art wechseln',()=>{
        update(editEntry(active,{field},desired));
        refreshPage('[data-field=kind]');
      });
      return;
    }
    update(editEntry(active,target.dataset,target.type==='checkbox'?target.checked:target.value));
    if (effectField==='formula') find('[data-dice="'+effectIndex+'"]').textContent=diceHint(target.value);
    if (target.hasAttribute('data-refresh')) {
      const selector=field ? '[data-field="'+field+'"]' : rule ? '[data-rule="'+rule+'"]'
        : '[data-effect-field="'+effectField+'"][data-effect-index="'+effectIndex+'"]';
      refreshPage(selector);
    }
  }
  function effects({action,index,type}) {
    const i=Number(index);
    const apply=()=>{
      update(editEffects(active,action,i,type||find('[data-add-type]').value));
      const n=action==='add-effect'?active.effects.length-1:action==='copy-effect'?i+1:Math.min(i,active.effects.length-1);
      const selector=n<0?'[data-add-type]':'[data-effect-index="'+n+'"][data-effect-field="type"]';
      refreshPage(selector);
      find(selector)?.closest('.effect-panel')?.scrollIntoView({block:'nearest'});
    };
    if(action==='remove-effect') dialogs.show('Wirkung entfernen?',`<p>Wirkung ${i+1} aus „${e(title(active))}“ entfernen?</p>`,'Entfernen',apply);
    else apply();
  }
  function remove() {
    const d=active;
    dialogs.show('Entwurf löschen?',`<p>„${e(title(d))}“ dauerhaft aus dieser Mappe entfernen?</p>`,'Entwurf löschen',()=>{
      store.save(store.entries.filter(entry=>entry.id!==d.id));
      open(store.entries[0] || null);
    });
  }
  function chooseIcon() {
    openIconPicker({kind:active.kind,iconId:active.iconId,onSelect:iconId=>{
      update({...active,iconId});
      refreshPage('[data-action=icon]');
    }});
  }
  function die({index,sides}) {
    const field=find('[data-effect-index="'+index+'"][data-effect-field="formula"]');
    try {
      field.value=addDie(field.value,Number(sides));
      field.dispatchEvent(new Event('input',{bubbles:true}));
    } catch (error) {
      find('[data-dice="'+index+'"]').textContent=error.message;
      field.focus();
    }
  }
  const commands={
    new:()=>open(null),
    create:({kind})=>insert([newEntry(kind)]),
    example:({kind})=>insert([fromExample(kind)]),
    clear:()=>{clearFilters();shelf();},
    open:({id})=>open(store.entries.find(d=>d.id===id)),
    tab:({tab})=>setStep(tab),
    duplicate:()=>insert([{...structuredClone(active),id:freshId(),name:title(active)+' (Kopie)',phase:'draft'}]),
    remove, icon:chooseIcon, die,
    'add-effect':effects,'copy-effect':effects,'remove-effect':effects,
    import:()=>upload.click(),
    export:()=>downloadEntries([active],true),
    'export-all':()=>downloadEntries(store.entries),
    read:()=>dialogs.show('Lesefassung',readCard(active))
  };
  root.addEventListener('click',event=>{
    const button=event.target.closest('button[data-action]');
    if(button && Object.hasOwn(commands,button.dataset.action)) commands[button.dataset.action](button.dataset);
  });
  root.addEventListener('input',fieldEvent);
  root.addEventListener('change',fieldEvent);
  upload.addEventListener('change',()=>{
    const [file]=upload.files;
    upload.value='';
    dialogs.importFile(file,()=>store.entries,insert);
  });
  open(active,false);
}

mount(document.querySelector('[data-workshop]'));
