// The tabs of the terminal window: one for each device whose command line is open.
// `asked` goes up each time a tab is asked for, so that it gets the keyboard again.
export const NO_TERMINALS = { tabs: [], active: null, minimized: false, asked: 0 }

export const openTab = ({ tabs, asked }, id) => ({
  tabs: tabs.includes(id) ? tabs : [...tabs, id],
  active: id,
  minimized: false,
  asked: asked + 1,
})

export function closeTab(state, id) {
  const tabs = state.tabs.filter((t) => t !== id)
  const next = tabs[Math.min(state.tabs.indexOf(id), tabs.length - 1)] ?? null
  return { ...state, tabs, active: state.active === id ? next : state.active, asked: state.asked + 1 }
}

// Without the devices that were removed. → { tabs, active }
export function shownTabs({ tabs, active }, devices) {
  const left = tabs.filter((id) => devices.some((d) => d.id === id))
  return { tabs: left, active: left.includes(active) ? active : left.at(-1) }
}
