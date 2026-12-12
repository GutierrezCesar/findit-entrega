import test from 'node:test'
import assert from 'node:assert/strict'
import { consultaCatalogo } from './catalogService.js'

test('the catalog service keeps findit_catalog as the source and stable date ordering', () => {
  const calls = []
  const query = {
    order(column, options) { calls.push(['order', column, options]); return this },
  }
  const client = {
    rpc(name) { calls.push(['rpc', name]); return query },
  }

  assert.equal(consultaCatalogo(client), query)
  assert.deepEqual(calls, [
    ['rpc', 'findit_catalog'],
    ['order', 'incident_date', { ascending: false }],
    ['order', 'id', undefined],
  ])
})
