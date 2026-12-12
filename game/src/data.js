// STARLIT ABYSS — Ledger of the Drowned Observatory
// Original content tables: 3 divers, 44 cards, 18 relics, 6 potions,
// 14 foes (8 common, 3 elite, 3 act bosses) and 8 chart-room events.
// Every name, number and line of flavour here was written for this game.

export const GAME_TITLE = 'STARLIT ABYSS';
export const GAME_SUBTITLE = 'Ledger of the Drowned Observatory';

export const CHARACTERS = [
{
id: 'mira', name: 'MIRA VALE', role: 'Tide Cartographer', maxHp: 75, energy: 3,
color: '#37c8d9', accent: '#ffd166', glyph: '✦',
blurb: 'Charts currents no living sailor has seen. Draws first, strikes precisely, never sails blind.',
perk: 'Astrolabe: draw +1 card on turn 1 of every fight.',
relic: 'astrolabe', potion: 'block_tonic',
deck: ['charted_jab', 'charted_jab', 'charted_jab', 'charted_jab', 'brass_guard', 'brass_guard', 'brass_guard', 'brass_guard', 'chart_current', 'tide_lash'],
},
{
id: 'orin', name: 'ORIN ASH', role: 'Ember Alchemist', maxHp: 68, energy: 3,
color: '#ff8a4c', accent: '#ffe29a', glyph: '◆',
blurb: 'Bottles lightning in seawater and calls it medicine. His venoms burn cold and blue.',
perk: 'Ember Crucible: start every fight with 1 Strength.',
relic: 'crucible', potion: 'venom_phial',
deck: ['charted_jab', 'charted_jab', 'charted_jab', 'kelp_whip', 'brass_guard', 'brass_guard', 'brass_guard', 'venom_cartouche', 'ink_cloud', 'deep_breath'],
},
{
id: 'sana', name: 'SANA REED', role: 'Void Botanist', maxHp: 84, energy: 3,
color: '#7fe08a', accent: '#f2ffd1', glyph: '☾',
blurb: 'Grows gardens in the lightless trenches. What she plants in the dark, the dark returns.',
perk: 'Seed Vault: heal 6 HP after every won fight.',
relic: 'seed_vault', potion: 'healing_draught',
deck: ['charted_jab', 'charted_jab', 'charted_jab', 'reef_breaker', 'brass_guard', 'brass_guard', 'brass_guard', 'coral_armor', 'bandage_bloom', 'ebb_step'],
},
];

