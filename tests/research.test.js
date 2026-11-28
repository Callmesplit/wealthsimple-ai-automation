import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildQueries, normalize, validateRecommendations, latestByKey } from '../src/research.js';
// All authors, IDs and metrics below are synthetic test fixtures.
const id = '9999999999999999999';
const fixture = {data:[{id,author_id:'1',text:'Synthetic example',public_metrics:{like_count:0}}],includes:{users:[{id:'1',username:'example_creator',name:'Example Creator'}]}};
test('search configuration uses exact 48-hour lookback', () => {
  const [q] = buildQueries([['example_creator','example_two']], new Date('2026-01-03T12:00:00Z'));
  assert.equal(q.start_time,'2026-01-01T12:00:00Z');
  assert.match(q.query,/-is:reply/);
});
test('normalization preserves long IDs, zero and missing values; deduplicates', () => {
  const rows = normalize([fixture,fixture]);
  assert.equal(rows.length,1); assert.equal(rows[0].tweet_id,id);
  assert.equal(rows[0].likes,0); assert.equal(rows[0].impressions,null);
});
test('validation rejects fabricated links and copies metrics from source', () => {
  const source = normalize([fixture]);
  const valid = {tweet_id:id,original_url:source[0].url,suggested_reply:'Useful context.',likes:999};
  const bad = {...valid,original_url:'https://x.com/example_creator/status/1'};
  const rows = validateRecommendations({recommended_replies:[valid,bad,valid]},source);
  assert.equal(rows.length,1); assert.equal(rows[0].likes,0);
});
test('deduplication keeps latest record', () => {
  assert.deepEqual(latestByKey([{key:'Reply_1',research_date:'2026-01-01',draft:'old'},{key:'Reply_1',research_date:'2026-01-02',draft:'new'}]).map(x=>x.draft),['new']);
});
