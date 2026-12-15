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
  // ---- audio: the music changes with the fight (준비 / 전투 / 위기 / 보스), master limiter ----
  music_fade: { value: 0.8, min: 0.1, max: 3, step: 0.1 },         // s for a music layer to fade in/out
  music_crisis: { value: 0.75, min: 0.5, max: 0.95, step: 0.01 },  // lead enemy path progress that starts the 위기 drums
  music_crisis_lives: { value: 0.34, min: 0, max: 1, step: 0.02 }, // share of hearts left that also starts 위기
  music_bpm: { value: 96, min: 70, max: 130, step: 1 },            // normal tempo
  music_bpm_boss: { value: 118, min: 90, max: 150, step: 1 },      // boss tempo
  mix_threshold: { value: -14, min: -40, max: 0, step: 1 },        // master limiter threshold dB

  // ---- economy ----
  lives: { value: 20, min: 1, max: 50, step: 1 },                  // village hearts per stage
  heroic_lives: { value: 1, min: 1, max: 20, step: 1 },            // hearts in a heroic challenge (one leak loses)
  heroic_hp: { value: 1.3, min: 1, max: 3, step: 0.05 },          // enemy HP multiplier in a heroic challenge
  endless_waves: { value: 60, min: 10, max: 200, step: 5 },       // generated waves in the endless storm
  endless_gold: { value: 520, min: 100, max: 2000, step: 10 },    // starting gold in the endless storm
  endless_hp: { value: 1.6, min: 0.5, max: 5, step: 0.05 },       // enemy HP multiplier in the endless storm

  heroic_upg_share: { value: 0.5, min: 0, max: 1, step: 0.05 },  // share of the spellbook upgrades that works in a heroic challenge

  // ---- spellbook upgrades: the effect of each level (stars buy up to 3 levels each) ----
  upg_purse: { value: 40, min: 0, max: 200, step: 5 },            // 금화 주머니: starting gold per level
  upg_mana: { value: 0.06, min: 0, max: 0.2, step: 0.01 },        // 마나 결정: build and upgrade cost cut per level
  upg_reso: { value: 0.08, min: 0, max: 0.3, step: 0.01 },        // 원소 공명: rune circle damage per level
  upg_cata: { value: 0.08, min: 0, max: 0.3, step: 0.01 },        // 융합 촉매: fusion and awakening cost cut per level (was 15%: -45% at Lv3 was too much)
  upg_staff: { value: 0.15, min: 0, max: 0.5, step: 0.01 },       // 기상술사의 지팡이: hero damage and HP per level
  upg_storm: { value: 0.12, min: 0, max: 0.3, step: 0.01 },       // 폭풍의 서: skill cooldown cut per level

  // ---- onboarding: difficulty and one-time tips ----
  diff_easy_hp: { value: 0.75, min: 0.4, max: 1, step: 0.05 },     // 쉬움: enemy HP multiplier (kill gold unchanged)
  diff_hard_hp: { value: 1.25, min: 1, max: 2, step: 0.05 },       // 어려움: enemy HP multiplier (kill gold unchanged)
  diff_easy_hero: { value: 1.2, min: 1, max: 2, step: 0.05 },      // 쉬움: weather mage HP multiplier
  easy_offer_fails: { value: 2, min: 1, max: 10, step: 1 },        // losses in a row on one region before the game offers 쉬움
  tip_time: { value: 6, min: 2, max: 15, step: 0.5 },              // s a one-time situation tip stays on screen
  tip_low_lives: { value: 8, min: 1, max: 20, step: 1 },           // hearts left that trigger the low-life tip
  tip_gold_idle: { value: 150, min: 0, max: 1000, step: 10 },      // unspent gold during a wave that triggers the upgrade tip
  hint_time: { value: 9, min: 3, max: 30, step: 0.5 },             // s a tutorial line (기상술사·강화) stays before it ends by itself
  tutorial_fuse_gift: { value: 240, min: 0, max: 600, step: 10 },  // 첫 들판 3웨이브 시작 때 한 번 주는 금화 (강화 90 + 융합 150)

  // ---- UI: how the circle menu and the HUD put numbers into words ----
  ui_fast_t: { value: 1.2, min: 0.2, max: 3, step: 0.1 },          // s between casts at or under which a circle is labelled 빠름
  ui_slow_t: { value: 3, min: 1, max: 8, step: 0.1 },              // s between casts at or over which a circle is labelled 느림
  ui_heart_bump: { value: 0.5, min: 0, max: 2, step: 0.05 },       // s the heart counter swells after a leak
  ui_resist_pop_gap: { value: 1.5, min: 0.3, max: 5, step: 0.1 },  // s between '저항' pops (and the resist ping) on one monster
  ui_min_px: { value: 9, min: 6, max: 16, step: 0.5 },             // smallest real text size (CSS px) when the screen is small (scale under 0.75)
  star_reveal_gap: { value: 0.45, min: 0.2, max: 1, step: 0.05 },  // s between stars stamping in on the result panel

  // ---- juice: how kills and the final blow feel (coins are visual only; gold is added at once) ----
  coin_fly_time: { value: 0.55, min: 0.2, max: 1.5, step: 0.05 },  // s for a kill coin to reach the gold counter
  coin_fly_max: { value: 3, min: 1, max: 8, step: 1 },             // coins shown per kill (1 per 5 gold, up to this)
  gold_count_speed: { value: 9, min: 1, max: 30, step: 1 },        // how fast the shown gold number counts up (per s)
  hitstop_boss: { value: 0.1, min: 0, max: 0.3, step: 0.01 },      // s the world freezes when the storm lord dies
  hitstop_last: { value: 0.06, min: 0, max: 0.3, step: 0.01 },     // s freeze on the last enemy of the last wave
  finale_slow_time: { value: 1.1, min: 0, max: 3, step: 0.1 },     // s of slow motion after that kill (real time)
  finale_slow_scale: { value: 0.3, min: 0.1, max: 1, step: 0.05 }, // game speed at the start of the slow motion
  finale_zoom: { value: 0.18, min: 0, max: 0.5, step: 0.02 },      // how far the camera leans toward the final kill
  boss_intro_time: { value: 1.6, min: 0, max: 4, step: 0.1 },      // 마왕 등장 때 카메라가 마왕을 보는 시간 (실제 초)
  boss_intro_zoom: { value: 0.3, min: 0, max: 0.6, step: 0.02 },   // 그때 카메라가 다가가는 정도
  boss_intro_speed: { value: 0.4, min: 0.1, max: 1, step: 0.05 },  // 등장 동안 게임 속도
  rout_ripple: { value: 0.05, min: 0, max: 0.3, step: 0.01 },      // 마왕이 죽을 때 졸개가 거리 1마다 늦게 쓰러지는 초 (보기 전용)
  death_time: { value: 0.55, min: 0.2, max: 1.5, step: 0.05 },     // 몬스터가 쓰러지는 연출 시간 (보기 전용)
  win_hold: { value: 2.2, min: 0.5, max: 5, step: 0.1 },           // 이긴 뒤 결과 창까지 기다리는 초 (누르면 바로 넘어감)
  lose_hold: { value: 2.0, min: 0.5, max: 5, step: 0.1 },          // 진 뒤 결과 창까지 기다리는 초

  // ---- meta: where spellbook stars come from, and the region feats ----
  star3_frac: { value: 0.9, min: 0.5, max: 1, step: 0.05 },        // share of hearts left for 3 stars
  star2_frac: { value: 0.3, min: 0.05, max: 0.9, step: 0.05 },     // share of hearts left for 2 stars (6 of 20, as in Kingdom Rush)
  crown_stars: { value: 1, min: 0, max: 3, step: 1 },              // spellbook stars per heroic crown
  hard_clear_stars: { value: 1, min: 0, max: 3, step: 1 },         // spellbook stars for the 어려움 medal: beat a region on 어려움 (once per region)
  codex_star_every: { value: 5, min: 1, max: 10, step: 1 },        // 1 star per this many fusions found
  endless_star_every: { value: 15, min: 5, max: 60, step: 5 },     // 1 star per this many endless waves reached
  endless_star_max: { value: 3, min: 0, max: 10, step: 1 },        // cap on endless stars
  feat_early: { value: 4, min: 1, max: 15, step: 1 },              // feat 'early': early wave calls needed
  feat_few_towers: { value: 5, min: 2, max: 12, step: 1 },         // feat 'few': most circles standing at once
  feat_fusions: { value: 2, min: 1, max: 5, step: 1 },             // feat 'fusions': different fusions to make
  feat_max_elements: { value: 2, min: 1, max: 4, step: 1 },        // feat 'only2': elements allowed
  build_cost: { value: 70, min: 20, max: 300, step: 5 },           // gold for a Lv1 rune circle, any element
  lv2_cost: { value: 90, min: 20, max: 400, step: 5 },             // gold, Lv1 -> Lv2
  lv3_cost: { value: 150, min: 20, max: 600, step: 5 },            // gold, Lv2 -> Lv3
  fusion_cost: { value: 150, min: 20, max: 600, step: 5 },         // gold, Lv2 base + a second element -> fusion (70+90+150 = 310g, same as a Lv3 circle)
  fusion2_cost: { value: 230, min: 20, max: 800, step: 5 },        // gold, fusion -> awakened fusion
  sell_refund: { value: 0.7, min: 0, max: 1, step: 0.05 },         // fraction of gold spent returned on sell
  wave_gap: { value: 20, min: 3, max: 60, step: 1 },               // s before the next wave starts by itself
  rest_gap: { value: 10, min: 3, max: 60, step: 1 },               // s auto-timer after a 숨 고르기 (rest) wave: short, the breather is the weak wave itself
  clear_gap: { value: 6, min: 2, max: 20, step: 1 },               // 웨이브 적이 모두 사라지면 자동 타이머를 이 초로 줄임
  perfect_bonus: { value: 8, min: 0, max: 50, step: 1 },           // 하트를 안 잃고 막은 웨이브 보너스 금화 (+웨이브 번호×2)
  rush_bonus: { value: 1.5, min: 1, max: 3, step: 0.1 },           // wave-start gold multiplier on a '대규모 습격' (rush) wave
  early_bonus: { value: 2.5, min: 0, max: 10, step: 0.5 },         // gold per second left when a wave is called early, times the share of the current wave already beaten
  early_bonus_max: { value: 20, min: 0, max: 100, step: 1 },       // most gold one early call can give
  wave_bonus: { value: 18, min: 0, max: 100, step: 1 },            // gold when a wave starts (+2 per wave number)
  hp_wave_growth: { value: 0.11, min: 0, max: 0.4, step: 0.01 },   // extra enemy HP per wave number (fraction)
  bounty_hp_share: { value: 0.25, min: 0, max: 1, step: 0.05 },    // kill gold rises by this share of the enemy HP multiplier above 1 (stage hp x wave growth)
  bounty_max: { value: 2.5, min: 1, max: 5, step: 0.1 },           // highest kill-gold multiplier (keeps the endless storm sane)

  // ---- tower scaling ----
  lv2_mult: { value: 1.65, min: 1, max: 4, step: 0.05 },           // damage at Lv2 vs Lv1
  lv3_mult: { value: 2.6, min: 1, max: 6, step: 0.05 },            // damage at Lv3 vs Lv1
  fusion2_mult: { value: 1.4, min: 1, max: 4, step: 0.05 },        // awakened fusion damage vs fusion; the awake trait (fusions[*].awake) carries the rest
  range_per_level: { value: 0.1, min: 0, max: 0.4, step: 0.01 },   // extra range per level (fraction)
  chain_per_level: { value: 0.5, min: 0, max: 2, step: 0.5 },      // extra lightning jumps per circle level above 1 (rounded down: Lv3 = +1)
  chain_falloff: { value: 0.75, min: 0.3, max: 1, step: 0.05 },    // lightning damage kept on each jump to the next enemy
  burn_dps: { value: 7, min: 0, max: 40, step: 1 },                // burn damage/s from fire magic (x level mult)
  burn_time: { value: 3, min: 0, max: 8, step: 0.25 },             // s
  barrier_regen: { value: 7, min: 1, max: 30, step: 0.5 },         // s before a broken barrier rises again
  tower_glow: { value: 1.0, min: 0.3, max: 2.5, step: 0.05 },       // 탑 결정 밝기 (2.0이면 블룸에 하얗게 날아감)
  tower_stone_tint: { value: 0.4, min: 0, max: 0.8, step: 0.05 },   // 탑 돌이 원소색을 띠는 정도
  tower_lv_grow: { value: 0.08, min: 0, max: 0.2, step: 0.01 },     // 레벨마다 돌단이 넓어지는 양
  frost_aura_alpha: { value: 0.4, min: 0.1, max: 1, step: 0.05 },   // 서리 결계 바닥 밝기 (적이 있을 때)
  plasma_beam_w_max: { value: 0.22, min: 0.08, max: 0.6, step: 0.01 }, // 플라즈마 광선 최대 두께

  // ---- hero: the weather mage ----
  hero_hp: { value: 260, min: 50, max: 1500, step: 10 },
  hero_speed: { value: 4.6, min: 1, max: 12, step: 0.1 },          // units/s
  hero_damage: { value: 16, min: 1, max: 200, step: 1 },           // per magic bolt
  hero_range: { value: 4.8, min: 1, max: 12, step: 0.1 },          // units
  hero_attack_time: { value: 0.75, min: 0.1, max: 3, step: 0.05 }, // s between bolts
  hero_regen: { value: 6, min: 0, max: 50, step: 1 },              // HP/s when nobody is hitting her
  hero_respawn: { value: 10, min: 1, max: 40, step: 1 },           // s after she falls
  hero_level_mult: { value: 0.15, min: 0, max: 0.5, step: 0.01 },  // extra damage and HP per hero level
  hero_xp_level: { value: 60, min: 10, max: 400, step: 5 },        // XP to the first level up; x hero_xp_growth each level
  hero_block: { value: 3, min: 0, max: 8, step: 1 },               // ground enemies she can hold at once
  hero_hold_dps_mult: { value: 0.5, min: 0.1, max: 2, step: 0.05 }, // 기상술사가 붙잡은 몬스터 한 마리에게 받는 피해 = enemy_dps × 이 값 (지역 체력 배율은 안 곱함)
  hero_armor_per_lv: { value: 0.05, min: 0, max: 0.1, step: 0.01 },  // 레벨마다 받는 피해 감소 (최대 50%)
  hero_low_hp: { value: 0.3, min: 0, max: 0.8, step: 0.05 },         // 이 아래면 초상화가 빨갛게 깜빡임
  hero_focus_range: { value: 7, min: 2, max: 15, step: 0.5 },        // 기상술사에게서 이 거리 안에 시전하면 '폭풍의 중심'
  hero_focus_bonus: { value: 0.5, min: 0, max: 2, step: 0.05 },      // 그때 Q/E 피해 증가
  hero_xp_growth: { value: 1.55, min: 1.1, max: 2, step: 0.05 },     // 레벨마다 필요한 경험치 배율 (1.4면 첫 바퀴에 Lv10)
  strike_damage: { value: 130, min: 10, max: 800, step: 5 },       // Q thunderstrike
  strike_radius: { value: 2.8, min: 0.5, max: 6, step: 0.1 },
  strike_flash: { value: 45, min: 0, max: 150, step: 5 },          // 낙뢰 순간 점광원 세기 (120이면 화면이 하얘짐)
  strike_whiteout: { value: 0.06, min: 0, max: 0.4, step: 0.01 },  // 화면 전체 흰 번쩍임
  strike_glow: { value: 2.2, min: 1, max: 5, step: 0.1 },          // 낙뢰 번개의 빛 두께 배율 (보통 번개는 4.5)
  strike_extra_bolts: { value: 3, min: 0, max: 8, step: 1 },       // 첫 번개 뒤 이어 떨어지는 번개 수
  strike_extra_share: { value: 0.35, min: 0, max: 1, step: 0.05 }, // 이어지는 번개 한 줄의 피해 (낙뢰 피해 대비)
  strike_stun: { value: 1.3, min: 0, max: 5, step: 0.1 },          // s
  strike_cooldown: { value: 20, min: 2, max: 90, step: 1 },        // s
  eye_dps: { value: 45, min: 5, max: 300, step: 5 },               // E eye of the storm, damage/s
  eye_time: { value: 4.5, min: 1, max: 12, step: 0.25 },           // s
  eye_radius: { value: 3.2, min: 1, max: 8, step: 0.1 },
  eye_visual_scale: { value: 1.4, min: 0.6, max: 2.5, step: 0.05 }, // 태풍의 눈 회오리 크기 (반경 3.2 기준)
  eye_pull: { value: 3.5, min: 0, max: 12, step: 0.25 },           // units/s toward the centre
  eye_cooldown: { value: 36, min: 2, max: 120, step: 1 },          // s
  eye_boss_share: { value: 0.5, min: 0, max: 1, step: 0.05 },      // 태풍의 눈이 마왕에게 주는 피해·둔화 비율 (끌어당기기는 없음)
  // skill tiers: hero levels unlock stronger versions of Q and E
  hero_q2_level: { value: 3, min: 1, max: 10, step: 1 },           // level that unlocks 낙뢰 II (chain lightning)
  hero_e2_level: { value: 5, min: 1, max: 10, step: 1 },           // level that unlocks 태풍의 눈 II (bigger, longer eye)
  hero_q3_level: { value: 7, min: 1, max: 10, step: 1 },           // level that unlocks 낙뢰 III (longer stun, shorter cooldown)
  hero_e3_level: { value: 9, min: 1, max: 10, step: 1 },           // level that unlocks 태풍의 눈 III (final burst)
  strike_chain_count: { value: 2, min: 0, max: 6, step: 1 },       // extra targets hit by 낙뢰 II
  strike_chain_range: { value: 4, min: 1, max: 10, step: 0.25 },   // units from the strike centre a chain can reach
  strike_chain_mult: { value: 0.5, min: 0, max: 1.5, step: 0.05 }, // chain damage share of the strike damage
  strike_up_stun: { value: 0.5, min: 0, max: 3, step: 0.1 },       // extra stun s at 낙뢰 III
  strike_up_cd: { value: 0.2, min: 0, max: 0.6, step: 0.05 },      // cooldown cut (share) at 낙뢰 III
  eye_up_radius: { value: 0.25, min: 0, max: 1, step: 0.05 },      // radius bonus (share) at 태풍의 눈 II
  eye_up_time: { value: 1, min: 0, max: 5, step: 0.25 },           // extra s the eye lasts at 태풍의 눈 II
  eye_burst_damage: { value: 120, min: 0, max: 800, step: 10 },    // final burst when the eye ends at 태풍의 눈 III
  skill_ready_flash: { value: 0.9, min: 0, max: 3, step: 0.1 },    // s the skill button pulses when it comes back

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
  shaman_heal: { value: 24, min: 0, max: 200, step: 1 },           // HP healed to each enemy nearby, every heal time (each enemy at most once per heal time, however many shamans)
  shaman_heal_time: { value: 3, min: 0.5, max: 10, step: 0.25 },   // s
  golem_hp: { value: 420, min: 20, max: 4000, step: 10 },
  golem_speed: { value: 0.75, min: 0.2, max: 6, step: 0.05 },
  boss_hp: { value: 1400, min: 200, max: 40000, step: 100 },
  monster_scale: { value: 1.2, min: 0.4, max: 2, step: 0.05 },     // Blender monster size against its listed size
  monster_glow: { value: 0.45, min: 0, max: 2, step: 0.05 },        // how bright their glowing parts (eyes, lava, runes) are
  monster_glow_cap: { value: 2.2, min: 0.5, max: 6, step: 0.1 },   // 몬스터 빛나는 부품 밝기 상한 (블룸에 하얗게 번지지 않게)
  rim_day: { value: 0.4, min: 0, max: 1.5, step: 0.05 },           // monster outline light in the day regions
  rim_night: { value: 0.8, min: 0, max: 1.5, step: 0.05 },         // warm monster outline light at night (마을 정문, 무한의 폭풍)
  monster_stride: { value: 3.5, min: 0.5, max: 10, step: 0.1 },     // leg swing per unit walked, over body size
  boss_speed: { value: 0.5, min: 0.1, max: 4, step: 0.05 },
  boss_summon_time: { value: 9, min: 2, max: 30, step: 0.5 },      // s between bat summons
  boss_silence_time: { value: 7, min: 2, max: 30, step: 0.5 },     // s between the storm lord's tower silences
  boss_silence_len: { value: 4, min: 0.5, max: 12, step: 0.5 },    // s a silenced tower stays off
  boss_silence_warn: { value: 1.5, min: 0, max: 5, step: 0.25 },   // s of purple-ring warning before a seal lands
  seal_clicks: { value: 3, min: 1, max: 10, step: 1 },             // clicks on a sealed circle to break the seal early
  boss_rage_at: { value: 0.5, min: 0, max: 0.95, step: 0.05 },     // HP fraction that starts the storm lord's phase 2 (rage)
  boss_rage_roar: { value: 1.5, min: 0, max: 5, step: 0.25 },      // s it stands roaring at the phase change
  boss_rage_speed: { value: 1.5, min: 1, max: 4, step: 0.05 },     // speed mult in phase 2
  boss_rage_summon: { value: 0.6, min: 0.2, max: 1, step: 0.05 },  // summon-time mult in phase 2 (lower = more bats)
  boss_rage_seals: { value: 2, min: 1, max: 5, step: 1 },          // circles sealed per cast in phase 2
  boss_last_stand: { value: 1, min: 0, max: 1, step: 1 },          // 1 = its minions die with the last storm lord
  boss_leak_loses: { value: 1, min: 0, max: 1, step: 1 },          // 1 = 폭풍 마왕이 마을에 들어가면 그 지역은 패배
  boss_gate_warn: { value: 0.8, min: 0.5, max: 0.95, step: 0.01 }, // 마왕이 길의 이만큼 오면 '성문 앞' 경고
  boss_rage_path: { value: 0.65, min: 0.2, max: 1, step: 0.05 },   // 체력과 상관없이 길의 이만큼 오면 분노 (0.55는 봇 시험에서 Q/E 안 쓰면 늘 짐; 0.65는 아슬아슬)
  resist_mult: { value: 0.2, min: 0, max: 1, step: 0.05 },         // damage taken from the element an enemy resists
  geyser_lift: { value: 1.0, min: 0, max: 2, step: 0.1 },          // 간헐천이 보통 몬스터를 띄우는 최대 초 (마왕은 띄우지 않음, 기절만)
  boss_slow_resist: { value: 0.5, min: 0, max: 1, step: 0.05 },    // 마왕에게 들어가는 둔화 비율
  boss_stun_mult: { value: 0.25, min: 0, max: 1, step: 0.05 },     // 마왕에게 들어가는 기절 비율
  enemy_dps: { value: 10, min: 0, max: 100, step: 1 },             // melee damage/s on the hero or a barrier (golem x3)
  ground_time: { value: 3, min: 0, max: 10, step: 0.25 },          // s a bat stays pulled to the ground by wind
  push_budget: { value: 8, min: 0, max: 30, step: 1 },             // units one enemy can be pushed back by wind or rock spikes in its whole life
  push_floor: { value: 0.15, min: 0, max: 0.5, step: 0.01 },       // share of the path from the gate that pushes never send an enemy back behind

  // ---- looks: the ground painting (보기 전용, 게임 판정과 무관) ----
  ground_flower_clumps: { value: 25, min: 0, max: 80, step: 1 },   // 바닥 꽃 덤불 수 (꽃을 덤불로 모음)
  ground_strokes: { value: 3500, min: 0, max: 12000, step: 500 },  // 바닥 풀 선 개수

  // ---- data: the five elements' circles. dmg is Lv1; r is range in units; t is seconds between casts.
  towers: {
    fire:      { name: ['화염 기둥', '업화 기둥', '태양 기둥'], dmg: 24, r: 4.2, t: 1.7, aoe: 1.3 },
    frost:     { name: ['서리꽃 결계', '빙결진', '절대영도'], dmg: 5, r: 3.4, t: 2.4, slow: 0.35, spike: 12 },
    wind:      { name: ['돌개바람', '회오리', '대선풍'], dmg: 11, r: 4.6, t: 4.2, push: 2.6, life: 2.6 },
    lightning: { name: ['번개탑', '뇌전탑', '천둥신의 탑'], dmg: 19, r: 4.4, t: 1.4, chain: 3 },
    earth:     { name: ['바위 방패', '바위 성벽', '대지의 수호'], dmg: 16, r: 3.8, t: 1, hp: 140 },
  },
  // fusions: key is the two elements in the order fire, frost, wind, lightning, earth
  // awake: fields that replace the base ones once the fusion is awakened (Lv2); awakeDesc says it in Korean
  fusions: {
    'fire+wind':       { name: '화염 회오리', dmg: 34, r: 4.8, t: 4.4, push: 2.2, life: 3.2,
                         awake: { life: 4.8, push: 3 }, awakeDesc: '회오리가 1.5배 오래 머물고 더 멀리 밀어낸다' },
    'frost+wind':      { name: '눈보라', dmg: 20, r: 4.6, t: 6, slow: 0.6, life: 5,
                         awake: { slow: 0.75, life: 7 }, awakeDesc: '둔화 75%, 눈보라가 7초 동안 머문다' },
    'lightning+wind':  { name: '뇌우 회오리', dmg: 16, r: 4.8, t: 4.6, push: 2, life: 3.4, arc: 0.4,
                         awake: { arc: 0.2 }, awakeDesc: '주변에 번개를 두 배 자주 쏜다' },
    'earth+wind':      { name: '모래폭풍', dmg: 13, r: 3.9, t: 1, slow: 0.3, amp: 0.25,
                         awake: { amp: 0.4 }, awakeDesc: '갇힌 적이 받는 피해 +40%' },
    'fire+frost':      { name: '증기 간헐천', dmg: 55, r: 4.4, t: 2.4, aoe: 1.7, stun: 0.8,
                         awake: { stun: 1.3, aoe: 2.1 }, awakeDesc: '더 넓게 터지고 1초 띄운다 (마왕은 띄우지 못한다)' },
    'fire+lightning':  { name: '플라즈마 광선', dmg: 24, r: 4.6, t: 0, ramp: 3, rampMax: 5,
                         awake: { rampMax: 6, ramp: 2.2 }, awakeDesc: '더 빨리 달아올라 최대 6배까지 강해진다' },
    'earth+fire':      { name: '용암 웅덩이', dmg: 24, r: 4.2, t: 3, aoe: 1.9, meteor: 46,
                         awake: { meteor: 90, t: 2.2 }, awakeDesc: '운석이 2배 아프고 더 자주 떨어진다' },
    'frost+lightning': { name: '폭풍 구름', dmg: 22, r: 3.8, t: 0.5, slow: 0.25,
                         awake: { t: 0.3 }, awakeDesc: '번개가 더 자주 내리친다' },
    'earth+frost':     { name: '빙벽 결계', dmg: 9, r: 3.8, t: 1, hp: 330, slow: 0.7, shatter: 60,
                         awake: { hp: 450, shatter: 150 }, awakeDesc: '벽이 더 단단하고, 부서질 때 2.5배 터진다' },
    'earth+lightning': { name: '전격 결계', dmg: 15, r: 3.8, t: 0.6, hp: 220, stun: 0.35,
                         awake: { stun: 0.3, t: 0.45, hp: 330 }, awakeDesc: '더 자주 지지고 벽이 1.5배 단단하다' }, // stun stays under the beat: no stun-lock
  },

  // ---- data: stages. gold: starting gold; hp: enemy HP multiplier. Each wave is a list of groups
  // [kind, count, gap s, start s, path index, hpMul]. hpMul (optional, > 1) makes a leader: more HP, bigger, double kill gold.
  // tags (optional): { <0-based wave index>: 'rest' | 'rush' | 'teach' } -- the sawtooth pacing.
  //   rest = a breather wave (shorter timer after it), rush = a big raid (more start gold, warned on the flag),
  //   teach = a new monster shown alone first.
  // feats: the region's two side goals (ids of FEAT in index.html), one spellbook star each.
  stages: [
    { name: '들판', sub: '바람이 머무는 들녘', theme: 'field', feats: ['early', 'few'], gold: 260, hp: 1.05, tags: { 3: 'rest', 4: 'teach', 5: 'rush' }, waves: [
      [['wolf', 6, 1.1, 0]],
      [['wolf', 8, 0.9, 0], ['bat', 3, 1.4, 5]],
      [['salamander', 4, 1.6, 0], ['wolf', 6, 0.8, 4]],
      [['wolf', 6, 0.9, 0], ['bat', 4, 1.2, 3]],
      [['yeti', 1, 1, 0], ['wolf', 10, 0.6, 8], ['salamander', 4, 1.3, 11]],
      [['yeti', 2, 4, 0], ['wolf', 14, 0.32, 2], ['salamander', 5, 1.2, 5], ['bat', 5, 0.9, 8], ['yeti', 1, 1, 12, null, 2.2]],
    ] },
    { name: '숲길', sub: '이끼 낀 오솔길', theme: 'forest', feats: ['fusions', 'herosafe'], gold: 300, hp: 1.6, tags: { 4: 'rush', 5: 'teach', 6: 'rest', 7: 'rush' }, waves: [
      [['wolf', 10, 0.7, 0], ['bat', 4, 1.2, 4]],
      [['shaman', 2, 3, 0], ['wolf', 10, 0.7, 1]],
      [['salamander', 8, 1, 0], ['bat', 6, 1, 3]],
      [['yeti', 3, 3, 0], ['shaman', 2, 3, 2], ['wolf', 8, 0.6, 4]],
      [['bat', 14, 0.6, 0], ['salamander', 4, 1.3, 5], ['wolf', 14, 0.5, 3]],
      [['golem', 1, 1, 0], ['wolf', 6, 0.8, 8]],
      [['salamander', 3, 1.2, 0], ['bat', 4, 1, 3]],
      [['golem', 2, 5, 0], ['shaman', 4, 2, 2], ['wolf', 16, 0.45, 4]],
    ] },
    { name: '강가', sub: '물안개 피는 나루터', theme: 'river', feats: ['only2', 'noleak'], gold: 340, hp: 1.8, tags: { 5: 'rush', 6: 'rest', 9: 'rush' }, waves: [
      [['wolf', 12, 0.6, 0], ['salamander', 4, 1.2, 3]],
      [['bat', 12, 0.6, 0], ['shaman', 2, 3, 3]],
      [['yeti', 5, 2, 0], ['wolf', 10, 0.5, 3]],
      [['golem', 2, 4, 0], ['salamander', 8, 0.8, 2], ['bat', 6, 0.8, 5]],
      [['shaman', 4, 2, 0], ['yeti', 4, 2.2, 1], ['wolf', 14, 0.45, 4]],
      [['bat', 20, 0.4, 0], ['golem', 2, 3, 6], ['wolf', 12, 0.45, 3]],
      [['salamander', 6, 1, 0], ['shaman', 1, 2, 3]],
      [['yeti', 8, 1.5, 0], ['bat', 12, 0.6, 3], ['wolf', 16, 0.4, 6]],
      [['golem', 4, 3, 0], ['shaman', 5, 1.8, 2], ['yeti', 5, 2, 4], ['bat', 10, 0.6, 8]],
      [['salamander', 14, 0.6, 0], ['golem', 4, 2.5, 3], ['wolf', 20, 0.35, 6], ['shaman', 4, 2, 9]],
    ] },
    { name: '마을 정문', sub: '폭풍 마왕이 오는 밤', theme: 'gate', feats: ['herosafe', 'early'], gold: 520, hp: 2.0, tags: { 4: 'rest', 7: 'rush', 8: 'rush' }, waves: [
      [['wolf', 10, 0.6, 0, 0], ['wolf', 10, 0.6, 0, 1]],
      [['salamander', 6, 1, 0, 0], ['bat', 10, 0.6, 2, 1]],
      [['yeti', 4, 2, 0, 1], ['shaman', 3, 2, 1, 0], ['wolf', 12, 0.5, 3, 0]],
      [['golem', 2, 4, 0, 0], ['golem', 2, 4, 2, 1], ['bat', 10, 0.6, 4, 0]],
      [['salamander', 6, 0.8, 0, 0], ['yeti', 3, 2.2, 0, 1], ['shaman', 2, 2, 5, 1]],
      [['bat', 24, 0.35, 0], ['wolf', 20, 0.35, 3]],
      [['golem', 4, 3, 0], ['shaman', 6, 1.6, 2], ['yeti', 6, 1.8, 4], ['salamander', 8, 0.8, 6]],
      [['golem', 6, 2.4, 0], ['bat', 18, 0.5, 2], ['wolf', 24, 0.3, 5], ['shaman', 6, 1.5, 7]],
      [['boss', 1, 1, 2, 0], ['wolf', 16, 0.6, 0, 1], ['salamander', 8, 1.2, 6, 1], ['yeti', 6, 2, 10, 1], ['golem', 3, 4, 14, 1]],
    ] },
  ],
};
