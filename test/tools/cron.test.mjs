import assert from 'node:assert/strict'
import { test } from 'node:test'

import { describeCron, nextRuns } from '../../src/tools/cron.js'

test('cron descriptions and next runs', () => {
  assert.equal(describeCron('0 9 * * 1-5'), '在 09:00，在星期一至星期五')
  assert.equal(describeCron('*/15 * * * *'), '每 15 分钟')
  assert.equal(describeCron('@hourly'), '每小时整点')
  assert.equal(describeCron('30 8,12,18 * * *'), '在 08:30、12:30、18:30')
  assert.equal(describeCron('0 0 1 JAN,JUL *'), '在 00:00，每月的第 1 日，在一月、七月')
  assert.equal(describeCron('0 12 * * SUN'), '在 12:00，在星期日')
  assert.equal(describeCron('0 12 * * 7'), '在 12:00，在星期日')
  assert.throws(() => describeCron('* * * *'), /五个字段/)
  assert.throws(() => describeCron('61 * * * *'), /分钟应在 0–59/)
  assert.throws(() => describeCron('0 0 * * * *'), /六个字段/)

  const from = new Date(2026, 9, 31, 16, 7) // Saturday 31 October 2026, local time
  const weekday = nextRuns('0 9 * * 1-5', from, 3).map((d) => [d.getDate(), d.getHours(), d.getMinutes()])
  assert.deepEqual(weekday, [[2, 9, 0], [3, 9, 0], [4, 9, 0]])
  const quarter = nextRuns('*/15 * * * *', from, 2).map((d) => d.getMinutes())
  assert.deepEqual(quarter, [15, 30])
  // Both day fields restricted: either matches (the 1st, or any Friday).
  const either = nextRuns('0 0 1 * 5', from, 3).map((d) => [d.getMonth(), d.getDate()])
  assert.deepEqual(either, [[10, 1], [10, 6], [10, 13]])
  const leap = nextRuns('0 0 29 2 *', from, 1)[0]
  assert.equal(leap.getFullYear(), 2028)
})
