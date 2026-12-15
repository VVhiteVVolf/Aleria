import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Script} from 'node:vm';
test('Die einzelne HTML-Datei enthält alle Laufzeitressourcen und syntaktisch gültiges JavaScript',async()=>{
  const html=await readFile(new URL('../Ideenwerk.html',import.meta.url),'utf8');
  assert.equal([...html.matchAll(/<script\b/g)].length,1);
  const script=html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];assert.ok(script);
  assert.doesNotThrow(()=>new Script(script));
  assert.ok(!/<script[^>]+src=/.test(html));assert.ok(!/<link[^>]+stylesheet/.test(html));
  assert.ok(!/<(?:img|script)[^>]+src="(?:https?:|\.\/)/.test(html));
  assert.equal([...html.matchAll(/<style>/g)].length,5);
  assert.match(html,/data:image\/svg\+xml;base64,/);
  assert.ok(!/from\s+['"]\.\.?\//.test(script));
});

test('Handbuch-Rahmen, Tasten, Icons und Schriften funktionieren ohne Projektserver',async()=>{
  const html=await readFile(new URL('../Ideenwerk.html',import.meta.url),'utf8');
  const styles=[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(([,css])=>css).join('\n');
  assert.ok(!styles.includes('@import'),'Die Einzeldatei darf keine Stylesheets nachladen.');
  const resources=styles.replace(/initial-value:\s*url\(""\);/g,'');
  assert.ok(!/url\((?!["']?data:)/.test(resources),'Alle lokalen CSS-Ressourcen müssen eingebettet sein.');
  for(const name of ['frame-image','button-image','button-dark-image','key-light-image','icon-book']){
    assert.ok(styles.includes('--hb-'+name+': url("data:image/'),name);
  }
  assert.ok(styles.includes('data:font/woff2;base64,'));
});
