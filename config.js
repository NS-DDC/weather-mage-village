// PROTOTYPE - NOT FOR PRODUCTION
// Question: 원소 마법진 5종을 섞어 융합 마법 10종을 만드는 디펜스가 4개 지역 내내 재미있는가?
// Date: 2026-12-15
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// The tower, stage and wave tables at the bottom are data tables, not sliders.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  music: { value: 0.4, min: 0, max: 1, step: 0.05 },              // music level under the effects

  // ---- economy ----
  lives: { value: 20, min: 1, max: 50, step: 1 },                  // village hearts per stage
  heroic_lives: { value: 1, min: 1, max: 20, step: 1 },            // hearts in a heroic challenge (one leak loses)
  heroic_hp: { value: 1.3, min: 1, max: 3, step: 0.05 },          // enemy HP multiplier in a heroic challenge
  endless_waves: { value: 60, min: 10, max: 200, step: 5 },       // generated waves in the endless storm
  endless_gold: { value: 520, min: 100, max: 2000, step: 10 },    // starting gold in the endless storm
  endless_hp: { value: 1.6, min: 0.5, max: 5, step: 0.05 },       // enemy HP multiplier in the endless storm
  build_cost: { value: 70, min: 20, max: 300, step: 5 },           // gold for a Lv1 rune circle, any element
  lv2_cost: { value: 90, min: 20, max: 400, step: 5 },             // gold, Lv1 -> Lv2
  lv3_cost: { value: 150, min: 20, max: 600, step: 5 },            // gold, Lv2 -> Lv3
  fusion_cost: { value: 170, min: 20, max: 600, step: 5 },         // gold, Lv2 base + a second element -> fusion
  fusion2_cost: { value: 230, min: 20, max: 800, step: 5 },        // gold, fusion -> awakened fusion
  sell_refund: { value: 0.7, min: 0, max: 1, step: 0.05 },         // fraction of gold spent returned on sell
  wave_gap: { value: 20, min: 3, max: 60, step: 1 },               // s before the next wave starts by itself
  early_bonus: { value: 2.5, min: 0, max: 10, step: 0.5 },         // gold per second left when a wave is called early
  wave_bonus: { value: 18, min: 0, max: 100, step: 1 },            // gold when a wave starts (+2 per wave number)
  hp_wave_growth: { value: 0.11, min: 0, max: 0.4, step: 0.01 },   // extra enemy HP per wave number (fraction)

  // ---- tower scaling ----
  lv2_mult: { value: 1.65, min: 1, max: 4, step: 0.05 },           // damage at Lv2 vs Lv1
  lv3_mult: { value: 2.6, min: 1, max: 6, step: 0.05 },            // damage at Lv3 vs Lv1
  fusion2_mult: { value: 1.7, min: 1, max: 4, step: 0.05 },        // awakened fusion damage vs fusion
  range_per_level: { value: 0.1, min: 0, max: 0.4, step: 0.01 },   // extra range per level (fraction)
  burn_dps: { value: 7, min: 0, max: 40, step: 1 },                // burn damage/s from fire magic (x level mult)
  burn_time: { value: 3, min: 0, max: 8, step: 0.25 },             // s
  barrier_regen: { value: 7, min: 1, max: 30, step: 0.5 },         // s before a broken barrier rises again

  // ---- hero: the weather mage ----
  hero_hp: { value: 260, min: 50, max: 1500, step: 10 },
  hero_speed: { value: 4.6, min: 1, max: 12, step: 0.1 },          // units/s
  hero_damage: { value: 16, min: 1, max: 200, step: 1 },           // per magic bolt
  hero_range: { value: 4.8, min: 1, max: 12, step: 0.1 },          // units
  hero_attack_time: { value: 0.75, min: 0.1, max: 3, step: 0.05 }, // s between bolts
  hero_regen: { value: 6, min: 0, max: 50, step: 1 },              // HP/s when nobody is hitting her
  hero_respawn: { value: 10, min: 1, max: 40, step: 1 },           // s after she falls
  hero_level_mult: { value: 0.15, min: 0, max: 0.5, step: 0.01 },  // extra damage and HP per hero level
  hero_xp_level: { value: 60, min: 10, max: 400, step: 5 },        // XP to the first level up; +40% each level
  hero_block: { value: 3, min: 0, max: 8, step: 1 },               // ground enemies she can hold at once
  strike_damage: { value: 130, min: 10, max: 800, step: 5 },       // Q thunderstrike
  strike_radius: { value: 2.4, min: 0.5, max: 6, step: 0.1 },
  strike_stun: { value: 1.3, min: 0, max: 5, step: 0.1 },          // s
  strike_cooldown: { value: 20, min: 2, max: 90, step: 1 },        // s
  eye_dps: { value: 45, min: 5, max: 300, step: 5 },               // E eye of the storm, damage/s
  eye_time: { value: 4.5, min: 1, max: 12, step: 0.25 },           // s
  eye_radius: { value: 3.2, min: 1, max: 8, step: 0.1 },
  eye_pull: { value: 3.5, min: 0, max: 12, step: 0.25 },           // units/s toward the centre
  eye_cooldown: { value: 36, min: 2, max: 120, step: 1 },          // s

  // ---- enemies ----
  wolf_hp: { value: 40, min: 5, max: 400, step: 1 },
  wolf_speed: { value: 2.5, min: 0.3, max: 8, step: 0.1 },         // units/s
  salamander_hp: { value: 70, min: 5, max: 600, step: 1 },
  salamander_speed: { value: 1.5, min: 0.3, max: 8, step: 0.1 },
  yeti_hp: { value: 150, min: 5, max: 1200, step: 5 },
  yeti_speed: { value: 1.05, min: 0.3, max: 8, step: 0.05 },
  bat_hp: { value: 30, min: 5, max: 400, step: 1 },
  bat_speed: { value: 2.1, min: 0.3, max: 8, step: 0.1 },
  shaman_hp: { value: 70, min: 5, max: 600, step: 1 },
  shaman_speed: { value: 1.3, min: 0.3, max: 8, step: 0.1 },
  shaman_heal: { value: 24, min: 0, max: 200, step: 1 },           // HP healed to each enemy nearby, every heal time
  shaman_heal_time: { value: 3, min: 0.5, max: 10, step: 0.25 },   // s
  golem_hp: { value: 420, min: 20, max: 4000, step: 10 },
  golem_speed: { value: 0.75, min: 0.2, max: 6, step: 0.05 },
  boss_hp: { value: 1400, min: 200, max: 40000, step: 100 },
  monster_scale: { value: 1.2, min: 0.4, max: 2, step: 0.05 },     // Blender monster size against its listed size
  monster_glow: { value: 0.45, min: 0, max: 2, step: 0.05 },        // how bright their glowing parts (eyes, lava, runes) are
  monster_stride: { value: 3.5, min: 0.5, max: 10, step: 0.1 },     // leg swing per unit walked, over body size
  boss_speed: { value: 0.5, min: 0.1, max: 4, step: 0.05 },
  boss_summon_time: { value: 9, min: 2, max: 30, step: 0.5 },      // s between bat summons
  boss_silence_time: { value: 7, min: 2, max: 30, step: 0.5 },     // s between the storm lord's tower silences
  boss_silence_len: { value: 4, min: 0.5, max: 12, step: 0.5 },    // s a silenced tower stays off
  resist_mult: { value: 0.2, min: 0, max: 1, step: 0.05 },         // damage taken from the element an enemy resists
  enemy_dps: { value: 10, min: 0, max: 100, step: 1 },             // melee damage/s on the hero or a barrier (golem x3)
  ground_time: { value: 3, min: 0, max: 10, step: 0.25 },          // s a bat stays pulled to the ground by wind

  // ---- data: the five elements' circles. dmg is Lv1; r is range in units; t is seconds between casts.
  towers: {
    fire:      { name: ['화염 기둥', '업화 기둥', '태양 기둥'], dmg: 24, r: 4.2, t: 1.7, aoe: 1.3 },
    frost:     { name: ['서리꽃 결계', '빙결진', '절대영도'], dmg: 5, r: 3.4, t: 2.4, slow: 0.35, spike: 12 },
    wind:      { name: ['돌개바람', '회오리', '대선풍'], dmg: 11, r: 4.6, t: 4.2, push: 2.6, life: 2.6 },
    lightning: { name: ['번개탑', '뇌전탑', '천둥신의 탑'], dmg: 19, r: 4.4, t: 1.25, chain: 3 },
    earth:     { name: ['바위 방패', '바위 성벽', '대지의 수호'], dmg: 16, r: 3.8, t: 1, hp: 140 },
  },
  // fusions: key is the two elements in the order fire, frost, wind, lightning, earth
  fusions: {
    'fire+wind':       { name: '화염 회오리', dmg: 34, r: 4.8, t: 4.4, push: 2.2, life: 3.2 },
    'frost+wind':      { name: '눈보라', dmg: 15, r: 4.6, t: 6, slow: 0.6, life: 5 },
    'lightning+wind':  { name: '뇌우 회오리', dmg: 16, r: 4.8, t: 4.6, push: 2, life: 3.4, arc: 0.4 },
    'earth+wind':      { name: '모래폭풍', dmg: 13, r: 3.9, t: 1, slow: 0.3, amp: 0.25 },
    'fire+frost':      { name: '증기 간헐천', dmg: 52, r: 4.4, t: 2.3, aoe: 1.7, stun: 0.9 },
    'fire+lightning':  { name: '플라즈마 광선', dmg: 22, r: 4.6, t: 0, ramp: 3, rampMax: 4 },
    'earth+fire':      { name: '용암 웅덩이', dmg: 24, r: 4.2, t: 3, aoe: 1.9, meteor: 46 },
    'frost+lightning': { name: '폭풍 구름', dmg: 17, r: 3.8, t: 0.5, slow: 0.25 },
    'earth+frost':     { name: '빙벽 결계', dmg: 9, r: 3.8, t: 1, hp: 330, slow: 0.7, shatter: 60 },
    'earth+lightning': { name: '전격 결계', dmg: 15, r: 3.8, t: 0.6, hp: 220, stun: 0.35 },
  },

  // ---- data: stages. gold: starting gold; hp: enemy HP multiplier. Each wave is a list of groups
  // [kind, count, gap s, start s, path index].
  stages: [
    { name: '들판', sub: '바람이 머무는 들녘', theme: 'field', gold: 260, hp: 1.05, waves: [
      [['wolf', 6, 1.1, 0]],
      [['wolf', 8, 0.9, 0], ['bat', 3, 1.4, 5]],
      [['salamander', 4, 1.6, 0], ['wolf', 6, 0.8, 4]],
      [['bat', 7, 0.9, 0], ['wolf', 8, 0.7, 2]],
      [['salamander', 6, 1.3, 0], ['wolf', 10, 0.6, 3], ['bat', 4, 1, 8]],
      [['yeti', 2, 4, 0], ['wolf', 12, 0.55, 2], ['salamander', 4, 1.4, 6]],
    ] },
    { name: '숲길', sub: '이끼 낀 오솔길', theme: 'forest', gold: 300, hp: 1.6, waves: [
      [['wolf', 10, 0.7, 0], ['bat', 4, 1.2, 4]],
      [['shaman', 2, 3, 0], ['wolf', 10, 0.7, 1]],
      [['salamander', 8, 1, 0], ['bat', 6, 1, 3]],
      [['yeti', 3, 3, 0], ['shaman', 2, 3, 2], ['wolf', 8, 0.6, 4]],
      [['bat', 14, 0.6, 0], ['salamander', 4, 1.3, 5]],
      [['golem', 1, 1, 0], ['wolf', 14, 0.5, 2], ['shaman', 3, 2.5, 4]],
      [['yeti', 4, 2.5, 0], ['salamander', 8, 0.9, 2], ['bat', 8, 0.8, 6]],
      [['golem', 2, 5, 0], ['shaman', 4, 2, 2], ['wolf', 16, 0.45, 4]],
    ] },
    { name: '강가', sub: '물안개 피는 나루터', theme: 'river', gold: 340, hp: 2.0, waves: [
      [['wolf', 12, 0.6, 0], ['salamander', 4, 1.2, 3]],
      [['bat', 12, 0.6, 0], ['shaman', 2, 3, 3]],
      [['yeti', 5, 2, 0], ['wolf', 10, 0.5, 3]],
      [['golem', 2, 4, 0], ['salamander', 8, 0.8, 2], ['bat', 6, 0.8, 5]],
      [['shaman', 4, 2, 0], ['yeti', 4, 2.2, 1], ['wolf', 14, 0.45, 4]],
      [['bat', 20, 0.4, 0], ['golem', 1, 1, 6]],
      [['golem', 3, 3.5, 0], ['shaman', 4, 2, 2], ['salamander', 10, 0.7, 3]],
      [['yeti', 8, 1.5, 0], ['bat', 12, 0.6, 3], ['wolf', 16, 0.4, 6]],
      [['golem', 4, 3, 0], ['shaman', 5, 1.8, 2], ['yeti', 5, 2, 4], ['bat', 10, 0.6, 8]],
      [['salamander', 14, 0.6, 0], ['golem', 4, 2.5, 3], ['wolf', 20, 0.35, 6], ['shaman', 4, 2, 9]],
    ] },
    { name: '마을 정문', sub: '폭풍 마왕이 오는 밤', theme: 'gate', gold: 520, hp: 2.0, waves: [
      [['wolf', 10, 0.6, 0, 0], ['wolf', 10, 0.6, 0, 1]],
      [['salamander', 6, 1, 0, 0], ['bat', 10, 0.6, 2, 1]],
      [['yeti', 4, 2, 0, 1], ['shaman', 3, 2, 1, 0], ['wolf', 12, 0.5, 3, 0]],
      [['golem', 2, 4, 0, 0], ['golem', 2, 4, 2, 1], ['bat', 10, 0.6, 4, 0]],
      [['salamander', 10, 0.7, 0, 0], ['yeti', 6, 1.8, 0, 1], ['shaman', 4, 2, 5, 1]],
      [['bat', 24, 0.35, 0], ['wolf', 20, 0.35, 3]],
      [['golem', 4, 3, 0], ['shaman', 6, 1.6, 2], ['yeti', 6, 1.8, 4], ['salamander', 8, 0.8, 6]],
      [['golem', 6, 2.4, 0], ['bat', 18, 0.5, 2], ['wolf', 24, 0.3, 5], ['shaman', 6, 1.5, 7]],
      [['boss', 1, 1, 2, 0], ['wolf', 16, 0.6, 0, 1], ['salamander', 8, 1.2, 6, 1], ['yeti', 6, 2, 10, 1], ['golem', 3, 4, 14, 1]],
    ] },
  ],
};
