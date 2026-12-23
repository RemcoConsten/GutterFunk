// The regulars. They live in the game, not in the database, so a board is never empty. They never take a rank from a real player.
export const RIVALS = ['KEVIN', 'GRANDMA HOOK', 'DJ BUTTERFINGERS', 'DUKE OF DUCK', 'OIL SLICK RICK', 'LADY SEVEN-TEN', 'SIR SPINS-A-LOT', 'THE LANDLORD'];
export const HOUSE = [
  ['THE LANDLORD', 236, 'Raised the rent after frame ten'],
  ['SIR SPINS-A-LOT', 213, 'Still dizzy from Tuesday'],
  ['LADY SEVEN-TEN', 190, 'Splits the pins and the bill'],
  ['OIL SLICK RICK', 172, 'Blames the oil. It is his oil'],
  ['DUKE OF DUCK', 150, 'Rules over one small pond'],
  ['DJ BUTTERFINGERS', 126, 'Dropped the ball, then the beat'],
  ['GRANDMA HOOK', 104, 'Bowled this between two naps'],
  ['KEVIN', 83, 'Brought snacks. Forgot to aim'],
  ['THE CHAIR', 0, 'was in the way']
].map(([name, score, note]) => Object.freeze({ house: true, name, score, note, rank: null, rival: null, me: false }));
