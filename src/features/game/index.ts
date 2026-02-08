export {
  generateTrapIndex,
  initCrocodileGame,
  pressTooth,
  isGameOver,
  type CrocodilePlayer,
  type CrocodileState,
} from './lib/crocodile';

export { pickRandomLoser, type Participant } from './lib/random-pick';

export {
  calculateDopamineDistribution,
  type GameParticipant,
  type DopamineResult,
} from './lib/dopamine-distribution';

export { completeGame } from './api/actions';
export { GameSetupForm, type Member } from './ui/game-setup-form';
export { CrocodileBoard } from './ui/crocodile-board';
export { CrocodileGamePage } from './ui/crocodile-game-page';
export { RandomPickBoard } from './ui/random-pick-board';
export { RandomPickGamePage } from './ui/random-pick-game-page';
