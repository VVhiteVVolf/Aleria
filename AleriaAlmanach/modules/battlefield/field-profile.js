import { renderMiniCombatProfile } from '../comments/comments-combat-mini-profile-view.js?v=20261221-kampfleiste-v1';
import { tokenFor } from './field-geometry.js';

export function attachFieldProfiles(root, map, ctx) {
  const popup = document.createElement('section');
  popup.className = 'bf-mini comment-combat-profile-panel';
  popup.setAttribute('aria-label','Kampfprofil');
  root.append(popup);
  let hover, hide;
  const clear = () => { clearTimeout(hover); clearTimeout(hide); popup.hidden = true; };
  clear();
  function show(el) {
    const id = el.dataset.bfActor || el.dataset.bfPerson;
    const token = tokenFor(map,id), actor = ctx.actors.get(id);
    const characterId = actor?.sourceCreatureId || actor?.sourceId || id;
    const profile = globalThis.AleriaCombat?.getProfile?.(characterId, { actorId:id, threadId:globalThis.getCurrentCommentThreadId?.() });
    if (!profile || !token || !el.isConnected) return;
    popup.innerHTML = renderMiniCombatProfile(profile,token.name,{ canManage:false, portrait:actor?.portrait });
    popup.hidden = false;
    const host=root.getBoundingClientRect(), rect=el.getBoundingClientRect();
    const right=rect.right-host.left + 5;
    popup.style.left=Math.max(2,right + popup.offsetWidth > host.width ? rect.left-host.left-popup.offsetWidth-7 : right)+'px';
    popup.style.top=Math.max(2,Math.min(rect.top-host.top-10,host.height-popup.offsetHeight-9))+'px';
  }
  const who = '[data-bf-actor],[data-bf-person]';
  for (const type of ['pointerover','focusin']) root.addEventListener(type, e=>{
    if (popup.contains(e.target)) { clearTimeout(hide); return; }
    const el=e.target.closest(who);
    if (!el || el.contains(e.relatedTarget) || e.pointerType==='touch') return;
    clearTimeout(hover); clearTimeout(hide);
    hover=setTimeout(()=>show(el),260);
  });
  for (const type of ['pointerout','focusout']) root.addEventListener(type,e=>{
    const el=e.target.closest(who + ',.bf-mini');
    if (!el || el.contains(e.relatedTarget)) return;
    clearTimeout(hover); clearTimeout(hide);
    hide=setTimeout(clear,170);
  });
  root.addEventListener('pointerdown', e=>{ if (!popup.contains(e.target)) clear(); });
  root.addEventListener('close',clear,{once:true});
  return clear;
}
