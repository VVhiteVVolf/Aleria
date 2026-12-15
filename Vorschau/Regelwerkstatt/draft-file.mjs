import { freshId, newEntry, phases, title, types } from './entries.mjs';
import { normalizeEffect } from './effects.mjs';
import { normalizeRules } from './rules.mjs';

export const format = 'aleria.preparation.rules';
export const version = 1;
export const fileLimit = 32 * 1024 * 1024;
const invalid = () => new Error('Die Datei enthält unvollständige oder ungültige Regelentwürfe.');
const object = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const isKey = s => typeof s === 'string' && /^[a-z0-9_:.-]{1,160}$/i.test(s);

// Only take typed fields that belong to this version. Never patch imported keys into an object.
function checkedFields(input, normalized) {
  if (!object(input)) throw invalid();
  for (const [field,value] of Object.entries(input)) {
    if (!Object.hasOwn(normalized,field) || normalized[field] !== value ||
        !['boolean','string'].includes(typeof value)) throw invalid();
  }
  return normalized;
}
function decodeEntry(input) {
  if (!object(input) || !isKey(input.id) || !isKey(input.kind) || !Object.hasOwn(types,input.kind)
    || !isKey(input.phase) || !Object.hasOwn(phases,input.phase) || !Array.isArray(input.effects)) throw invalid();
  const result = newEntry(input.kind);
  for (const [key,value] of Object.entries(input)) {
    if (key === 'rules' || key === 'effects') continue;
    if (!Object.hasOwn(result,key) || typeof value !== 'string') throw invalid();
    result[key] = value;
  }
  if (result.iconId && !isKey(result.iconId)) throw invalid();
  result.rules = checkedFields(input.rules, normalizeRules(input.rules, input.kind));
  result.effects = input.effects.map(effect => {
    if (!object(effect) || !isKey(effect.type)) throw invalid();
    return checkedFields(effect,normalizeEffect(effect));
  });
  return result;
}

export function encodeEntries(drafts, pretty=false) {
  return JSON.stringify({format, version, drafts}, null, pretty ? 2 : 0);
}
export function decodeEntries(text) {
  let payload;
  try { payload = JSON.parse(text.replace(/^\uFEFF/,'')); }
  catch { throw new Error('Die Datei ist kein lesbares JSON.'); }
  if (payload?.format !== format) throw new Error('Wähle einen JSON-Export aus der Aleria-Regelwerkstatt.');
  if (payload.version !== version) throw new Error('Diese Version der Regelmappe wird hier noch nicht unterstützt.');
  if (!Array.isArray(payload.drafts)) throw invalid();
  const drafts=payload.drafts.map(decodeEntry);
  if (new Set(drafts.map(d=>d.id)).size!==drafts.length) throw invalid();
  return drafts;
}

// A changed draft with an existing ID becomes a separate copy. Identical versions are skipped.
export function planImport(current, incoming) {
  const byId = new Map(current.map(d=>[d.id,d]));
  const additions=[];
  let copies=0, identical=0;
  for (const draft of incoming) {
    const existing = byId.get(draft.id);
    if (!existing) additions.push(draft);
    else if (JSON.stringify(existing) === JSON.stringify(draft)) identical++;
    else {
      additions.push({...draft, id:freshId(), name:title(draft)+' (Import)'});
      copies++;
    }
  }
  return {additions, copies, identical};
}
export function downloadEntries(entries,single=false) {
  const name=single ? title(entries[0]).replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,90) : 'Regelmappe';
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([encodeEntries(entries,true)],{type:'application/json'}));
  link.download='Aleria-'+name+'.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
