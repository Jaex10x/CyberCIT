import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MIN_HEIGHT, MIN_WIDTH, firstBox, fitBox, moveBox, resizeBox } from '../src/lib/windowBox.js'
import { NO_TERMINALS, closeTab, openTab, shownTabs } from '../src/lib/terminals.js'

const VIEW = { width: 1400, height: 900 }
const BOX = { x: 200, y: 100, width: 800, height: 400 }

test('a device gets one tab, however often it is opened', () => {
  const once = openTab(NO_TERMINALS, 'PC1')
  const both = openTab(once, 'PC2')
  assert.deepEqual(both.tabs, ['PC1', 'PC2'])
  const again = openTab({ ...both, minimized: true }, 'PC1')
  assert.deepEqual(again.tabs, ['PC1', 'PC2'])
  assert.equal(again.active, 'PC1')
  assert.equal(again.minimized, false)
  assert.notEqual(again.asked, both.asked) // so that the command line gets the keyboard again
})

test('closing a tab shows its neighbor, and closing another one changes nothing on screen', () => {
  const all = ['PC1', 'PC2', 'PC3'].reduce(openTab, NO_TERMINALS)
  assert.equal(closeTab(all, 'PC3').active, 'PC2')
  assert.equal(closeTab({ ...all, active: 'PC1' }, 'PC1').active, 'PC2')
  assert.equal(closeTab(all, 'PC1').active, 'PC3')
  assert.deepEqual(closeTab(openTab(NO_TERMINALS, 'PC1'), 'PC1').tabs, [])
})

test('a device that is gone has no tab', () => {
  const both = ['PC1', 'PC2'].reduce(openTab, NO_TERMINALS)
  assert.deepEqual(shownTabs(both, [{ id: 'PC1' }]), { tabs: ['PC1'], active: 'PC1' })
  assert.deepEqual(shownTabs(both, []), { tabs: [], active: undefined })
})

test('the window opens inside the screen, on a phone too', () => {
  for (const view of [VIEW, { width: 390, height: 844 }, { width: 320, height: 480 }]) {
    const box = firstBox(view)
    assert.deepEqual(fitBox(box, view), box)
  }
})

test('a window that is dragged stays on the screen', () => {
  assert.deepEqual(moveBox(BOX, 50, -20, VIEW), { ...BOX, x: 250, y: 80 })
  assert.deepEqual(moveBox(BOX, -9999, -9999, VIEW), { ...BOX, x: 0, y: 0 })
  assert.deepEqual(moveBox(BOX, 9999, 9999, VIEW), { ...BOX, x: 600, y: 500 })
})

test('each edge moves by itself, and the opposite edge stays', () => {
  assert.deepEqual(resizeBox(BOX, 'e', 100, 50, VIEW), { ...BOX, width: 900 })
  assert.deepEqual(resizeBox(BOX, 'nw', 40, 30, VIEW), { x: 240, y: 130, width: 760, height: 370 })
  const small = resizeBox(BOX, 'nw', 9999, 9999, VIEW)
  assert.deepEqual(small, { x: 1000 - MIN_WIDTH, y: 500 - MIN_HEIGHT, width: MIN_WIDTH, height: MIN_HEIGHT })
  assert.deepEqual(resizeBox(BOX, 'nw', -9999, -9999, VIEW), { x: 0, y: 0, width: 1000, height: 500 })
  assert.deepEqual(resizeBox(BOX, 'se', 9999, 9999, VIEW), { ...BOX, width: 1200, height: 800 })
})

test('a smaller browser window pulls the terminal back in', () => {
  assert.deepEqual(fitBox(BOX, { width: 700, height: 450 }), { x: 0, y: 50, width: 700, height: 400 })
})
