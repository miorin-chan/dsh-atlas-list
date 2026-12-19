import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { setImmediate as settle } from 'node:timers/promises'
import vm from 'node:vm'
import { Context } from '@deepseek-ai/cordis'

// Load actual member bundles. Only the DSH UI and session services are fixtures.
function load(id: string, previous?: string) {
  const file = previous ?? new URL(import.meta.resolve(`@miorin/dsh-${id}/client`))
  let mod
  const window = { __ModuleLoader__: { load({ factory }) {
    mod = factory(name => {
      if (name === '@deepseek-ai/dsh-client-ui-primitives') return {
        extractMarkdownPlainText: text => text.split('\n')[0].replace(/^# /, ''),
      }
      if (name === 'react' || name === 'react/jsx-runtime') return { Component: class {} }
      throw Error(`Unexpected dependency ${name}`)
    })
  } } }
  vm.runInNewContext(readFileSync(file, 'utf8'), { window, setInterval, clearInterval, setTimeout, clearTimeout })
  return mod
}

const current = load('activity-hub')
const approval = load('approval-inbox')
const question = load('question-inbox')
const legacy = process.env.DSH_INBOX_BASELINE
const mixed = legacy && load('approval-inbox', join(legacy, 'approval.js'))

function store(initial) {
  const listeners = new Set<() => void>()
  return {
    listeners,
    getSnapshot: () => initial,
    subscribe(fn: () => void) { listeners.add(fn); return () => listeners.delete(fn) },
    publish(next) { initial = next; for (const fn of listeners) fn() },
  }
}

function fixture(t, provider = current) {
  const ctx = new Context()
  const actions: string[] = []
  const slots = new Set<any>()
  const labels = new Map()
  const native = { answer: () => actions.push('answer'), dismiss: () => actions.push('dismiss') }
  const tool = { ...native, sessionId: 'a', kind: 'approval', key: 'a', callId: 'tool', toolName: 'bash', answerable: true }
  const ask = { ...native, ...store({ closed: false, channel: 'rpc' }), sessionId: 'q', kind: 'question',
    key: 'q', questions: [{ id: 'choice', question: 'Choose' }] }
  const plan = { ...native, ...store({ closed: false, channel: 'waterfall' }), sessionId: 'p', kind: 'plan-review',
    key: 'p', questions: [{ question: 'Review', detail: '# Plan', intent: { kind: 'plan-review' } }] }
  const pending = store(new Map([['a', tool], ['q', ask], ['p', plan]]))
  const sessions = store({ byId: {} })
  const locale = store({ active: 'zh', revision: 1 })
  const services = {
    uiSession: { pendingInteractions: pending }, sessions: { list: sessions },
    workspaces: { list: store({ items: [] }) }, uiWorkspace: { openSession: id => actions.push(id) },
    slots: { inject: (_, fn) => fn(), register(opts) { slots.add(opts); return () => slots.delete(opts) } },
    locale: { ...locale,
      register(ns, dict) {
        const stack = labels.get(ns) ?? new Set()
        stack.add(dict); labels.set(ns, stack)
        return () => stack.delete(dict)
      },
      bind: ns => key => [...labels.get(ns)].reverse().find(dict => dict.zh[key])?.zh[key] ?? key,
      resolveText: text => typeof text === 'string' ? text : text.zh ?? text.en ?? '',
    },
  }
  const release = Object.entries(services).map(([name, value]) => ctx.provide(name, value))
  const live = new Map()
  const events: string[][] = []
  let hub, unprovide
  const view = () => hub?.projection.getSnapshot()
  async function toggle(name: string) {
    if (name === 'hub') {
      if (hub) {
        unprovide(); hub.dispose(); hub = undefined
      } else {
        hub = provider.createActivityHub()
        hub.setWide(true)
        hub.projection.subscribe(() => events.push(Array.from(view().rows, row => row.item.subtitle)))
        unprovide = ctx.provide('sidebarActivityHub', hub.api)
      }
    } else if (live.has(name)) {
      await live.get(name).dispose(); live.delete(name)
    } else {
      live.set(name, ctx.plugin({ approval, question, mixed }[name]))
    }
    await settle()
  }
  t.after(async () => {
    for (const plugin of live.values()) await plugin.dispose()
    if (hub) { unprovide(); hub.dispose() }
    for (const stop of release) stop()
    assert.equal(slots.size, 0)
    for (const obj of [sessions, locale, pending, ask, plan]) assert.equal(obj.listeners.size, 0)
  })
  function check(expected: string) {
    for (const rows of events.splice(0)) assert.equal(new Set(rows).size, rows.length, `duplicate in ${rows}`)
    assert.equal(view()?.total ?? 0, expected.length)
    assert.equal(view()?.attentionKeys.length ?? 0, expected.length)
    assert.equal(Array.from(view()?.rows ?? [], row => row.item.subtitle).sort().join(''), expected)
    const composers = [...slots].filter(s => s.name === 'conversation.composer')
    const answering = !!hub && provider === current && live.has('question') && !live.has('mixed')
    const approving = !!hub && (live.has('approval') || live.has('mixed'))
    assert.equal(composers.length, Number(approving) + Number(answering))
    const matches = card => composers.filter(c => c.select({ sessionId: card.sessionId, pendingInteraction: card }) === card)
    assert.equal(matches(ask).length, Number(answering && !ask.getSnapshot().closed))
    assert.equal(matches(plan).length, 0)
    assert.equal(matches(tool).length, Number(approving))
    assert.equal(ask.listeners.size, Number(expected.includes('q')))
    assert.equal(plan.listeners.size, Number(expected.includes('p')))
    assert.deepEqual(actions, [])
  }
  function activate(row) {
    hub.activate(row.sourceId, row.item.id, {
      closePopover() { actions.push('close') }, rowElement: {}, event: { detail: 0, clientX: 0, clientY: 0 },
    }, row.item)
  }
  function open(id: string) {
    const row = view().rows.find(row => row.item.subtitle === id)
    activate(row)
    if (id === 'q' && row.sourceId === 'dsh-question-inbox') {
      assert.equal(row.item.ariaHasPopup, 'dialog')
      assert.equal(view().keepMounted, true)
      assert.ok(view().rows.some(next => next.item.subtitle === id && next.item.active))
      assert.deepEqual(actions, [])
      return
    }
    assert.deepEqual(actions.splice(0), ['close', id])
  }
  return { toggle, check, open, activate, pending, tool, ask, plan, view }
}

function permutations(names: string[]): string[][] {
  return names.length === 0 ? [[]] : names.flatMap(name =>
    permutations(names.filter(n => n !== name)).map(rest => [name, ...rest]))
}

const members = ['hub', 'approval', 'question']
for (const order of permutations(members)) {
  test(`independent inbox switches in order ${order.join(' → ')}`, async t => {
    const f = fixture(t)
    const enabled = new Set<string>()
    for (const name of [...order, ...members, ...members, ...order.reverse()]) {
      await f.toggle(name)
      if (!enabled.delete(name)) enabled.add(name)
      const rows = enabled.has('hub') ? (enabled.has('approval') ? 'a' : '') + (enabled.has('question') ? 'pq' : '') : ''
      f.check(rows)
      if (rows.includes('q')) { f.open('q'); f.open('p') }
    }
  })
}

test('replacement and reconnection cannot redirect clicks on a withdrawn card', async t => {
  const f = fixture(t)
  for (const name of members) await f.toggle(name)
  const oldRow = f.view().rows.find(row => row.item.subtitle === 'q')
  f.ask.publish({ closed: true, channel: 'rpc' })
  f.activate(oldRow)
  assert.equal(f.view().keepMounted, false)
  f.check('ap')
  const next = { ...f.ask, ...store({ closed: false, channel: 'rpc' }) }
  f.pending.publish(new Map([['q', next]]))
  f.activate(oldRow)
  assert.equal(f.view().total, 1)
  f.open('q')
  await f.toggle('hub')
  assert.equal(next.listeners.size, 0)
  await f.toggle('hub')
  f.activate(oldRow)
  assert.equal(f.view().keepMounted, false)
  f.open('q')
  f.pending.publish(new Map())
  f.check('')
  assert.equal(next.listeners.size, 0)
})

if (legacy) {
  test('handoff drops an open approval without making a decision or reopening it', async t => {
    const f = fixture(t)
    for (const name of members) await f.toggle(name)
    const oldRow = f.view().rows.find(row => row.item.subtitle === 'a')
    f.activate(oldRow)
    assert.equal(f.view().keepMounted, true)
    for (let cycle = 0; cycle < 3; ++cycle) {
      const revision = f.view().attentionRevision
      await f.toggle('mixed')
      f.check('apq')
      assert.equal(f.view().keepMounted, false)
      await f.toggle('mixed')
      f.activate(oldRow)
      assert.equal(f.view().attentionRevision, revision)
      assert.equal(f.view().keepMounted, false)
      f.check('apq')
    }
  })

  for (const order of permutations([...members, 'mixed'])) {
    test(`mixed client compatibility in order ${order.join(' → ')}`, async t => {
      const f = fixture(t)
      for (const name of order) await f.toggle(name)
      f.check('apq')
      assert.ok(f.view().rows.every(row => row.sourceId === 'dsh-approval-inbox'))
      f.open('q'); f.open('p')
      await f.toggle('mixed'); f.check('apq')
      f.open('q'); f.open('p')
      await f.toggle('mixed'); f.check('apq')
      assert.equal(f.view().keepMounted, false)
      await f.toggle('question'); f.check('apq')
      await f.toggle('mixed'); f.check('a')
      await f.toggle('question'); f.check('apq')
    })
  }
  const oldHub = load('activity-hub', join(legacy, 'hub.js'))
  for (const owner of ['mixed', 'approval']) {
    test(`previous hub with ${owner} keeps the new question source inactive`, async t => {
      const f = fixture(t, oldHub)
      for (const name of ['question', 'hub', owner]) await f.toggle(name)
      f.check(owner === 'mixed' ? 'apq' : 'a')
      await f.toggle(owner); f.check('')
    })
  }
}
