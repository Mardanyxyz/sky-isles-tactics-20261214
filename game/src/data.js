// SKYWARD TACTICS — static game data: hero classes, enemy types, terrain
// table and the three campaign missions over the floating isles.

export const TILE_W = 88;
export const TILE_H = 44;
export const BOARD_W = 10;
export const BOARD_H = 7;

// Terrain: moveCost Infinity = impassable. def = damage soaked, height feeds
// the elevation rule (+1 ATK and +1 range when attacking downhill).
export const TERRAIN = {
  grass:  { name: 'Meadow',    cost: 1, def: 0, height: 0, top: '#57c84b', edge: '#3d9c35' },
  stone:  { name: 'Flagstone', cost: 1, def: 1, height: 0, top: '#b9c4cf', edge: '#8d9aa8' },
  bridge: { name: 'Skybridge', cost: 1, def: 0, height: 0, top: '#d99a4e', edge: '#b57a34' },
  forest: { name: 'Pinewood',  cost: 2, def: 2, height: 0, top: '#2f9e57', edge: '#20703c' },
  ruin:   { name: 'Old Ruin',  cost: 1, def: 2, height: 1, top: '#e3d3a8', edge: '#bfae7e' },
  peak:   { name: 'High Peak', cost: 2, def: 1, height: 2, top: '#f2e7c9', edge: '#cbb98d' },
  water:  { name: 'Sky Pool',  cost: Infinity, def: 0, height: 0, top: '#2fa8e8', edge: '#1d7fb8' },
  gap:    { name: 'Open Sky',  cost: Infinity, def: 0, height: 0, top: '#aee3ff', edge: '#aee3ff' },
  anchor: { name: 'Sky Anchor', cost: 1, def: 1, height: 1, top: '#ffd94d', edge: '#d9ae1f' },
};

const MAP_LEGEND = {
  '.': 'grass', '#': 'stone', '=': 'bridge', 'T': 'forest', 'R': 'ruin',
  '^': 'peak', '~': 'water', ' ': 'gap', 'A': 'anchor',
};

// Six hero classes. ability: id resolved by the engine.
export const HERO_CLASSES = {
  captain:  { title: 'Sky Captain',  hp: 34, atk: 11, def: 4, mov: 4, rng: 1, spd: 8,  crit: 15,
              color: '#e63b2e', accent: '#ffd94d', weapon: 'saber',  ability: 'rally',
              abilityName: 'Rally Banner', abilityText: 'Allies in 2 tiles +3 ATK this round' },
  lancer:   { title: 'Wind Lancer',  hp: 30, atk: 12, def: 3, mov: 5, rng: 1, spd: 10, crit: 20,
              color: '#2470e0', accent: '#bfe3ff', weapon: 'lance',  ability: 'dash',
              abilityName: 'Gale Dash', abilityText: 'Move again up to 4 tiles, then strike' },
  archer:   { title: 'Cloud Archer', hp: 24, atk: 10, def: 2, mov: 4, rng: 3, spd: 9,  crit: 25,
              color: '#1fae6b', accent: '#ffe9a8', weapon: 'bow',    ability: 'volley',
              abilityName: 'Arrow Volley', abilityText: 'Hit a 3x3 area at range 3' },
  mage:     { title: 'Storm Mage',   hp: 22, atk: 13, def: 1, mov: 3, rng: 2, spd: 6,  crit: 10,
              color: '#8b3fe8', accent: '#ffd94d', weapon: 'staff',  ability: 'gust',
              abilityName: 'Tempest Gust', abilityText: 'Blast + knock every foe back 2 tiles' },
  engineer: { title: 'Brass Engineer', hp: 28, atk: 9, def: 5, mov: 3, rng: 2, spd: 5, crit: 5,
              color: '#e8862a', accent: '#5a3a1a', weapon: 'wrench', ability: 'turret',
              abilityName: 'Deploy Turret', abilityText: 'A brass turret guards this tile' },
  medic:    { title: 'Dawn Medic',   hp: 24, atk: 7,  def: 2, mov: 4, rng: 2, spd: 7,  crit: 5,
              color: '#f2f5f7', accent: '#e63b2e', weapon: 'lantern', ability: 'heal',
              abilityName: 'Dawn Mend', abilityText: 'Restore 14 HP to an ally at range 2' },
};

