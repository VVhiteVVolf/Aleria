import { canManageCharacter } from '../item-register/item-register-model.js';
import { createDistributionPlan } from './distribution-plan.js';
import { frame, renderFinds, renderPeople, revealControl } from './distribution-view.js';
import { distributionService } from './distribution-service.js';

export function openDistribution(entryId, characters) {
  const root = document.createElement('dialog');
  root.className = 'loot-distribution'; root.setAttribute('aria-labelledby','ld-title');
  root.innerHTML = frame;
  const query = selector=>root.querySelector(selector);
  const items = query('[data-items]'), people = query('[data-people]'), search = query('[data-find-loot]');
  const confirm = query('[data-ld=confirm]'), status = query('[role=status]'), summary = query('[data-plan]');
  const account = {...globalThis._fbAuth?.getAccess?.()};
  let service, plan, roster, sources, reveal, selected = '', busy = false, picked = null;
  const filter = selector=>query(selector).value.toLowerCase().trim();
  const ready = () => plan && !busy && !service.pending();
  function clearList() {
    reveal?.closest('label').remove();
    reveal = plan = roster = sources = picked = null;
    selected = search.value = query('[data-find-person]').value = '';
    items.replaceChildren(); people.replaceChildren(); summary.replaceChildren(); status.replaceChildren();
  }
  function current() {
    if (!root.open) return false;
    const active = globalThis._fbAuth?.getAccess?.();
    if (active?.uid === account.uid && active?.role === account.role && active?.canModerate === account.canModerate
      && entryId === globalThis.getCurrentCommentThreadId?.()) return true;
    clearList(); root.close(); return false;
  }
  const showItems = () => {
    items.innerHTML = renderFinds([...sources.values()],plan,selected,reveal?.checked === true,filter('[data-find-loot]'));
  };
  const showPeople = () => {
    people.innerHTML = renderPeople(roster,plan.lines(),sources,filter('[data-find-person]'));
  };
  function controls() {
    const lines = plan?.lines() || [], pending = !!service?.pending();
    query('.ld-columns').inert = busy || pending || !plan;
    for (const button of root.querySelectorAll('[data-ld]')) button.disabled = busy;
    query('[data-ld=reset]').disabled = !ready() || !lines.length;
    query('[data-ld=refresh]').disabled = busy || pending;
    confirm.disabled = busy || (!pending && !lines.length);
    confirm.textContent = pending ? 'Buchung erneut prüfen' : 'Verteilung buchen';
    summary.textContent = lines.map(({id,quantity,receiverId}) => {
      const row = sources.get(id);
      return `${quantity} × ${row.name} → ${roster.find(c=>c.id===receiverId)?.name}`;
    }).join(' · ');
  }
  function paint(message='') {
    showItems(); showPeople(); controls(); status.textContent = message;
  }
  function selection(button) {
    const input = button.closest('[data-row]').querySelector('input');
    const quantity = input ? input.valueAsNumber : 1;
    if (input && !input.reportValidity() || !Number.isSafeInteger(quantity)) throw Error('Bitte Menge prüfen.');
    return {id:button.dataset.pick,quantity};
  }
  function assign(receiverId, pick) {
    if (!current() || !ready()) return;
    if (!pick) { status.textContent = 'Wähle zuerst ein Fundstück.'; return; }
    try {
      plan.assign(pick.id,receiverId,pick.quantity);
      selected = ''; picked = null; paint('Vorgemerkt. Mit ↶ legst du einen Fund zurück.');
    } catch (error) {status.textContent = error.message;}
  }
  async function load(message='', {checkReveal=false}={}) {
    if (!checkReveal) clearList();
    busy = true; controls(); status.textContent = 'Lade Beute …';
    try {
      service ||= await distributionService(entryId);
      if (!current()) return;
      if (service.pending()) {status.textContent = 'Die letzte Buchung ist noch offen. Prüfe das Ergebnis mit demselben Auftrag.'; return;}
      const {rows,participants,warnings,canReveal} = await service.list();
      if (!current()) return;
      // Session access can expire even if the user's global role is unchanged.
      if (checkReveal && !canReveal) clearList();
      if (canReveal && !reveal) {
        search.insertAdjacentHTML('beforebegin',revealControl);
        reveal = query('[data-reveal]');
      }
      const party = new Set(participants);
      const access = globalThis._fbAuth.getAccess();
      roster = characters.filter(c=>c.name && !c._builtin && !c.archived && c.mergeIdentity?.status !== 'merged'
        && canManageCharacter(c,access))
        .sort((a,b)=>Number(party.has(b.id))-Number(party.has(a.id)));
      root.classList.toggle('ld-compact', Math.max(rows.length,roster.length) <= 5);
      const previous = plan?.lines() || [];
      sources = new Map(rows.map(row=>[row.id,row])); plan = createDistributionPlan(rows);
      for (const {id,receiverId,quantity} of previous) plan.assign(id,receiverId,quantity);
      selected = ''; picked = null;
      paint([message,...warnings,roster.length ? '' : 'Es ist kein beschreibbares Inventar verfügbar.'].filter(Boolean).join(' '));
    } catch (error) {clearList(); status.textContent = [message,error.message].join(' ');}
    finally {busy = false; controls();}
  }
  async function commit() {
    if (busy || !service || (!plan?.lines().length && !service.pending())) return;
    busy = true; controls(); status.textContent = 'Verteilung wird gebucht …';
    let result;
    try { result = await service.commit(plan?.lines() || []); }
    catch (error) {
      if (reveal) clearList();
      busy = false; controls(); status.textContent = error.message; return;
    }
    if (!current()) return;
    clearList();
    let message = 'Beute verteilt. Die Inventare wurden aktualisiert.';
    try {await service.update(result);} catch {message = 'Beute gebucht. Bitte die Ansicht neu laden.';}
    if (current()) await load(message);
  }
  root.addEventListener('input',event=>{
    if (!current() || !ready()) return;
    const target = event.target;
    if (target.matches('[data-find-person]')) {showPeople();return;}
    if (target === search || target === reveal) {
      selected=''; picked=null;
      if (target === reveal && reveal.checked) return void load('',{checkReveal:true});
      showItems(); return;
    }
    if (target.matches('input[type=number]') && target.closest('[data-row]').dataset.row === selected) {
      picked = {id:selected,quantity:target.valueAsNumber};
    }
  });
  root.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if (!button || busy || !current()) return;
    if (button.dataset.ld==='close') return root.close();
    if (button===confirm) return void commit();
    if (button.dataset.ld==='refresh') return void load();
    if (!ready()) return;
    if (button.dataset.ld==='reset') {plan.reset(); selected=''; picked=null; paint();}
    if (button.hasAttribute('data-return')) {plan.remove(Number(button.dataset.return)); paint();}
    if (button.dataset.pick) {
      try {
        picked = selection(button); selected = picked.id;
        for (const item of items.querySelectorAll('[data-pick]')) item.setAttribute('aria-pressed',String(item===button));
        status.textContent = `${picked.quantity} × ${sources.get(selected).name} · Empfänger wählen`;
      } catch(error) {status.textContent=error.message;}
    }
    if (button.hasAttribute('data-give')) assign(button.closest('[data-target]').dataset.target,picked);
  });
  items.addEventListener('dragstart',event=>{
    const button = event.target.closest('[data-pick]');
    if (!button || !current() || !ready()) return event.preventDefault();
    try {
      picked = selection(button); selected = picked.id;
      event.dataTransfer.setData('application/x-aleria-loot',picked.id);
      event.dataTransfer.effectAllowed = 'move';
    } catch(error) {event.preventDefault();status.textContent=error.message;}
  });
  people.addEventListener('dragover',event=>{
    const target = event.target.closest('[data-target]');
    if (!target || !picked) return;
    event.preventDefault(); target.classList.add('ld-over');
  });
  people.addEventListener('dragleave',event=>event.target.closest('[data-target]')?.classList.remove('ld-over'));
  people.addEventListener('drop',event=>{
    event.preventDefault();
    const target = event.target.closest('[data-target]');
    target?.classList.remove('ld-over');
    if (target && picked && event.dataTransfer.getData('application/x-aleria-loot') === picked.id) assign(target.dataset.target,picked);
  });
  root.addEventListener('cancel',e=>{if (busy) e.preventDefault();});
  root.addEventListener('keydown',e=>e.stopPropagation());
  window.addEventListener('aleria:auth-state-changed',current);
  root.addEventListener('close',()=>{
    window.removeEventListener('aleria:auth-state-changed',current);
    root.remove();
  },{once:true});
  document.body.append(root); root.showModal(); void load();
}
