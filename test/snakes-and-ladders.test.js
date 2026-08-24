import { describe, it, expect } from 'vitest'
import { meta, initialState, applyMove, publicView, privateView } from '../src/games/snakes-and-ladders.js'

const at = (square, turn = 1, other = 0) => ({
  positions: { 1: turn === 1 ? square : other, 2: turn === 2 ? square : other },
  turn,
  lastMove: null,
  result: null
})

// Math.floor(random() * 6) + 1 === n
const randomFor = (n) => () => (n - 1) / 6 + 1e-9

describe('meta', () => {
  it('seats two players', () => {
    expect(meta.seats).toBe(2)
  })
})

describe('initialState', () => {
  it('starts both players off the board', () => {
    expect(initialState().positions).toEqual({ 1: 0, 2: 0 })
  })

  it('starts with seat 1 to roll', () => {
    expect(initialState().turn).toBe(1)
  })
})

describe('applyMove', () => {
  it('moves the roller by the die face', () => {
    expect(applyMove(initialState(), 1, 'roll', randomFor(2)).positions[1]).toBe(2)
  })

  it('accepts an empty submit as a roll', () => {
    expect(applyMove(initialState(), 1, '', randomFor(3)).positions[1]).toBe(3)
  })

  it('climbs a ladder', () => {
    expect(applyMove(initialState(), 1, 'roll', randomFor(4)).positions[1]).toBe(14)
  })

  it('slides down a snake', () => {
    expect(applyMove(at(10), 1, 'roll', randomFor(6)).positions[1]).toBe(6)
  })

  it('lets the same seat roll again on a 6', () => {
    expect(applyMove(at(2), 1, 'roll', randomFor(6)).turn).toBe(1)
  })

  it('passes the turn after a roll that is not 6', () => {
    expect(applyMove(initialState(), 1, 'roll', randomFor(2)).turn).toBe(2)
  })

  it('stays put when the roll overshoots 100', () => {
    expect(applyMove(at(97), 1, 'roll', randomFor(4)).positions[1]).toBe(97)
  })

  it('wins on an exact landing', () => {
    const state = applyMove(at(97), 1, 'roll', randomFor(3))

    expect(state.positions[1]).toBe(100)
    expect(state.result).toBe('Player 1 wins')
  })

  it('wins by climbing the last ladder', () => {
    expect(applyMove(at(74), 1, 'roll', randomFor(6)).result).toBe('Player 1 wins')
  })

  it('does not grant another roll after a winning 6', () => {
    expect(applyMove(at(94), 1, 'roll', randomFor(6)).lastMove).not.toMatch(/rolls again/)
  })

  it('rejects a roll played out of turn', () => {
    expect(() => applyMove(initialState(), 2, 'roll', randomFor(1))).toThrow('Not your turn')
  })

  it('rejects anything that is not a roll', () => {
    expect(() => applyMove(initialState(), 1, 'e4')).toThrow('Type roll')
  })

  it('leaves the previous state untouched', () => {
    const state = initialState()
    applyMove(state, 1, 'roll', randomFor(2))

    expect(state.positions[1]).toBe(0)
    expect(state.lastMove).toBeNull()
  })
})

describe('publicView', () => {
  it('renders ten ranks of ten squares', () => {
    const { rows } = publicView(initialState())

    expect(rows).toHaveLength(10)
    expect(rows.every((row) => row.length === 10)).toBe(true)
  })

  it('puts 100 at the top left and 1 at the bottom left', () => {
    const { rows } = publicView(initialState())

    expect(rows[0][0]).toBe('100')
    expect(rows[9][0]).toBe('1↑')
  })

  it('marks a ladder and a snake', () => {
    const { rows } = publicView(initialState())

    expect(rows[9][3]).toBe('4↑')
    expect(rows[8][4]).toBe('16↓')
  })

  it('shows a player token on their square', () => {
    expect(publicView(at(2)).rows[9][1]).toBe('2 P1')
  })

  it('never puts a player on a warp they already left', () => {
    const view = publicView(applyMove(initialState(), 1, 'roll', randomFor(4)))

    expect(view.rows[9][3]).toBe('4↑')
    expect(view.p1).toBe(14)
  })

  it('names the player to roll', () => {
    expect(publicView(initialState()).turn_name).toBe('Player 1')
  })
})

describe('privateView', () => {
  it('tells the player which seat they are', () => {
    expect(privateView(initialState(), 2).you).toBe('Player 2')
  })
})
