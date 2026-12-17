import test from 'node:test'
import assert from 'node:assert/strict'
import { splitName, validate, createFile } from '../src/files.ts'

const settings = { name: '기말_진짜최종', extension: 'pdf', size: '50', unit: 'KB' }

test('preserves pasted extensions and dots in a name', () => {
  const pasted = splitName('중간.발표.PPTX')
  assert.equal(validate({ ...settings, ...pasted }).filename, '중간.발표.PPTX')
  assert.deepEqual(splitName('report'), {name: 'report'})
})

test('rejects unsafe names', () => {
  for (const name of [' ', '..', 'a/b', 'c:foo', 'nul', '가'.repeat(81)])
    assert.ok(validate({ ...settings, name }).nameError)
})

test('rejects invalid sizes before allocating', () => {
  for (const size of ['', '-1', '0', 'NaN', '1e8', '1.2.3', '101'])
    assert.ok(validate({ ...settings, size, unit: 'MB' }).sizeError)
  assert.ok(validate({ ...settings, size:'1.2', unit:'B' }).sizeError)
  assert.equal(validate({ ...settings, size:'100', unit:'MB' }).sizeError, '')
  for (const bytes of [0, 1.2, Infinity, 104857601]) assert.throws(() => createFile(bytes), RangeError)
})

test('creates the requested byte count across chunk boundaries', async () => {
  assert.equal(validate(settings).bytes, 51200)
  assert.equal(validate({ ...settings, size: '2.5', unit: 'MB' }).bytes, 2621440)
  for (const size of [1, 2, 3, 51200, 65534, 65535, 65536, 2621440])
    assert.equal(createFile(size).size, size)
  assert.match(await createFile(300).text(), /^[가-힣]{100}$/)
})