// Card fields the engine understands:
// dmg, hits, aoe, block, draw, energy, poison, poisonAll, weak, weakAll,
// vuln, vulnAll, str, heal, gold, thorns, regen, selfHp, exhaust,
// power: {energyPerTurn, drawPerTurn, str, thorns, regen, venomOnHit}
export const CARDS = {
charted_jab: { name: 'Charted Jab', cost: 1, type: 'attack', rarity: 'starter', hue: '#37c8d9', icon: '✦', dmg: 7, text: 'Deal 7 damage.', up: { dmg: 10 }, textUp: 'Deal 10 damage.' },
brass_guard: { name: 'Brass Guard', cost: 1, type: 'skill', rarity: 'starter', hue: '#c9a24b', icon: '⬢', block: 8, text: 'Gain 8 Block.', up: { block: 11 }, textUp: 'Gain 11 Block.' },
tide_lash: { name: 'Tide Lash', cost: 1, type: 'attack', rarity: 'common', hue: '#2e9fd8', icon: '≋', dmg: 5, weak: 1, text: 'Deal 5 damage. Apply 1 Weak.', up: { dmg: 7, weak: 2 }, textUp: 'Deal 7 damage. Apply 2 Weak.' },
kelp_whip: { name: 'Kelp Whip', cost: 0, type: 'attack', rarity: 'common', hue: '#4fbf7a', icon: '❧', dmg: 4, text: 'Deal 4 damage.', up: { dmg: 6 }, textUp: 'Deal 6 damage.' },
glass_harpoon: { name: 'Glass Harpoon', cost: 2, type: 'attack', rarity: 'common', hue: '#a8e6ff', icon: '➶', dmg: 14, text: 'Deal 14 damage.', up: { dmg: 18 }, textUp: 'Deal 18 damage.' },
twin_comets: { name: 'Twin Comets', cost: 1, type: 'attack', rarity: 'common', hue: '#b49aff', icon: '☄', dmg: 4, hits: 2, text: 'Deal 4 damage twice.', up: { dmg: 5 }, textUp: 'Deal 5 damage twice.' },
reef_breaker: { name: 'Reef Breaker', cost: 2, type: 'attack', rarity: 'common', hue: '#ff7a66', icon: '▲', dmg: 11, vuln: 2, text: 'Deal 11 damage. Apply 2 Vulnerable.', up: { dmg: 14, vuln: 3 }, textUp: 'Deal 14 damage. Apply 3 Vulnerable.' },
starfall_pike: { name: 'Starfall Pike', cost: 2, type: 'attack', rarity: 'common', hue: '#ffd166', icon: '★', dmg: 8, aoe: true, text: 'Deal 8 damage to ALL enemies.', up: { dmg: 11 }, textUp: 'Deal 11 damage to ALL enemies.' },
divers_hook: { name: "Diver's Hook", cost: 1, type: 'attack', rarity: 'common', hue: '#8fd0c5', icon: '⚓', dmg: 6, draw: 1, text: 'Deal 6 damage. Draw 1 card.', up: { dmg: 9 }, textUp: 'Deal 9 damage. Draw 1 card.' },
pressure_spike: { name: 'Pressure Spike', cost: 1, type: 'attack', rarity: 'common', hue: '#5a7bff', icon: '▼', dmg: 10, selfHp: 2, text: 'Deal 10 damage. Lose 2 HP.', up: { dmg: 13 }, textUp: 'Deal 13 damage. Lose 2 HP.' },
chart_current: { name: 'Chart the Current', cost: 1, type: 'skill', rarity: 'common', hue: '#37c8d9', icon: '≋', draw: 2, text: 'Draw 2 cards.', up: { draw: 3 }, textUp: 'Draw 3 cards.' },
ebb_step: { name: 'Ebb Step', cost: 1, type: 'skill', rarity: 'common', hue: '#63d6c9', icon: '◐', block: 5, draw: 1, text: 'Gain 5 Block. Draw 1 card.', up: { block: 8 }, textUp: 'Gain 8 Block. Draw 1 card.' },
lantern_veil: { name: 'Lantern Veil', cost: 1, type: 'skill', rarity: 'common', hue: '#ffe29a', icon: '☀', block: 6, weakAll: 1, text: 'Gain 6 Block. Apply 1 Weak to ALL.', up: { block: 9 }, textUp: 'Gain 9 Block. Apply 1 Weak to ALL.' },
bandage_bloom: { name: 'Bandage Bloom', cost: 1, type: 'skill', rarity: 'common', hue: '#ffb3c8', icon: '✿', heal: 5, exhaust: true, text: 'Heal 5 HP. Exhaust.', up: { heal: 8 }, textUp: 'Heal 8 HP. Exhaust.' },
anchor_stance: { name: 'Anchor Stance', cost: 2, type: 'skill', rarity: 'common', hue: '#9aa7bd', icon: '⚓', block: 15, text: 'Gain 15 Block.', up: { block: 19 }, textUp: 'Gain 19 Block.' },
ink_cloud: { name: 'Ink Cloud', cost: 1, type: 'skill', rarity: 'common', hue: '#7a6fd0', icon: '●', weakAll: 2, exhaust: true, text: 'Apply 2 Weak to ALL enemies. Exhaust.', up: { weakAll: 3 }, textUp: 'Apply 3 Weak to ALL enemies. Exhaust.' },
abyssal_torpedo: { name: 'Abyssal Torpedo', cost: 2, type: 'attack', rarity: 'uncommon', hue: '#ff5d5d', icon: '➤', dmg: 19, text: 'Deal 19 damage.', up: { dmg: 24 }, textUp: 'Deal 24 damage.' },
venom_cartouche: { name: 'Venom Cartouche', cost: 1, type: 'attack', rarity: 'uncommon', hue: '#8ee04f', icon: '☣', dmg: 5, poison: 4, text: 'Deal 5 damage. Apply 4 Venom.', up: { dmg: 7, poison: 6 }, textUp: 'Deal 7 damage. Apply 6 Venom.' },
comet_barrage: { name: 'Comet Barrage', cost: 3, type: 'attack', rarity: 'uncommon', hue: '#c39aff', icon: '☄', dmg: 7, hits: 3, text: 'Deal 7 damage 3 times.', up: { dmg: 9 }, textUp: 'Deal 9 damage 3 times.' },
guillotine_tide: { name: 'Guillotine Tide', cost: 2, type: 'attack', rarity: 'uncommon', hue: '#4cc3ff', icon: '≋', dmg: 12, vuln: 1, draw: 1, text: 'Deal 12 damage. Apply 1 Vulnerable. Draw 1.', up: { dmg: 16 }, textUp: 'Deal 16 damage. Apply 1 Vulnerable. Draw 1.' },
mirror_shard: { name: 'Mirror Shard', cost: 1, type: 'attack', rarity: 'uncommon', hue: '#d9f4ff', icon: '◆', dmg: 7, block: 7, text: 'Deal 7 damage. Gain 7 Block.', up: { dmg: 10, block: 10 }, textUp: 'Deal 10 damage. Gain 10 Block.' },
leech_lantern: { name: 'Leech Lantern', cost: 1, type: 'attack', rarity: 'uncommon', hue: '#ff9ecb', icon: '☀', dmg: 8, heal: 3, text: 'Deal 8 damage. Heal 3 HP.', up: { dmg: 11, heal: 5 }, textUp: 'Deal 11 damage. Heal 5 HP.' },
storm_needles: { name: 'Storm Needles', cost: 1, type: 'attack', rarity: 'uncommon', hue: '#9ad1ff', icon: '✧', dmg: 3, hits: 3, text: 'Deal 3 damage 3 times.', up: { dmg: 4 }, textUp: 'Deal 4 damage 3 times.' },
gravity_well: { name: 'Gravity Well', cost: 2, type: 'attack', rarity: 'uncommon', hue: '#8a6bff', icon: '◎', dmg: 8, aoe: true, weakAll: 1, text: 'Deal 8 damage to ALL. Apply 1 Weak to ALL.', up: { dmg: 11 }, textUp: 'Deal 11 damage to ALL. Apply 1 Weak to ALL.' },
deep_breath: { name: 'Deep Breath', cost: 0, type: 'skill', rarity: 'uncommon', hue: '#b8fff1', icon: '○', energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.', up: { energy: 2 }, textUp: 'Gain 2 Energy. Exhaust.' },
second_atlas: { name: 'Second Atlas', cost: 1, type: 'skill', rarity: 'uncommon', hue: '#ffd166', icon: '▤', draw: 3, exhaust: true, text: 'Draw 3 cards. Exhaust.', up: { cost: 0 }, textUp: 'Draw 3 cards. Exhaust.' },
pressure_dome: { name: 'Pressure Dome', cost: 2, type: 'skill', rarity: 'uncommon', hue: '#6fa8ff', icon: '⬢', block: 11, thorns: 3, text: 'Gain 11 Block and 3 Thorns.', up: { block: 15, thorns: 4 }, textUp: 'Gain 15 Block and 4 Thorns.' },
transmute: { name: 'Transmute', cost: 1, type: 'skill', rarity: 'uncommon', hue: '#ffe29a', icon: '⚗', gold: 18, draw: 1, exhaust: true, text: 'Gain 18 gold. Draw 1 card. Exhaust.', up: { gold: 28 }, textUp: 'Gain 28 gold. Draw 1 card. Exhaust.' },
siren_lullaby: { name: 'Siren Lullaby', cost: 2, type: 'skill', rarity: 'uncommon', hue: '#ff9ecb', icon: '♪', weakAll: 2, vulnAll: 2, exhaust: true, text: 'Apply 2 Weak and 2 Vulnerable to ALL. Exhaust.', up: { cost: 1 }, textUp: 'Apply 2 Weak and 2 Vulnerable to ALL. Exhaust.' },
coral_armor: { name: 'Coral Armor', cost: 1, type: 'skill', rarity: 'uncommon', hue: '#ff8a7a', icon: '❧', block: 9, regen: 2, text: 'Gain 9 Block. Gain 2 Regen.', up: { block: 12, regen: 3 }, textUp: 'Gain 12 Block. Gain 3 Regen.' },
pocket_observatory: { name: 'Pocket Observatory', cost: 1, type: 'skill', rarity: 'uncommon', hue: '#a8c8ff', icon: '☾', draw: 2, block: 4, text: 'Draw 2 cards. Gain 4 Block.', up: { draw: 3 }, textUp: 'Draw 3 cards. Gain 4 Block.' },
star_engine: { name: 'Star Engine', cost: 2, type: 'power', rarity: 'uncommon', hue: '#ffd166', icon: '★', power: { energyPerTurn: 1 }, text: 'POWER: gain +1 Energy every turn.', up: { cost: 1 }, textUp: 'POWER: gain +1 Energy every turn.' },
venom_glands: { name: 'Venom Glands', cost: 1, type: 'power', rarity: 'uncommon', hue: '#8ee04f', icon: '☣', power: { venomOnHit: 2 }, text: 'POWER: your attacks apply 2 Venom.', up: { power: { venomOnHit: 3 } }, textUp: 'POWER: your attacks apply 3 Venom.' },
thorn_reef: { name: 'Thorn Reef', cost: 1, type: 'power', rarity: 'uncommon', hue: '#4fbf7a', icon: '▲', power: { thorns: 4 }, text: 'POWER: gain 4 Thorns.', up: { power: { thorns: 6 } }, textUp: 'POWER: gain 6 Thorns.' },
astral_muscle: { name: 'Astral Muscle', cost: 1, type: 'power', rarity: 'uncommon', hue: '#ff8a4c', icon: '✦', power: { str: 3 }, text: 'POWER: gain 3 Strength.', up: { power: { str: 4 } }, textUp: 'POWER: gain 4 Strength.' },
tide_memory: { name: 'Tide Memory', cost: 2, type: 'power', rarity: 'uncommon', hue: '#37c8d9', icon: '≋', power: { drawPerTurn: 1 }, text: 'POWER: draw +1 card every turn.', up: { cost: 1 }, textUp: 'POWER: draw +1 card every turn.' },
glass_heart: { name: 'Glass Heart', cost: 2, type: 'power', rarity: 'uncommon', hue: '#ffb3c8', icon: '♥', power: { regen: 4, str: 1 }, text: 'POWER: gain 4 Regen and 1 Strength.', up: { power: { regen: 6, str: 2 } }, textUp: 'POWER: gain 6 Regen and 2 Strength.' },
event_horizon: { name: 'Event Horizon', cost: 3, type: 'attack', rarity: 'rare', hue: '#8a6bff', icon: '◎', dmg: 22, aoe: true, exhaust: true, text: 'Deal 22 damage to ALL enemies. Exhaust.', up: { dmg: 28 }, textUp: 'Deal 28 damage to ALL enemies. Exhaust.' },
supernova_ledger: { name: 'Supernova Ledger', cost: 2, type: 'skill', rarity: 'rare', hue: '#ffe29a', icon: '★', draw: 4, energy: 2, exhaust: true, text: 'Draw 4 cards. Gain 2 Energy. Exhaust.', up: { cost: 1 }, textUp: 'Draw 4 cards. Gain 2 Energy. Exhaust.' },
leviathans_oath: { name: "Leviathan's Oath", cost: 3, type: 'attack', rarity: 'rare', hue: '#2e9fd8', icon: '≋', dmg: 17, block: 17, text: 'Deal 17 damage. Gain 17 Block.', up: { dmg: 22, block: 22 }, textUp: 'Deal 22 damage. Gain 22 Block.' },
perfect_cartography: { name: 'Perfect Cartography', cost: 2, type: 'skill', rarity: 'rare', hue: '#ffd166', icon: '✦', draw: 3, str: 2, block: 10, exhaust: true, text: 'Draw 3. Gain 2 Strength and 10 Block. Exhaust.', up: { draw: 4, block: 14 }, textUp: 'Draw 4. Gain 2 Strength and 14 Block. Exhaust.' },
abyss_crown: { name: 'Abyss Crown', cost: 2, type: 'power', rarity: 'rare', hue: '#c39aff', icon: '♛', power: { str: 3, thorns: 3, regen: 2 }, text: 'POWER: 3 Strength, 3 Thorns, 2 Regen.', up: { cost: 1 }, textUp: 'POWER: 3 Strength, 3 Thorns, 2 Regen.' },
final_tide: { name: 'The Final Tide', cost: 3, type: 'attack', rarity: 'rare', hue: '#4cc3ff', icon: '≋', dmg: 30, weak: 3, vuln: 3, exhaust: true, text: 'Deal 30 damage. Apply 3 Weak, 3 Vulnerable. Exhaust.', up: { dmg: 38 }, textUp: 'Deal 38 damage. Apply 3 Weak, 3 Vulnerable. Exhaust.' },
drowned_doubt: { name: 'Drowned Doubt', cost: 9, type: 'curse', rarity: 'curse', hue: '#5a6478', icon: '☠', unplayable: true, text: 'Unplayable. The ledger remembers what you owe.', up: {}, textUp: 'Unplayable.' },
};

export const CARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter' && CARDS[id].rarity !== 'curse');

export const RELICS = {
astrolabe: { name: 'Brass Astrolabe', icon: '✦', color: '#ffd166', text: 'Draw +1 card on turn 1 of each fight.', hook: { drawTurn1: 1 } },
crucible: { name: 'Ember Crucible', icon: '◆', color: '#ff8a4c', text: 'Start each fight with 1 Strength.', hook: { strStart: 1 } },
seed_vault: { name: 'Seed Vault', icon: '❧', color: '#7fe08a', text: 'Heal 6 HP after every won fight.', hook: { healAfterFight: 6 } },
moon_compass: { name: 'Moon Compass', icon: '☾', color: '#d9f4ff', text: 'Rest sites heal 12 extra HP.', hook: { restHealBonus: 12 } },
leviathan_eye: { name: 'Glass Leviathan Eye', icon: '◎', color: '#a8e6ff', text: 'Your Vulnerable lasts 1 extra turn of pain: +2 stacks.', hook: { vulnBonus: 2 } },
iron_kelp: { name: 'Iron Kelp', icon: '▲', color: '#4fbf7a', text: 'Start each fight with 3 Thorns.', hook: { thornsStart: 3 } },
star_chart: { name: 'Star Chart Fragment', icon: '★', color: '#ffe29a', text: 'Draw +1 card every turn.', hook: { drawPerTurn: 1 } },
captains_teacup: { name: "Captain's Teacup", icon: '☕', color: '#ffb3c8', text: 'Heal 4 HP at the start of each fight.', hook: { healStart: 4 } },
pressure_valve: { name: 'Pressure Valve', icon: '⬢', color: '#6fa8ff', text: 'Start each fight with 10 Block.', hook: { blockStart: 10 } },
golden_barnacle: { name: 'Golden Barnacle', icon: '●', color: '#ffd166', text: 'Gain 40% more gold from fights.', hook: { goldBonus: 0.4 } },
pocket_sun: { name: 'Pocket Sun', icon: '☀', color: '#ffe29a', text: '+1 Energy on turn 1 of each fight.', hook: { energyTurn1: 1 } },
venom_charm: { name: 'Venom Vial Charm', icon: '☣', color: '#8ee04f', text: 'Your Venom applies +2 extra stacks.', hook: { venomBonus: 2 } },
coral_crown: { name: 'Coral Crown', icon: '♛', color: '#ff8a7a', text: '+12 Max HP when taken. Heal 12.', hook: { maxHpOnTake: 12 } },
echo_bell: { name: 'Echo Bell', icon: '♪', color: '#c39aff', text: 'At turn start, if your hand is empty, draw 3.', hook: { echoBell: 1 } },
anchor_dawn: { name: 'Anchor of Dawn', icon: '⚓', color: '#ffd166', text: 'Start each fight with 2 Strength, lose it never.', hook: { strStart: 2 } },
abyssal_wallet: { name: 'Abyssal Wallet', icon: '▤', color: '#8fd0c5', text: 'Shop prices are 25% lower.', hook: { shopDiscount: 0.25 } },
comet_feather: { name: 'Comet Feather', icon: '☄', color: '#b49aff', text: 'Once per run: survive a fatal blow at 1 HP.', hook: { revive: 1 } },
cartographer_gloves: { name: "Cartographer's Gloves", icon: '✧', color: '#37c8d9', text: 'Card rewards offer 4 choices instead of 3.', hook: { rewardChoices: 4 } },
};

export const POTIONS = {
healing_draught: { name: 'Healing Draught', icon: '♥', color: '#ff7a9e', text: 'Heal 18 HP.' },
starfire_flask: { name: 'Starfire Flask', icon: '★', color: '#ffd166', text: 'Deal 14 damage to ALL enemies.' },
block_tonic: { name: 'Block Tonic', icon: '⬢', color: '#6fa8ff', text: 'Gain 14 Block.' },
energy_elixir: { name: 'Energy Elixir', icon: '⚡', color: '#ffe29a', text: 'Gain 2 Energy. Draw 1 card.' },
venom_phial: { name: 'Venom Phial', icon: '☣', color: '#8ee04f', text: 'Apply 8 Venom to ALL enemies.' },
strength_serum: { name: 'Strength Serum', icon: '✦', color: '#ff8a4c', text: 'Gain 3 Strength.' },
};

// Intent kinds: attack, defend, buff, debuff, curse, summon, heal
export const ENEMIES = {
gloom_jelly: { name: 'Gloom Jelly', art: 'jelly', color: '#b49aff', hp: [30, 38], tier: 'normal', pattern: [{ kind: 'attack', val: 7 }, { kind: 'debuff', weak: 1, label: 'Sting: Weak' }, { kind: 'attack', val: 9 }] },
barnacle_brute: { name: 'Barnacle Brute', art: 'brute', color: '#8a9a6b', hp: [44, 54], tier: 'normal', thorns: 2, pattern: [{ kind: 'attack', val: 10 }, { kind: 'defend', val: 10 }, { kind: 'attack', val: 13 }] },
ink_imp: { name: 'Ink Imp', art: 'imp', color: '#5a6fd0', hp: [26, 34], tier: 'normal', pattern: [{ kind: 'attack', val: 5, hits: 2 }, { kind: 'curse', label: 'Adds Drowned Doubt' }, { kind: 'attack', val: 8 }] },
coral_hound: { name: 'Coral Hound', art: 'hound', color: '#ff8a7a', hp: [34, 42], tier: 'normal', pattern: [{ kind: 'attack', val: 8 }, { kind: 'attack', val: 6, hits: 2 }, { kind: 'buff', str: 2, label: 'Howl: +2 Str' }] },
drowned_archivist: { name: 'Drowned Archivist', art: 'archivist', color: '#c9a24b', hp: [40, 48], tier: 'normal', pattern: [{ kind: 'debuff', vuln: 2, label: 'Annotate: Vuln' }, { kind: 'attack', val: 11 }, { kind: 'defend', val: 12 }] },
lantern_eel: { name: 'Lantern Eel', art: 'eel', color: '#ffe29a', hp: [32, 40], tier: 'normal', pattern: [{ kind: 'attack', val: 9 }, { kind: 'buff', str: 2, label: 'Charge: +2 Str' }, { kind: 'attack', val: 7, hits: 2 }] },
rust_crab: { name: 'Rust Crab', art: 'crab', color: '#d97a4c', hp: [48, 58], tier: 'normal', pattern: [{ kind: 'defend', val: 14 }, { kind: 'attack', val: 12 }, { kind: 'attack', val: 8, hits: 2 }] },
choir_wraith: { name: 'Choir Wraith', art: 'wraith', color: '#d9f4ff', hp: [36, 44], tier: 'normal', regen: 3, pattern: [{ kind: 'attack', val: 10 }, { kind: 'debuff', weak: 2, label: 'Dirge: Weak' }, { kind: 'heal', val: 10 }] },
cathedral_crab: { name: 'Cathedral Crab', art: 'crab', color: '#a8c8ff', hp: [118, 132], tier: 'elite', thorns: 3, pattern: [{ kind: 'attack', val: 14 }, { kind: 'defend', val: 18 }, { kind: 'attack', val: 9, hits: 3 }, { kind: 'buff', str: 2, label: 'Bell Toll: +2 Str' }] },
mirror_siren: { name: 'Mirror Siren', art: 'siren', color: '#ff9ecb', hp: [104, 118], tier: 'elite', pattern: [{ kind: 'debuff', weak: 2, vuln: 1, label: 'Refrain' }, { kind: 'attack', val: 16 }, { kind: 'summon', label: 'Calls a Gloom Jelly' }, { kind: 'attack', val: 8, hits: 3 }] },
clockwork_kraken: { name: 'Clockwork Kraken', art: 'kraken', color: '#8fd0c5', hp: [126, 142], tier: 'elite', pattern: [{ kind: 'attack', val: 7, hits: 3 }, { kind: 'attack', val: 18 }, { kind: 'defend', val: 16 }, { kind: 'buff', str: 3, label: 'Overwind: +3 Str' }] },
drowned_astronomer: { name: 'THE DROWNED ASTRONOMER', art: 'astronomer', color: '#ffd166', hp: [168, 168], tier: 'boss', pattern: [{ kind: 'attack', val: 15 }, { kind: 'debuff', weak: 2, vuln: 2, label: 'False Ephemeris' }, { kind: 'attack', val: 9, hits: 3 }, { kind: 'summon', label: 'Raises an Ink Imp' }, { kind: 'buff', str: 3, label: 'Aligns the Spheres' }] },
mother_of_tides: { name: 'MOTHER OF TIDES', art: 'siren', color: '#37c8d9', hp: [214, 214], tier: 'boss', regen: 5, pattern: [{ kind: 'attack', val: 18 }, { kind: 'heal', val: 16 }, { kind: 'attack', val: 11, hits: 3 }, { kind: 'debuff', weak: 2, label: 'Undertow' }, { kind: 'buff', str: 3, label: 'Spring Tide' }] },
unlit_sun: { name: 'THE UNLIT SUN', art: 'sun', color: '#ff8a4c', hp: [262, 262], tier: 'boss', thorns: 2, pattern: [{ kind: 'attack', val: 20 }, { kind: 'attack', val: 12, hits: 3 }, { kind: 'debuff', vuln: 3, label: 'Eclipse' }, { kind: 'buff', str: 4, label: 'Corona Grows' }, { kind: 'attack', val: 26 }] },
};

export const ACTS = [
{ name: 'ACT I — THE FLOODED GALLERY', boss: 'drowned_astronomer', tint: '#123a5c', glow: '#37c8d9' },
{ name: 'ACT II — THE CHOIR DEPTHS', boss: 'mother_of_tides', tint: '#2a1a4c', glow: '#b49aff' },
{ name: 'ACT III — THE UNLIT OBSERVATORY', boss: 'unlit_sun', tint: '#4c1a1a', glow: '#ff8a4c' },
];

export const EVENTS = [
{
id: 'tide_shrine', title: 'The Tide Shrine', icon: '≋',
body: 'A shrine of black glass hums with the tide. Offerings of gold coins orbit it, slowly, like patient moons.',
choices: [
{ label: 'Offer 40 gold', detail: 'Gain a random relic.', effect: { gold: -40, relic: true } },
{ label: 'Drink the shrine water', detail: 'Heal 20 HP. Gain a Drowned Doubt.', effect: { heal: 20, curse: true } },
{ label: 'Leave it humming', detail: 'Nothing happens.', effect: {} },
],
},
{
id: 'star_market', title: 'A Market of Fallen Stars', icon: '★',
body: 'A vendor with too many eyes sells bottled starlight from a wrecked galleon. Everything is half price. Everything is slightly haunted.',
choices: [
{ label: 'Buy a bottled star (30g)', detail: 'Gain a random rare card.', effect: { gold: -30, rareCard: true } },
{ label: 'Sell a memory (lose 8 HP)', detail: 'Gain 90 gold.', effect: { hp: -8, gold: 90 } },
{ label: 'Browse and drift on', detail: 'Gain 15 gold someone dropped.', effect: { gold: 15 } },
],
},
{
id: 'whale_library', title: 'The Whale Library', icon: '▤',
body: 'Inside a hollow leviathan ribcage, shelves of waterproof ledgers record every dive that never returned. One page has your name on it.',
choices: [
{ label: 'Read your page', detail: 'Upgrade a random card. Lose 6 HP.', effect: { upgradeRandom: true, hp: -6 } },
{ label: 'Copy a stranger\u2019s chart', detail: 'Gain a random uncommon card.', effect: { uncommonCard: true } },
{ label: 'Close the ledger', detail: 'Heal 8 HP, at peace.', effect: { heal: 8 } },
],
},
{
id: 'coral_gambler', title: 'The Coral Gambler', icon: '◆',
body: 'A crab in a velvet waistcoat shuffles pearl dice. "One roll, diver. The reef provides, the reef takes away."',
choices: [
{ label: 'Wager 50 gold', detail: '50%: win 130 gold. 50%: lose it.', effect: { gamble: 50 } },
{ label: 'Wager blood (10 HP)', detail: 'Gain a random potion and 40 gold.', effect: { hp: -10, potion: true, gold: 40 } },
{ label: 'Decline politely', detail: 'The crab bows. Nothing happens.', effect: {} },
],
},
{
id: 'drowned_bell', title: 'The Drowned Bell', icon: '♪',
body: 'A cathedral bell rests on the silt, still swinging though nothing touches it. Each toll rearranges your memories slightly.',
choices: [
{ label: 'Ring it once', detail: 'Remove a random starter card from your deck.', effect: { removeStarter: true } },
{ label: 'Ring it thrice', detail: '+6 Max HP. Gain a Drowned Doubt.', effect: { maxHp: 6, curse: true } },
{ label: 'Swim past in silence', detail: 'Heal 6 HP.', effect: { heal: 6 } },
],
},
{
id: 'alchemist_wreck', title: 'The Alchemist\u2019s Wreck', icon: '⚗',
body: 'Crates of glowing reagents bob in the hold of a sunken laboratory. Something in a jar is waving at you. Politely.',
choices: [
{ label: 'Drink the green one', detail: 'Heal 16 HP. Gain a random potion.', effect: { heal: 16, potion: true } },
{ label: 'Drink the gold one', detail: 'Gain 70 gold. Lose 7 HP.', effect: { gold: 70, hp: -7 } },
{ label: 'Take the whole crate', detail: 'Gain a random relic. Lose 10 HP.', effect: { relic: true, hp: -10 } },
],
},
{
id: 'mirror_pool', title: 'The Mirror Pool', icon: '◎',
body: 'A perfectly still pool shows you, older, wearing a crown of coral and holding a ledger that is finally, finally balanced.',
choices: [
{ label: 'Step into the reflection', detail: 'Duplicate a random non-starter card.', effect: { duplicate: true } },
{ label: 'Ask it a question', detail: 'Upgrade a random card.', effect: { upgradeRandom: true } },
{ label: 'Break the surface', detail: 'Gain 35 gold in scattered pearls.', effect: { gold: 35 } },
],
},
{
id: 'sleeping_god', title: 'A Sleeping Small God', icon: '☾',
body: 'It is only the size of a rowboat, and it dreams in tides. Its snores push gentle currents of warm water past your fins.',
choices: [
{ label: 'Rest in the warm current', detail: 'Heal 24 HP.', effect: { heal: 24 } },
{ label: 'Steal a dream pearl', detail: 'Gain a random rare card. Lose 12 HP.', effect: { rareCard: true, hp: -12 } },
{ label: 'Leave an offering (25g)', detail: '+5 Max HP and heal 5.', effect: { gold: -25, maxHp: 5, heal: 5 } },
],
},
];

export const NODE_INFO = {
combat: { label: 'FIGHT', icon: '⚔', color: '#ff7a66' },
elite: { label: 'ELITE', icon: '♛', color: '#ffd166' },
rest: { label: 'REST', icon: '☾', color: '#7fe08a' },
shop: { label: 'SHOP', icon: '●', color: '#ffe29a' },
event: { label: 'EVENT', icon: '?', color: '#c39aff' },
treasure: { label: 'TREASURE', icon: '◆', color: '#37c8d9' },
boss: { label: 'BOSS', icon: '☠', color: '#ff5d5d' },
};
