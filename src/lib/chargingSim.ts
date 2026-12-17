// ── Charging session simulator (OCPP 1.6J flavoured) ─────────────────────────
// Pure state + reducer behind the Live demo. Simulates one DC charger talking
// OCPP 1.6J to a central server (CSMS), and the driver app watching it over its
// own WebSocket. Time is compressed: each tick = TICK_SIM_SECONDS of charging.
//
// Connector states follow the spec: Available → Preparing → Charging →
// Finishing → Available. A "connection drop" cuts only the app's link: the
// charger keeps charging and reporting to the server; on reconnect the app
// reconciles from the server instead of losing or duplicating the session.

export type ConnectorStatus = 'Available' | 'Preparing' | 'Charging' | 'Finishing'
export type Target = 'energy' | 'spend' | 'wallet'

export const TARIFF_AED_PER_KWH = 1.2 // demo tariff
export const WALLET_AED = 35
export const ENERGY_TARGET_KWH = 10
export const SPEND_TARGET_AED = 20
export const MAX_POWER_KW = 60
export const TICK_MS = 400
export const TICK_SIM_SECONDS = 30

export type LogEntry = {
  id: number
  /** Sim clock, e.g. "00:04:30" */
  at: string
  /** cp→ = charger to server, ←cs = server to charger, app = driver app link */
  dir: 'cp→' | '←cs' | 'app'
  text: string
}

export type SimState = {
  status: ConnectorStatus
  target: Target
  /** Energy delivered as the server knows it (charger reports never stop). */
  energyKwh: number
  powerKw: number
  simSeconds: number
  transactionId: number | null
  /** What the app currently shows; frozen while its link is down. */
  appEnergyKwh: number
  appPowerKw: number
  appOnline: boolean
  /** Ticks left until the app reconnects (when offline). */
  reconnectIn: number
  reconciled: boolean
  receipt: { kwh: number; aed: number; minutes: number; reason: string } | null
  log: LogEntry[]
  seq: number
  msgId: number
}

export const initialSim = (target: Target = 'energy'): SimState => ({
  status: 'Available',
  target,
  energyKwh: 0,
  powerKw: 0,
  simSeconds: 0,
  transactionId: null,
  appEnergyKwh: 0,
  appPowerKw: 0,
  appOnline: true,
  reconnectIn: 0,
  reconciled: false,
  receipt: null,
  log: [],
  seq: 0,
  msgId: 100,
})

/** kWh at which the session should stop for the chosen target. */
export function targetKwh(target: Target): number {
  if (target === 'energy') return ENERGY_TARGET_KWH
  if (target === 'spend') return SPEND_TARGET_AED / TARIFF_AED_PER_KWH
  return WALLET_AED / TARIFF_AED_PER_KWH
}

export const costAed = (kwh: number) => kwh * TARIFF_AED_PER_KWH

const clock = (s: number) => {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  return [h, m, sec].map((n) => String(n).padStart(2, '0')).join(':')
}

const MAX_LOG = 60

function push(state: SimState, dir: LogEntry['dir'], text: string): SimState {
  const entry = { id: state.seq + 1, at: clock(state.simSeconds), dir, text }
  return { ...state, seq: state.seq + 1, log: [...state.log, entry].slice(-MAX_LOG) }
}

function call(state: SimState, dir: LogEntry['dir'], action: string, payload: object): SimState {
  const id = state.msgId + 1
  return push({ ...state, msgId: id }, dir, `[2,"${id}","${action}",${JSON.stringify(payload)}]`)
}

function result(state: SimState, dir: LogEntry['dir'], payload: object): SimState {
  return push(state, dir, `[3,"${state.msgId}",${JSON.stringify(payload)}]`)
}

export type SimAction =
  | { type: 'setTarget'; target: Target }
  | { type: 'start' }
  | { type: 'beginCharging' }
  | { type: 'tick' }
  | { type: 'stop'; reason: 'Remote' | 'Target' }
  | { type: 'finish' }
  | { type: 'drop' }
  | { type: 'reset' }

