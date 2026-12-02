import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import gwynthor from '../../Zeitungen/data/schwarzbote-gwynthor/edition.mjs';
import abergwint from '../../Zeitungen/data/schwarzbote-abergwint/edition.mjs';

const almanachUrl = new URL('../AleriaAlmanach.html', import.meta.url);
const readSource = file => readFile(new URL(`../modules/${file}`, import.meta.url), 'utf8');

test('the newspaper template preserves ordered references through page and editor normalization', async () => {
  const sources = await Promise.all(['core/content-safety.js', 'newspaper-edition/newspaper-edition.js',
    'core/app-core.js', 'module-editor/module-editor-templates.js', 'module-editor/module-editor-cast-picker.js',
    'comments/comments-routing.js'].map(readSource));
  const commentPage = runInNewContext(`${sources.join('\n')}
    const raw = { ...createDefaultArchiveNewspaperPage(), enableComments: true,
      newspaper: { publicationIds: [' Schwarzbote-Gwynthor ', 'schwarzbote-abergwint', 'schwarzbote-gwynthor', '../unsicher'] } };
    const sanitized = sanitizeModulePage(JSON.parse(JSON.stringify(raw)));
    const collected = sanitizeModulePage(collectArchiveNewspaperModuleEditorPage(null, {}));
    JSON.stringify({ sanitized, collected, template: getModuleTemplateForPage(sanitized).id,
      hasThread: Boolean(getCommentThreadForPage(sanitized, { id: 'existing', enablePageComments: true }, 0)) });`, {
    window: { addEventListener() {} }, document: { readyState: 'complete' },
    getTrimmedFormValue: () => 'schwarzbote-gwynthor, schwarzbote-abergwint'
  });
  const { sanitized, collected, template, hasThread } = JSON.parse(commentPage);
  const ids = ['schwarzbote-gwynthor', 'schwarzbote-abergwint'];
  assert.equal(template, 'newspaper');
  assert.equal(hasThread, false);
  assert.equal(sanitized.enableComments, false);
  assert.deepEqual(sanitized.newspaper.publicationIds, ids);
  assert.deepEqual(collected.newspaper.publicationIds, ids);
});

test('the Almanach shows the canonical Schwarzbote articles and preserves their reading links', async () => {
  const source = await readSource('newspaper-edition/newspaper-catalog.generated.js');
  const catalog = runInNewContext(`${source}\nARCHIVE_NEWSPAPER_DATA`, {});
  for (const paper of [gwynthor, abergwint]) {
    const issue = catalog[paper.id].issues[0];
    assert.equal(issue.id, paper.issueId);
    assert.deepEqual(Array.from(issue.articles, article => article.id), paper.articles.map(article => article.id));
    await access(new URL(issue.logo, almanachUrl));
    for (const [index, article] of issue.articles.entries()) {
      const expected = paper.articles[index];
      const canonical = await readFile(new URL(`..${expected.bodyPath}`, almanachUrl), 'utf8');
      assert.equal(article.body, canonical.trim());
      assert.equal(article.title, expected.title);
      assert.equal(article.author, paper.authors.find(author => author.id === expected.authorId).name);
      const url = new URL(article.href, almanachUrl);
      assert.equal(url.searchParams.get('zeitung'), paper.id);
      assert.equal(url.searchParams.get('ausgabe'), paper.issueId);
      assert.equal(url.searchParams.get('artikel'), article.id);
    }
  }
  for (const place of ['rhosmere', 'castellbryn']) {
    const entry = catalog[`schwarzbote-${place}`];
    assert.ok(entry.issues.length);
    assert.equal(entry.issues[0].articles.length, 0);
    await access(new URL(entry.issues[0].logo, almanachUrl));
  }
});
