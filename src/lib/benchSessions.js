// Benches that someone worked on, by task id. They last while the site is open.
export const sessions = new Map()

// A bench on which nobody has typed anything yet.
export const benchWith = (net) => ({ net, pings: [], consoles: {} })