export function simReducer(state: SimState, action: SimAction): SimState {
  switch (action.type) {
    case 'setTarget':
      return state.status === 'Available' ? { ...state, target: action.target } : state

    case 'start': {
      if (state.status !== 'Available') return state
      let s: SimState = { ...initialSim(state.target), seq: state.seq, msgId: state.msgId, log: state.log }
      s = push(s, 'app', `Start requested · target ${describeTarget(s.target)}`)
      s = call({ ...s, status: 'Preparing' }, 'cp→', 'StatusNotification', { connectorId: 1, errorCode: 'NoError', status: 'Preparing' })
      return s
    }

    case 'beginCharging': {
      if (state.status !== 'Preparing') return state
      const tx = 4800 + Math.floor(Math.random() * 199)
      let s = call(state, 'cp→', 'StartTransaction', { connectorId: 1, idTag: 'APP-7F3A', meterStart: 0 })
      s = result(s, '←cs', { transactionId: tx, idTagInfo: { status: 'Accepted' } })
      s = call({ ...s, status: 'Charging', transactionId: tx }, 'cp→', 'StatusNotification', { connectorId: 1, errorCode: 'NoError', status: 'Charging' })
      return s
    }

    case 'tick': {
      if (state.status !== 'Charging') return state
      const simSeconds = state.simSeconds + TICK_SIM_SECONDS
      // Ramp up over the first minute, small jitter, taper in the last 10%.
      const goal = targetKwh(state.target)
      const ramp = Math.min(1, simSeconds / 60)
      const taper = state.energyKwh > goal * 0.9 ? 0.6 : 1
      const powerKw = +(MAX_POWER_KW * ramp * taper * (0.96 + Math.random() * 0.04)).toFixed(1)
      const energyKwh = Math.min(goal, state.energyKwh + (powerKw * TICK_SIM_SECONDS) / 3600)

      let s: SimState = { ...state, simSeconds, powerKw, energyKwh }
      const tickNo = simSeconds / TICK_SIM_SECONDS
      if (tickNo % 2 === 0) {
        s = call(s, 'cp→', 'MeterValues', {
          connectorId: 1,
          transactionId: s.transactionId,
          kWh: +energyKwh.toFixed(2),
          kW: powerKw,
        })
      }
      if (tickNo % 9 === 0) s = call(s, 'cp→', 'Heartbeat', {})

      // App link: live values when online; count down to reconnect when not.
      if (s.appOnline) {
        s = { ...s, appEnergyKwh: energyKwh, appPowerKw: powerKw }
      } else if (s.reconnectIn <= 1) {
        s = push(s, 'app', `Reconnected · GET /sessions/${s.transactionId} → state reconciled (${energyKwh.toFixed(2)} kWh)`)
        s = { ...s, appOnline: true, reconnectIn: 0, reconciled: true, appEnergyKwh: energyKwh, appPowerKw: powerKw }
      } else {
        s = { ...s, reconnectIn: s.reconnectIn - 1 }
      }
      return s
    }

    case 'stop': {
      if (state.status !== 'Charging') return state
      let s = state
      s = call(s, '←cs', 'RemoteStopTransaction', { transactionId: s.transactionId })
      s = result(s, 'cp→', { status: 'Accepted' })
      s = call({ ...s, status: 'Finishing', powerKw: 0, appPowerKw: 0 }, 'cp→', 'StatusNotification', { connectorId: 1, errorCode: 'NoError', status: 'Finishing' })
      s = call(s, 'cp→', 'StopTransaction', {
        transactionId: s.transactionId,
        meterStop: Math.round(s.energyKwh * 1000),
        reason: 'Remote',
      })
      // App always ends on the server's final numbers.
      const why = action.reason === 'Target' ? `${describeTarget(s.target)} reached` : 'Stopped by driver'
      return {
        ...s,
        appOnline: true,
        appEnergyKwh: s.energyKwh,
        receipt: { kwh: s.energyKwh, aed: costAed(s.energyKwh), minutes: Math.round(s.simSeconds / 60), reason: why },
      }
    }

    case 'finish': {
      if (state.status !== 'Finishing') return state
      return call({ ...state, status: 'Available', transactionId: null }, 'cp→', 'StatusNotification', { connectorId: 1, errorCode: 'NoError', status: 'Available' })
    }

    case 'drop': {
      if (state.status !== 'Charging' || !state.appOnline) return state
      const s = push(state, 'app', 'WebSocket closed (1006) · retrying… charger keeps charging')
      return { ...s, appOnline: false, reconnectIn: 6, reconciled: false }
    }

    case 'reset':
      return { ...initialSim(state.target), seq: state.seq, msgId: state.msgId, log: state.log }
  }
}

export function describeTarget(t: Target): string {
  if (t === 'energy') return `${ENERGY_TARGET_KWH} kWh`
  if (t === 'spend') return `AED ${SPEND_TARGET_AED}`
  return `wallet AED ${WALLET_AED}`
}
