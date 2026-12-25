// Werewolf copy. Same shape as wolf-text.js; written the way English speakers actually run the game.

export const WOLF_ROLES = {
  wolf: { name: 'Werewolf', job: 'Every night, pick one player to take out with your pack.', tip: "By day, play innocent. Don't rush to defend your packmates or you'll go down together." },
  king: { name: 'Alpha Wolf', job: "You're a werewolf. If you're voted out or shot, you take someone with you.", tip: "Getting voted out isn't so bad. Take whoever smells like the Seer." },
  white: { name: 'White Wolf', job: "You're a werewolf. By day you can reveal yourself and drag someone out with you.", tip: "Night falls right after, so save it for a vote you're about to lose." },
  villager: { name: 'Villager', job: 'No powers. Listen hard and find the wolves.', tip: 'Your vote is your weapon. Watch for stories that keep changing.' },
  seer: { name: 'Seer', job: 'Every night, check one player: wolf or not.', tip: 'Found a wolf? Say so. Just know a wolf may claim to be you.' },
  witch: { name: 'Witch', job: 'One potion saves, one poisons. You get one of each.', tip: 'Most witches save on night one. Keep the poison until you feel sure.' },
  hunter: { name: 'Hunter', job: "When you go out, you can take one shot and bring someone with you.", tip: "Keep it quiet. If you're not sure, don't shoot." },
  guard: { name: 'Guard', job: "Protect one player a night. You can't pick the same one twice in a row.", tip: 'You can guard yourself. A Seer who has come out needs you most.' },
  idiot: { name: 'Village Idiot', job: 'If they vote you out, flip your card and stay. You just lose your vote.', tip: "Once you've flipped, everyone knows you're good. Speak up." },
  knight: { name: 'Knight', job: "Challenge one player by day. If they're a wolf, they're out. If not, you are.", tip: 'You only get one duel. Let your top suspect talk first.' },
};

export const WOLF_SCRIPT = {
  dusk: 'Night falls. Everyone, close your eyes.',
  guard: { ask: 'Guard, open your eyes. Who are you protecting?', end: 'Guard, close your eyes.' },
  wolf: { ask: "Werewolves, open your eyes. Who's it going to be?", end: 'Werewolves, close your eyes.' },
  witch: { ask: 'Witch, open your eyes. This one went down. Save them? Poison anyone?', end: 'Witch, close your eyes.' },
  seer: { ask: 'Seer, open your eyes. Who do you want to check?', end: 'Seer, close your eyes.' },
  wake: 'Morning. Everyone, open your eyes.',
};

export const WOLF_TALK = [
  'Say which side you are on. Wolves will say "good" too, so give a reason.',
  "Name someone you suspect and why. Maybe they dodged a question, or their vote didn't add up.",
  'Name someone you trust, and why.',
  "Finish with who you're voting for. Being wrong is fine. Saying nothing looks the most guilty.",
];

export const WOLF_WORDS = [
  { word: 'Red check', mean: 'A player the Seer checked and found to be a wolf.' },
  { word: 'Green check', mean: 'A player the Seer checked and found to be good.' },
  { word: 'Witch save', mean: 'Someone the Witch saved. Probably good.' },
  { word: 'Claim', mean: 'Saying out loud what role you are. A wolf doing it is a fake claim.' },
  { word: 'Power role', mean: 'Anyone good with a power: Seer, Witch, Hunter and so on.' },
  { word: 'Night kill', mean: "The wolves' pick. They can hit one of their own, or skip it to confuse people." },
  { word: 'Bandwagon', mean: 'Everyone agreeing to vote the same way.' },
  { word: 'Quiet night', mean: 'Nobody went down last night.' },
];

export const WOLF_PRESETS = [
  { count: 9, name: 'Classic nine', wolves: 3, roles: ['seer', 'witch', 'hunter'] },
  { count: 10, name: 'Classic ten', wolves: 3, roles: ['seer', 'witch', 'hunter', 'idiot'] },
  { count: 12, name: 'Classic twelve', wolves: 4, roles: ['seer', 'witch', 'hunter', 'idiot'] },
  { count: 12, name: 'Alpha and Guard', wolves: 3, roles: ['king', 'seer', 'witch', 'hunter', 'guard'] },
  { count: 12, name: 'White Wolf and Knight', wolves: 3, roles: ['white', 'seer', 'witch', 'guard', 'knight'] },
];

export const WOLF_OPTIONS = [
  { key: 'side', name: 'Wolves win when', needs: [], options: [
    { value: true, label: 'One side is gone', note: 'Every villager is out, or every power role is out.' },
    { value: false, label: 'Everyone is gone', note: 'All the good players have to be out.' },
  ] },
  { key: 'sheriff', name: 'Sheriff', needs: [], options: [
    { value: false, label: 'No', note: 'Every vote counts the same.' },
    { value: true, label: 'Yes', note: 'Elect one on day one. The sheriff speaks last and gets a vote and a half.' },
  ] },
  { key: 'open', name: 'Show roles when out', needs: [], options: [
    { value: false, label: 'Hide', note: "If you're out, keep it to yourself until the end." },
    { value: true, label: 'Show', note: 'Roles come out right away. A bit easier on the good side.' },
  ] },
  { key: 'words', name: 'Last words', needs: [], options: [
    { value: 'first', label: 'Night 1 + days', note: 'If you go down on night one or get voted out, you get a last word.' },
    { value: 'day', label: 'Days only', note: 'No last words if you went down at night.' },
    { value: 'all', label: 'Always', note: 'Everyone gets a last word, whenever they go out.' },
    { value: 'none', label: 'Never', note: "Once you're out, you're quiet." },
  ] },
  { key: 'pk', name: 'Tied vote', needs: [], options: [
    { value: true, label: 'Vote again', note: 'Tied players speak, the rest vote again. Another tie and nobody goes.' },
    { value: false, label: 'Nobody goes', note: 'Straight to night.' },
  ] },
  { key: 'selfSave', name: 'Witch saves herself', needs: [['witch']], options: [
    { value: 'first', label: 'Night 1 only', note: 'She can save herself on the first night.' },
    { value: 'always', label: 'Yes', note: 'Any night she likes.' },
    { value: 'never', label: 'No', note: 'The potion is for other people.' },
  ] },
  { key: 'twoPotions', name: 'Both potions in one night', needs: [['witch']], options: [
    { value: false, label: 'No', note: 'One potion a night at most.' },
    { value: true, label: 'Yes', note: 'She can save and poison on the same night.' },
  ] },
  { key: 'doubleDies', name: 'Guarded and saved', needs: [['witch'], ['guard']], options: [
    { value: true, label: 'Still out', note: 'If both land on the same player, they cancel out and the player is gone.' },
    { value: false, label: 'Safe', note: 'If both land on the same player, they are fine.' },
  ] },
  { key: 'repeatGuard', name: 'Guard repeats', needs: [['guard']], options: [
    { value: false, label: 'No', note: "Can't protect last night's player again." },
    { value: true, label: 'Yes', note: 'As many nights in a row as you like.' },
  ] },
  { key: 'poisonedShot', name: 'Shoot when poisoned', needs: [['witch'], ['hunter', 'king']], options: [
    { value: false, label: 'No', note: 'If the poison got them, the Hunter and Alpha Wolf get no shot.' },
    { value: true, label: 'Yes', note: 'They always get their shot.' },
  ] },
];
