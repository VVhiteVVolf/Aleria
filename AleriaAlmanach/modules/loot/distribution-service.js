import { createInventoryTransactionSubmission } from '../inventory-transactions/inventory-transaction-submission.js';

export async function distributionService(entryId) {
  const backend = await globalThis.getCommentBackend?.({timeoutMs:1500});
  if (!backend?.sceneLootDistribution) throw Error('Für die Beuteverteilung ist eine Verbindung zum Spielstand erforderlich.');
  const uid = globalThis._fbAuth?.getAccess?.()?.uid;
  if (!uid) throw Error('Bitte zuerst anmelden.');
  const send = request => backend.sceneLootDistribution(request,uid);
  const submission = createInventoryTransactionSubmission(send,{
    namespace:'aleria:loot:v1',requirePersistence:true,
    validateRequest:r=>r.action==='distribute-loot' && Array.isArray(r.lines) && r.lines.length > 0,
    storageError:()=>Error('Diese Verteilung kann nicht sicher im Sitzungsspeicher aufbewahrt werden.'),
    identityError:()=>Error('Bitte zuerst zur vorherigen Anmeldung zurückkehren.'),
    pendingError:()=>Error('Bitte die letzte Verteilung prüfen.'),
    runningError:()=>Error('Die Verteilung wird bereits gebucht.'),
    emptyError:()=>Error('Keine offene Buchung.')
  });
  submission.bindPersistence({storage:sessionStorage,uid,threadId:entryId});
  return {
    async list() {
      const {rows,participants,warnings,canReveal} = await send({entryId,action:'list-loot'});
      // Older backends returned hidden items and warnings to every account.
      // Never pass these on to a distribution plan without an explicit grant.
      return {
        canReveal: canReveal === true,
        rows: canReveal === true ? rows : rows.filter(row => row.seen === true),
        warnings: typeof canReveal === 'boolean' ? warnings : [],
        participants
      };
    },
    pending:submission.pending,
    async commit(lines) {
      if (entryId !== globalThis.getCurrentCommentThreadId?.()) throw Error('Die Szene hat gewechselt. Bitte neu öffnen.');
      return submission.pending() ? submission.retry() : submission.submit({entryId,action:'distribute-loot',lines});
    },
    async update(result) {
      const tasks = [];
      if (entryId === globalThis.getCurrentCommentThreadId?.()) tasks.push(globalThis.loadCommentsIntoPage?.(entryId,true,{page:'last'}));
      if (backend.loadCharacters) tasks.push(backend.loadCharacters({ids:result.changedCharacters || result.recipients,fromServer:true,throwOnError:true}).then(records=>{
        for (const record of records) document.dispatchEvent(new CustomEvent('aleria:character-saved',{detail:{record}}));
      }));
      await Promise.all(tasks);
    }
  };
}
