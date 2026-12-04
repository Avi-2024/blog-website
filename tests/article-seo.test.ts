import assert from 'node:assert/strict';
import test from 'node:test';
import { prepareArticleHtml } from '../src/lib/editorial';

test('prepareArticleHtml extracts TOC anchors, FAQ pairs, and word count safely', () => {
  const sample = `
    <p>Intro text for RAG cost.</p>
    <h2>Cost Comparison</h2>
    <p>Table details here.</p>
    <h2>Cost Comparison</h2>
    <p>Duplicate heading gets unique id.</p>
    <h2>Frequently Asked Questions</h2>
    <h3>Is pgvector cheaper?</h3>
    <p>Yes, under 2M vectors on existing Postgres.</p>
    <h3>Does this strip scripts?</h3>
    <p>Always.<script>alert(1)</script></p>
  `;
  const res = prepareArticleHtml(sample);
  assert.equal(res.toc.length, 3);
  assert.equal(res.toc[0].id, 'cost-comparison');
  assert.equal(res.toc[1].id, 'cost-comparison-2');
  assert.equal(res.toc[2].id, 'frequently-asked-questions');
  assert.equal(res.faqs.length, 2);
  assert.deepEqual(res.faqs[0], {
    question: 'Is pgvector cheaper?',
    answer: 'Yes, under 2M vectors on existing Postgres.',
  });
  assert.equal(res.faqs[1].answer, 'Always.');
  assert.equal(res.html.includes('<script>'), false);
  assert.ok(res.wordCount > 15);
});