// Five enemy types plus the boss.
export const ENEMY_TYPES = {
  raider:  { title: 'Raider',       hp: 26, atk: 10, def: 3, mov: 4, rng: 1, spd: 7,  crit: 10,
             color: '#5a4a72', accent: '#c9b8ff', weapon: 'axe' },
  crossbow:{ title: 'Crossbowman',  hp: 22, atk: 10, def: 2, mov: 3, rng: 3, spd: 6,  crit: 15,
             color: '#7a4a21', accent: '#ffd94d', weapon: 'crossbow' },
  brute:   { title: 'Iron Brute',   hp: 44, atk: 13, def: 6, mov: 3, rng: 1, spd: 3,  crit: 5,
             color: '#3d4756', accent: '#ff8a3d', weapon: 'hammer' },
  hexer:   { title: 'Hexer',        hp: 20, atk: 12, def: 1, mov: 3, rng: 2, spd: 8,  crit: 15,
             color: '#23233d', accent: '#3fe8c9', weapon: 'orb' },
  hound:   { title: 'Gear Hound',   hp: 20, atk: 9,  def: 2, mov: 6, rng: 1, spd: 12, crit: 20,
             color: '#8a8f99', accent: '#e63b2e', weapon: 'fangs' },
  boss:    { title: 'Admiral Vex',  hp: 62, atk: 15, def: 6, mov: 4, rng: 2, spd: 9,  crit: 20,
             color: '#1c1c2e', accent: '#ffd94d', weapon: 'saber', boss: true },
};

export const HERO_ROSTER = [
  { cls: 'captain',  name: 'Mira' },
  { cls: 'lancer',   name: 'Juno' },
  { cls: 'archer',   name: 'Pell' },
  { cls: 'mage',     name: 'Sora' },
  { cls: 'engineer', name: 'Bram' },
  { cls: 'medic',    name: 'Wren' },
];

export const MISSIONS = [
  {
    id: 'dawn-anchor',
    name: 'Mission 1 — Dawn Anchor',
    objective: 'Defeat every raider on the isle!',
    brief: 'Raiders seized the Dawn Anchor. Take the high ruin, mind the pool.',
    map: [
      '..TT....#.',
      '.T..~~..#.',
      '...R~~.TT.',
      '.#..==..^.',
      '.#..==.TT.',
      '..TT..R...',
      '....A..T..',
    ],
    heroes: [[0, 1], [0, 3], [1, 5], [0, 5], [1, 2], [0, 2]],
    enemies: [
      { type: 'raider', at: [8, 1] }, { type: 'raider', at: [8, 5] },
      { type: 'crossbow', at: [9, 3] }, { type: 'hound', at: [7, 3] },
      { type: 'hexer', at: [9, 1] }, { type: 'raider', at: [7, 6] },
    ],
  },
  {
    id: 'bridge-of-gales',
    name: 'Mission 2 — Bridge of Gales',
    objective: 'Cross the skybridge, rout the wardens!',
    brief: 'Two bridges, one storm. Gusts shove the unwary off the planks.',
    map: [
      '.TT..  ..^',
      '..#..==.TT',
      '.R..====#.',
      '..T.====R.',
      '.#..==.TT.',
      '..TT   .#.',
      '.^..A  ..T',
    ],
    heroes: [[0, 1], [0, 3], [1, 5], [0, 5], [1, 2], [0, 2]],
    enemies: [
      { type: 'brute', at: [8, 3] }, { type: 'crossbow', at: [9, 1] },
      { type: 'crossbow', at: [9, 5] }, { type: 'hexer', at: [8, 2] },
      { type: 'hound', at: [7, 4] }, { type: 'raider', at: [7, 1] },
      { type: 'raider', at: [8, 6] },
    ],
  },
  {
    id: 'admiral-vex',
    name: 'Mission 3 — Admiral Vex',
    objective: 'DEFEAT ADMIRAL VEX!',
    brief: 'The brass flagship isle. Vex holds the peak — pull him down.',
    map: [
      '..TT.##.^.',
      '.T..R##TT.',
      '...~~..R..',
      '.#..==..^.',
      '.#..==.TT.',
      '..TT.R....',
      '....A..T..',
    ],
    heroes: [[0, 1], [0, 3], [1, 5], [0, 5], [1, 2], [0, 2]],
    enemies: [
      { type: 'boss', at: [8, 3], name: 'Admiral Vex' },
      { type: 'brute', at: [7, 2] }, { type: 'brute', at: [7, 4] },
      { type: 'hexer', at: [9, 1] }, { type: 'crossbow', at: [9, 5] },
      { type: 'hound', at: [6, 3] }, { type: 'raider', at: [8, 6] },
    ],
  },
];

export function terrainAt(mission, x, y) {
  if (x < 0 || y < 0 || x >= BOARD_W || y >= BOARD_H) return 'gap';
  return MAP_LEGEND[mission.map[y][x]] || 'grass';
}
