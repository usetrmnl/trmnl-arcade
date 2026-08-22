export const meta = {
  name: 'Snakes and Ladders',
  seats: 2,
  moveLabel: 'Type roll, or just press Play'
}

const GOAL = 100
const SIZE = 10

// Classic 100-square layout. Landing on a key moves you to its value immediately.
const WARPS = {
  1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100,
  16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78
}

export function initialState() {
  return { positions: { 1: 0, 2: 0 }, turn: 1, lastMove: null, result: null }
}

export function applyMove(state, seat, move, random = Math.random) {
  if (state.turn !== seat) throw new Error('Not your turn')

  const command = String(move).trim().toLowerCase()
  if (command !== '' && command !== 'roll' && command !== 'r') {
    throw new Error('Type roll to spin the die')
  }

  const roll = Math.min(6, Math.floor(random() * 6) + 1)
  const from = state.positions[seat]
  const tentative = from + roll
  let dest = from
  let lastMove = `Player ${seat} rolled ${roll}`

  if (tentative > GOAL) {
    lastMove += `, needs exact ${GOAL - from}`
  } else {
    dest = tentative
    const warp = WARPS[dest]
    if (warp) {
      lastMove += `, ${warp > dest ? 'climbed' : 'slid'} ${dest}→${warp}`
      dest = warp
    } else {
      lastMove += ` → ${dest}`
    }
  }

  const won = dest === GOAL
  if (!won && roll === 6) lastMove += ', rolls again'

  return {
    positions: { ...state.positions, [seat]: dest },
    turn: won || roll === 6 ? seat : seat === 1 ? 2 : 1,
    lastMove,
    result: won ? `Player ${seat} wins` : null
  }
}

export function publicView(state) {
  const cells = Array.from({ length: SIZE }, (_, row) =>
    Array.from({ length: SIZE }, (_, col) => cellView(squareAt(row, col), state))
  )
  const where = (n) => (n === 0 ? 'at start' : `on ${n}`)

  return {
    rows: cells.map((row) => row.map((cell) => cell.label)),
    cells,
    turn: state.turn,
    turn_name: `Player ${state.turn}`,
    last_move: state.lastMove,
    result: state.result,
    caption: `P1 ${where(state.positions[1])} · P2 ${where(state.positions[2])}`,
    p1: state.positions[1],
    p2: state.positions[2]
  }
}

export function privateView(state, seat) {
  return { you: `Player ${seat}`, ...publicView(state) }
}

function squareAt(row, col) {
  const fromBottom = SIZE - 1 - row
  const start = fromBottom * SIZE + 1
  const leftToRight = fromBottom % 2 === 0
  return leftToRight ? start + col : start + SIZE - 1 - col
}

function cellView(square, state) {
  const warp = WARPS[square]
  const p1 = state.positions[1] === square
  const p2 = state.positions[2] === square
  const who = [p1 && 'P1', p2 && 'P2'].filter(Boolean).join('')
  let label = String(square)
  if (warp) label += warp > square ? '↑' : '↓'
  if (who) label += ` ${who}`

  return {
    square,
    mark: warp ? (warp > square ? 'ladder' : 'snake') : '',
    dest: warp ?? '',
    p1,
    p2,
    label
  }
}
