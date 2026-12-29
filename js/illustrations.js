/**
 * 馮Sir魔法言語小天地 v3 — 風格 2（日系療癒手繪動畫風）圖片與繪本引擎
 * 支援優先載入 Gemini AI 實圖、Google Sheet 自訂圖片網址，以及 6 個故事共 28 格高質日系水粉風 SVG 後備。
 */
window.FungArt = (function () {
  const DEFAULT_ASSETS = {
    fung_sir: './assets/images/fung_sir.jpg',
    fung_sir_tip: './assets/images/fung_sir_tip.jpg',
    fung_sir_celebrate: './assets/images/fung_sir_celebrate.jpg',
    landmark_school: './assets/images/hk_scene_school.jpg',
    landmark_cafe: './assets/images/hk_scene_cafe.jpg',
    landmark_tram: './assets/images/hk_scene_tram.jpg',
    landmark_ferry: './assets/images/hk_scene_ferry.jpg',
    landmark_peak: './assets/images/hk_scene_peak.jpg',
    landmark_ferris: './assets/images/hk_scene_ferris.jpg',
    landmark_ocean_park: './assets/images/hk_scene_ocean_park.jpg',
    landmark_tai_po: './assets/images/hk_scene_tai_po.jpg',
    landmark_west_kowloon: './assets/images/hk_scene_west_kowloon.jpg',
    landmark_disney: './assets/images/hk_scene_disney.jpg',
    item_sound_candy: './assets/images/item_sound_candy.jpg',
    item_story_book: './assets/images/item_story_book.jpg',
    item_sentence_block: './assets/images/item_sentence_block.jpg',
    pet_magic_chest: './assets/images/pet_magic_chest.jpg',
    pet_shiba: './assets/images/pet_shiba.jpg',
    pet_cat: './assets/images/pet_cat.jpg',
    pet_rabbit: './assets/images/pet_rabbit.jpg',
    pet_hamster: './assets/images/pet_hamster.jpg',
    pet_panda: './assets/images/pet_panda.jpg',
    pet_dolphin: './assets/images/pet_dolphin.jpg',
    pet_penguin: './assets/images/pet_penguin.jpg',
    pet_corgi: './assets/images/pet_corgi.jpg',
    pet_owl: './assets/images/pet_owl.jpg',
    pet_turtle: './assets/images/pet_turtle.jpg',
    pet_shiba_cutout: './assets/images/pet_shiba_cutout.png',
    pet_cat_cutout: './assets/images/pet_cat_cutout.png',
    pet_rabbit_cutout: './assets/images/pet_rabbit_cutout.png',
    pet_hamster_cutout: './assets/images/pet_hamster_cutout.png',
    pet_panda_cutout: './assets/images/pet_panda_cutout.png',
    pet_dolphin_cutout: './assets/images/pet_dolphin_cutout.png',
    pet_penguin_cutout: './assets/images/pet_penguin_cutout.png',
    pet_corgi_cutout: './assets/images/pet_corgi_cutout.png',
    pet_owl_cutout: './assets/images/pet_owl_cutout.png',
    pet_turtle_cutout: './assets/images/pet_turtle_cutout.png',
    tongue_g: './assets/images/tongue_g.jpg',
    tongue_z: './assets/images/tongue_z.jpg',
    tongue_d: './assets/images/tongue_d.jpg',
    tongue_n: './assets/images/tongue_n.jpg',
    tongue_k: './assets/images/tongue_k.jpg',
    tongue_s: './assets/images/tongue_s.jpg',
    tongue_c: './assets/images/tongue_c.jpg',
    tongue_m: './assets/images/tongue_m.jpg',
    'story_tart-1': './assets/images/story_tart_1.jpg',
    'story_tart-2': './assets/images/story_tart_2.jpg',
    'story_tart-3': './assets/images/story_tart_3.jpg',
    'story_tart-4': './assets/images/story_tart_4.jpg',
    'story_ferry-1': './assets/images/story_ferry_1.jpg',
    'story_ferry-2': './assets/images/story_ferry_2.jpg',
    'story_ferry-3': './assets/images/story_ferry_3.jpg',
    'story_ferry-4': './assets/images/story_ferry_4.jpg',
    'story_ferry-5': './assets/images/story_ferry_5.jpg',
    'story_ferry-6': './assets/images/story_ferry_6.jpg',
    'story_park-1': './assets/images/story_park_1.jpg',
    'story_park-2': './assets/images/story_park_2.jpg',
    'story_park-3': './assets/images/story_park_3.jpg',
    'story_park-4': './assets/images/story_park_4.jpg',
    'story_tram-1': './assets/images/story_tram_1.jpg',
    'story_tram-2': './assets/images/story_tram_2.jpg',
    'story_tram-3': './assets/images/story_tram_3.jpg',
    'story_tram-4': './assets/images/story_tram_4.jpg',
    'story_mtr-1': './assets/images/story_mtr_1.jpg',
    'story_mtr-2': './assets/images/story_mtr_2.jpg',
    'story_mtr-3': './assets/images/story_mtr_3.jpg',
    'story_mtr-4': './assets/images/story_mtr_4.jpg',
    'story_peak-1': './assets/images/story_peak_1.jpg',
    'story_peak-2': './assets/images/story_peak_2.jpg',
    sg_el_time: './assets/images/sg_el_time.png',
    sg_el_place: './assets/images/sg_el_place.png',
    sg_el_character: './assets/images/sg_el_character.png',
    sg_el_cause: './assets/images/sg_el_cause.png',
    sg_el_plan: './assets/images/sg_el_plan.png',
    sg_el_attempt: './assets/images/sg_el_attempt.png',
    sg_el_result: './assets/images/sg_el_result.png',
    sg_el_feeling: './assets/images/sg_el_feeling.png',
    sg_el_reaction: './assets/images/sg_el_reaction.png',
    story_nar_s01_1: './assets/images/nar_s01_1.jpg',
    story_nar_s01_2: './assets/images/nar_s01_2.jpg',
    story_nar_s01_3: './assets/images/nar_s01_3.jpg',
    story_nar_s01_4: './assets/images/nar_s01_4.jpg',
    story_nar_s02_1: './assets/images/nar_s02_1.jpg',
    story_nar_s02_2: './assets/images/nar_s02_2.jpg',
    story_nar_s02_3: './assets/images/nar_s02_3.jpg',
    story_nar_s02_4: './assets/images/nar_s02_4.jpg',
    story_nar_s03_1: './assets/images/nar_s03_1.jpg',
    story_nar_s03_2: './assets/images/nar_s03_2.jpg',
    story_nar_s03_3: './assets/images/nar_s03_3.jpg',
    story_nar_s03_4: './assets/images/nar_s03_4.jpg',
    story_nar_s04_1: './assets/images/nar_s04_1.jpg',
    story_nar_s04_2: './assets/images/nar_s04_2.jpg',
    story_nar_s04_3: './assets/images/nar_s04_3.jpg',
    story_nar_s04_4: './assets/images/nar_s04_4.jpg',
    story_nar_s05_1: './assets/images/nar_s05_1.jpg',
    story_nar_s05_2: './assets/images/nar_s05_2.jpg',
    story_nar_s05_3: './assets/images/nar_s05_3.jpg',
    story_nar_s05_4: './assets/images/nar_s05_4.jpg',
    story_nar_s06_1: './assets/images/nar_s06_1.jpg',
    story_nar_s06_2: './assets/images/nar_s06_2.jpg',
    story_nar_s06_3: './assets/images/nar_s06_3.jpg',
    story_nar_s06_4: './assets/images/nar_s06_4.jpg',
    story_nar_s07_1: './assets/images/nar_s07_1.jpg',
    story_nar_s07_2: './assets/images/nar_s07_2.jpg',
    story_nar_s07_3: './assets/images/nar_s07_3.jpg',
    story_nar_s07_4: './assets/images/nar_s07_4.jpg',
    story_nar_s08_1: './assets/images/nar_s08_1.jpg',
    story_nar_s08_2: './assets/images/nar_s08_2.jpg',
    story_nar_s08_3: './assets/images/nar_s08_3.jpg',
    story_nar_s08_4: './assets/images/nar_s08_4.jpg',
    story_nar_s09_1: './assets/images/nar_s09_1.jpg',
    story_nar_s09_2: './assets/images/nar_s09_2.jpg',
    story_nar_s09_3: './assets/images/nar_s09_3.jpg',
    story_nar_s09_4: './assets/images/nar_s09_4.jpg',
    story_nar_s10_1: './assets/images/nar_s10_1.jpg',
    story_nar_s10_2: './assets/images/nar_s10_2.jpg',
    story_nar_s10_3: './assets/images/nar_s10_3.jpg',
    story_nar_s10_4: './assets/images/nar_s10_4.jpg',
    hk_mtr_map_bg: './assets/images/hk_mtr_map_bg.jpg',
    acc_school_cap: './assets/images/acc_school_cap.png',
    acc_tram_cap: './assets/images/acc_tram_cap.png',
    acc_dolphin_hat: './assets/images/acc_dolphin_hat.png',
    acc_bike_helmet: './assets/images/acc_bike_helmet.png',
    acc_gold_crown: './assets/images/acc_gold_crown.png',
    acc_artist_beret: './assets/images/acc_artist_beret.png',
    acc_magic_ears: './assets/images/acc_magic_ears.png',
    acc_berry_bow: './assets/images/acc_berry_bow.png',
    acc_chef_hat: './assets/images/acc_chef_hat.png',
    acc_tst_glasses: './assets/images/acc_tst_glasses.png',
    acc_peak_goggles: './assets/images/acc_peak_goggles.png',
    acc_heart_blush: './assets/images/acc_heart_blush.png',
    acc_star_glasses: './assets/images/acc_star_glasses.png',
    acc_round_glasses: './assets/images/acc_round_glasses.png',
    acc_sun_shades: './assets/images/acc_sun_shades.png',
    acc_star_cheek: './assets/images/acc_star_cheek.png',
    acc_flower_blush: './assets/images/acc_flower_blush.png',
    acc_detective_monocle: './assets/images/acc_detective_monocle.png',
    acc_mk_sneakers: './assets/images/acc_mk_sneakers.png',
    acc_harbour_halo: './assets/images/acc_harbour_halo.png',
    acc_star_cape: './assets/images/acc_star_cape.png',
    acc_rainbow_arc: './assets/images/acc_rainbow_arc.png',
    acc_music_notes: './assets/images/acc_music_notes.png',
    acc_bubble_ring: './assets/images/acc_bubble_ring.png',
    acc_angel_wings: './assets/images/acc_angel_wings.png',
    acc_sakura_petals: './assets/images/acc_sakura_petals.png',
    acc_lantern_glow: './assets/images/acc_lantern_glow.png',
    'word_g-ch-1': './assets/images/word_g-ch-1.jpg',
    'word_g-ch-2': './assets/images/word_g-ch-2.jpg',
    'word_g-ch-3': './assets/images/word_g-ch-3.jpg',
    'word_g-ch-4': './assets/images/word_g-ch-4.jpg',
    'word_g-ch-5': './assets/images/word_g-ch-5.jpg',
    'word_g-wh-1': './assets/images/word_g-wh-1.jpg',
    'word_d-wt-5': './assets/images/word_g-wh-1.jpg',
    'word_g-wh-2': './assets/images/word_g-wh-2.jpg',
    'word_n-wt-2': './assets/images/word_g-wh-2.jpg',
    'word_g-wh-3': './assets/images/word_g-wh-3.jpg',
    'word_g-wh-4': './assets/images/word_g-wh-4.jpg',
    'word_g-wh-5': './assets/images/word_g-wh-5.jpg',
    'word_g-wt-1': './assets/images/word_g-wt-1.jpg',
    'word_g-wt-2': './assets/images/word_g-wt-2.jpg',
    'word_g-wt-3': './assets/images/word_g-wt-3.jpg',
    'word_g-wt-4': './assets/images/word_g-wt-4.jpg',
    'word_g-wt-5': './assets/images/word_g-wt-5.jpg',
    'word_z-ch-1': './assets/images/word_z-ch-1.jpg',
    'word_z-ch-2': './assets/images/word_z-ch-2.jpg',
    'word_z-ch-3': './assets/images/word_z-ch-3.jpg',
    'word_z-ch-4': './assets/images/word_z-ch-4.jpg',
    'word_z-ch-5': './assets/images/word_z-ch-5.jpg',
    'word_z-wh-1': './assets/images/word_z-wh-1.jpg',
    'word_z-wh-2': './assets/images/word_z-wh-2.jpg',
    'word_c-wt-2': './assets/images/word_z-wh-2.jpg',
    'word_z-wh-3': './assets/images/word_z-wh-3.jpg',
    'word_z-wh-4': './assets/images/word_z-wh-4.jpg',
    'word_k-wt-2': './assets/images/word_z-wh-4.jpg',
    'word_z-wh-5': './assets/images/word_z-wh-5.jpg',
    'word_z-wt-1': './assets/images/word_z-wt-1.jpg',
    'word_z-wt-2': './assets/images/word_z-wt-2.jpg',
    'word_z-wt-3': './assets/images/word_z-wt-3.jpg',
    'word_z-wt-4': './assets/images/word_z-wt-4.jpg',
    'word_z-wt-5': './assets/images/word_z-wt-5.jpg',
    'word_d-ch-1': './assets/images/word_d-ch-1.jpg',
    'word_d-ch-2': './assets/images/word_d-ch-2.jpg',
    'word_d-ch-3': './assets/images/word_d-ch-3.jpg',
    'word_d-ch-4': './assets/images/word_d-ch-4.jpg',
    'word_d-ch-5': './assets/images/word_d-ch-5.jpg',
    'word_d-wh-1': './assets/images/word_d-wh-1.jpg',
    'word_d-wh-2': './assets/images/word_d-wh-2.jpg',
    'word_d-wh-3': './assets/images/word_d-wh-3.jpg',
    'word_d-wh-4': './assets/images/word_d-wh-4.jpg',
    'word_d-wh-5': './assets/images/word_d-wh-5.jpg',
    'word_d-wt-1': './assets/images/word_d-wt-1.jpg',
    'word_d-wt-2': './assets/images/word_d-wt-2.jpg',
    'word_d-wt-3': './assets/images/word_d-wt-3.jpg',
    'word_d-wt-4': './assets/images/word_d-wt-4.jpg',
    'word_n-ch-1': './assets/images/word_n-ch-1.jpg',
    'word_n-ch-2': './assets/images/word_n-ch-2.jpg',
    'word_n-ch-3': './assets/images/word_n-ch-3.jpg',
    'word_n-ch-4': './assets/images/word_n-ch-4.jpg',
    'word_n-ch-5': './assets/images/word_n-ch-5.jpg',
    'word_n-wh-1': './assets/images/word_n-wh-1.jpg',
    'word_n-wh-2': './assets/images/word_n-wh-2.jpg',
    'word_n-wh-3': './assets/images/word_n-wh-3.jpg',
    'word_n-wh-4': './assets/images/word_n-wh-4.jpg',
    'word_n-wh-5': './assets/images/word_n-wh-5.jpg',
    'word_s-ch-1': './assets/images/word_s-ch-1.jpg',
    'word_s-ch-2': './assets/images/word_s-ch-2.jpg',
    'word_s-ch-3': './assets/images/word_s-ch-3.jpg',
    'word_s-ch-4': './assets/images/word_s-ch-4.jpg',
    'word_s-ch-5': './assets/images/word_s-ch-5.jpg',
    'word_s-wh-1': './assets/images/word_s-wh-1.jpg',
    'word_s-wh-2': './assets/images/word_s-wh-2.jpg',
    'word_s-wh-3': './assets/images/word_s-wh-3.jpg',
    'word_s-wh-4': './assets/images/word_s-wh-4.jpg',
    'word_s-wh-5': './assets/images/word_s-wh-5.jpg',
    'word_s-wt-1': './assets/images/word_s-wt-1.jpg',
    'word_s-wt-2': './assets/images/word_s-wt-2.jpg',
    'word_s-wt-3': './assets/images/word_s-wt-3.jpg',
    'word_s-wt-4': './assets/images/word_s-wt-4.jpg',
    'word_s-wt-5': './assets/images/word_s-wt-5.jpg',
    'word_c-ch-1': './assets/images/word_c-ch-1.jpg',
    'word_c-ch-2': './assets/images/word_c-ch-2.jpg',
    'word_c-ch-3': './assets/images/word_c-ch-3.jpg',
    'word_c-ch-4': './assets/images/word_c-ch-4.jpg',
    'word_c-ch-5': './assets/images/word_c-ch-5.jpg',
    'word_c-wh-1': './assets/images/word_c-wh-1.jpg',
    'word_c-wh-2': './assets/images/word_c-wh-2.jpg',
    'word_c-wh-3': './assets/images/word_c-wh-3.jpg',
    'word_c-wh-4': './assets/images/word_c-wh-4.jpg',
    'word_c-wh-5': './assets/images/word_c-wh-5.jpg',
    'word_c-wt-1': './assets/images/word_c-wt-1.jpg',
    'word_c-wt-3': './assets/images/word_c-wt-3.jpg',
    'word_c-wt-4': './assets/images/word_c-wt-4.jpg',
    'word_c-wt-5': './assets/images/word_c-wt-5.jpg',
    'word_m-ch-1': './assets/images/word_m-ch-1.jpg',
    'word_m-ch-2': './assets/images/word_m-ch-2.jpg',
    'word_m-ch-3': './assets/images/word_m-ch-3.jpg',
    'word_m-ch-4': './assets/images/word_m-ch-4.jpg',
    'word_m-ch-5': './assets/images/word_m-ch-5.jpg',
    'word_m-wh-1': './assets/images/word_m-wh-1.jpg',
    'word_m-wh-2': './assets/images/word_m-wh-2.jpg',
    'word_m-wh-3': './assets/images/word_m-wh-3.jpg',
    'word_m-wh-4': './assets/images/word_m-wh-4.jpg',
    'word_m-wh-5': './assets/images/word_m-wh-5.jpg',
    'word_m-wt-1': './assets/images/word_m-wt-1.jpg',
    'word_m-wt-2': './assets/images/word_m-wt-2.jpg',
    'word_m-wt-3': './assets/images/word_m-wt-3.jpg',
    'word_m-wt-4': './assets/images/word_m-wt-4.jpg',
    'word_m-wt-5': './assets/images/word_m-wt-5.jpg',
    'word_n-wt-1': './assets/images/word_n-wt-1.jpg',
    'word_n-wt-3': './assets/images/word_n-wt-3.jpg',
    'word_n-wt-4': './assets/images/word_n-wt-4.jpg',
    'word_n-wt-5': './assets/images/word_n-wt-5.jpg',
    'word_k-ch-1': './assets/images/word_k-ch-1.jpg',
    'word_k-ch-2': './assets/images/word_k-ch-2.jpg',
    'word_k-ch-3': './assets/images/word_k-ch-3.jpg',
    'word_k-ch-4': './assets/images/word_k-ch-4.jpg',
    'word_k-ch-5': './assets/images/word_k-ch-5.jpg',
    'word_k-wh-1': './assets/images/word_k-wh-1.jpg',
    'word_k-wh-2': './assets/images/word_k-wh-2.jpg',
    'word_k-wh-3': './assets/images/word_k-wh-3.jpg',
    'word_k-wh-4': './assets/images/word_k-wh-4.jpg',
    'word_k-wh-5': './assets/images/word_k-wh-5.jpg',
    'word_k-wt-1': './assets/images/word_k-wt-1.jpg',
    'word_k-wt-3': './assets/images/word_k-wt-3.jpg',
    'word_k-wt-4': './assets/images/word_k-wt-4.jpg',
    'word_k-wt-5': './assets/images/word_k-wt-5.jpg',
    acc_voice_speaker_cap: './assets/images/acc_voice_speaker_cap.png',
    acc_star_ferry_cap: './assets/images/acc_star_ferry_cap.png',
    acc_dimsum_basket_hat: './assets/images/acc_dimsum_basket_hat.png',
    acc_rainbow_wizard_hat: './assets/images/acc_rainbow_wizard_hat.png',
    acc_cable_car_aviator: './assets/images/acc_cable_car_aviator.png',
    acc_lion_dance_hood: './assets/images/acc_lion_dance_hood.png',
    acc_eggtart_beret: './assets/images/acc_eggtart_beret.png',
    acc_storybook_pop_crown: './assets/images/acc_storybook_pop_crown.png',
    acc_postman_dove_hat: './assets/images/acc_postman_dove_hat.png',
    acc_space_com_helmet: './assets/images/acc_space_com_helmet.png',
    acc_storyteller_specs: './assets/images/acc_storyteller_specs.png',
    acc_dingding_tram_goggles: './assets/images/acc_dingding_tram_goggles.png',
    acc_speech_bubble_blush: './assets/images/acc_speech_bubble_blush.png',
    acc_celestial_monocle: './assets/images/acc_celestial_monocle.png',
    acc_rainbow_candy_glasses: './assets/images/acc_rainbow_candy_glasses.png',
    acc_kid_scientist_goggles: './assets/images/acc_kid_scientist_goggles.png',
    acc_lemon_iced_shades: './assets/images/acc_lemon_iced_shades.png',
    acc_kitten_whiskers_blush: './assets/images/acc_kitten_whiskers_blush.png',
    acc_heart_star_mismatch: './assets/images/acc_heart_star_mismatch.png',
    acc_phonics_sparkle_decals: './assets/images/acc_phonics_sparkle_decals.png',
    acc_candy_orbit_aura: './assets/images/acc_candy_orbit_aura.png',
    acc_flying_books_aura: './assets/images/acc_flying_books_aura.png',
    acc_block_step_sparkles: './assets/images/acc_block_step_sparkles.png',
    acc_victoria_firework_halo: './assets/images/acc_victoria_firework_halo.png',
    acc_tram_track_trail: './assets/images/acc_tram_track_trail.png',
    acc_lion_rock_dawn_cape: './assets/images/acc_lion_rock_dawn_cape.png',
    acc_speech_bubble_halo: './assets/images/acc_speech_bubble_halo.png',
    acc_magic_star_wand: './assets/images/acc_magic_star_wand.png',
    acc_bird_chorus_aura: './assets/images/acc_bird_chorus_aura.png',
    acc_dimsum_picnic_pack: './assets/images/acc_dimsum_picnic_pack.png',
    food_croissant: './assets/images/food_croissant.jpg',
    food_pineapple_bun: './assets/images/food_pineapple_bun.jpg',
    food_fried_rice: './assets/images/food_fried_rice.jpg',
    food_spaghetti: './assets/images/food_spaghetti.jpg',
    food_hargow: './assets/images/food_hargow.jpg',
    food_eggtart: './assets/images/food_eggtart.jpg',
    food_pancakes: './assets/images/food_pancakes.jpg',
    food_pumpkin_soup: './assets/images/food_pumpkin_soup.jpg',
    'word_g-cv-1': './assets/images/word_g-cv-1.jpg',
    'word_g-cv-2': './assets/images/word_g-cv-2.jpg',
    'word_g-cv-3': './assets/images/word_g-cv-3.jpg',
    'word_z-cv-1': './assets/images/word_z-cv-1.jpg',
    'word_z-cv-2': './assets/images/word_z-cv-2.jpg',
    'word_z-cv-3': './assets/images/word_z-cv-3.jpg',
    'word_z-cv-4': './assets/images/word_z-cv-4.jpg',
    'word_d-cv-1': './assets/images/word_d-cv-1.jpg',
    'word_d-cv-2': './assets/images/word_d-cv-2.jpg',
    'word_d-cv-3': './assets/images/word_d-cv-3.jpg',
    'word_d-cv-4': './assets/images/word_d-cv-4.jpg',
    'word_s-cv-1': './assets/images/word_s-cv-1.jpg',
    'word_s-cv-2': './assets/images/word_s-cv-2.jpg',
    'word_s-cv-3': './assets/images/word_s-cv-3.jpg',
    'word_s-cv-4': './assets/images/word_s-cv-4.jpg',
    'word_c-cv-1': './assets/images/word_c-cv-1.jpg',
    'word_c-cv-2': './assets/images/word_c-cv-2.jpg',
    'word_c-cv-3': './assets/images/word_c-cv-3.jpg',
    'word_c-cv-4': './assets/images/word_c-cv-4.jpg',
    cs_rain_cloud: './assets/images/cs_rain_cloud.jpg',
    cs_yellow_umbrella: './assets/images/cs_yellow_umbrella.jpg',
    cs_late_clock: './assets/images/cs_late_clock.jpg',
    cs_sleepy_desk: './assets/images/cs_sleepy_desk.jpg',
    cs_study_desk: './assets/images/cs_study_desk.jpg',
    cs_star_trophy: './assets/images/cs_star_trophy.jpg',
    cs_music_notes: './assets/images/cs_music_notes.jpg',
    cs_paint_canvas: './assets/images/cs_paint_canvas.jpg',
    cs_cook_pot: './assets/images/cs_cook_pot.jpg',
    cs_happy_talk: './assets/images/cs_happy_talk.jpg',
    cs_tram_window: './assets/images/cs_tram_window.jpg',
    cs_scenic_city: './assets/images/cs_scenic_city.jpg',
    cs_sunny_sky: './assets/images/cs_sunny_sky.jpg',
    cs_park_kite: './assets/images/cs_park_kite.jpg',
    cs_lost_card: './assets/images/cs_lost_card.jpg',
    cs_mtr_helper: './assets/images/cs_mtr_helper.jpg',
    cs_homework_done: './assets/images/cs_homework_done.jpg',
    cs_storybook_read: './assets/images/cs_storybook_read.jpg',
    cs_light_rain: './assets/images/cs_light_rain.jpg',
    cs_boy_jogging: './assets/images/cs_boy_jogging.jpg',
    cs_hard_puzzle: './assets/images/cs_hard_puzzle.jpg',
    cs_idea_bulb: './assets/images/cs_idea_bulb.jpg',
    cs_small_puppy: './assets/images/cs_small_puppy.jpg',
    cs_brave_guard: './assets/images/cs_brave_guard.jpg',
    cs_goal_medal: './assets/images/cs_goal_medal.jpg',
    cs_bright_smile: './assets/images/cs_bright_smile.jpg',
    cs_brush_teeth: './assets/images/cs_brush_teeth.jpg',
    cs_happy_pet_goal: './assets/images/cs_happy_pet_goal.jpg',
    cs_speech_practice: './assets/images/cs_speech_practice.jpg',
    cs_tidy_together: './assets/images/cs_tidy_together.jpg',
    cs_neat_classroom: './assets/images/cs_neat_classroom.jpg',
    cs_collect_stars: './assets/images/cs_collect_stars.jpg',
    cs_ferris_happy: './assets/images/cs_ferris_happy.jpg',
    dash_comprehension: './assets/images/dash_comprehension.jpg',
    dash_reading: './assets/images/dash_reading.jpg',
    dash_social: './assets/images/dash_social.jpg'
  };

  function getAssetUrl(key) {
    if (!key) return null;
    const overrides = window.FUNG_ASSET_OVERRIDES || {};
    if (Object.prototype.hasOwnProperty.call(overrides, key)) {
      return overrides[key];
    }
    return DEFAULT_ASSETS[key] || null;
  }

  function safeAttrUrl(url) {
    return String(url || '').replace(/"/g, '&quot;');
  }

  const WC_DEFS = `
    <defs>
      <filter id="wc-soft" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="2" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <radialGradient id="wash-sun" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="#FEF3C7" stop-opacity="0.95"/>
        <stop offset="70%" stop-color="#FDE68A" stop-opacity="0.48"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="wash-sky" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.95"/>
        <stop offset="70%" stop-color="#BAE6FD" stop-opacity="0.48"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#BAE6FD"/>
        <stop offset="65%" stop-color="#E0F2FE"/>
        <stop offset="100%" stop-color="#FEF9C3"/>
      </linearGradient>
      <linearGradient id="gold-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FDE047"/>
        <stop offset="100%" stop-color="#F59E0B"/>
      </linearGradient>
      <linearGradient id="blazer-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7DD3FC"/>
        <stop offset="100%" stop-color="#3B82F6"/>
      </linearGradient>
    </defs>
  `;

  function getFungSirSVG(mood = 'happy') {
    const mouthPath =
      mood === 'celebrate'
        ? 'M88 106 Q100 122 112 106 Z'
        : mood === 'tip'
        ? 'M92 109 Q100 115 108 109'
        : 'M89 107 Q100 117 111 107';
    const mouthFill = mood === 'celebrate' ? '#FB7185' : 'none';
    const wandGroup =
      mood === 'tip'
        ? `<g transform="translate(148, 96) rotate(12)">
             <line x1="0" y1="44" x2="0" y2="8" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>
             <path d="M0 -8 L5 2 L16 3 L7 10 L10 21 L0 15 L-10 21 L-7 10 L-16 3 L-5 2 Z" fill="url(#gold-grad)" stroke="#D97706" stroke-width="1.5"/>
           </g>`
        : `<g transform="translate(152, 84) rotate(18)">
             <line x1="0" y1="56" x2="0" y2="8" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>
             <path d="M0 -9 L5 2 L17 4 L8 11 L11 22 L0 16 L-11 22 L-8 11 L-17 4 L-5 2 Z" fill="url(#gold-grad)" stroke="#D97706" stroke-width="1.5"/>
             <circle cx="-18" cy="-8" r="3" fill="#FBBF24"/>
             <circle cx="18" cy="-12" r="2.5" fill="#38BDF8"/>
             <circle cx="12" cy="-24" r="3.5" fill="#FDE047"/>
           </g>`;

    return `
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="馮Sir輕西裝專業卡通插畫">
        ${WC_DEFS}
        <rect width="200" height="200" fill="#FFFFFF"/>
        <circle cx="82" cy="86" r="72" fill="url(#wash-sky)"/>
        <circle cx="132" cy="118" r="58" fill="url(#wash-sun)"/>
        <path d="M44 190 C46 144 65 133 100 133 C135 133 154 144 156 190 Z" fill="#60A5FA" stroke="#1D4ED8" stroke-width="2.2"/>
        <path d="M62 152 L55 188 M138 152 L145 188" stroke="#2563EB" stroke-width="1.8" opacity="0.45"/>
        <path d="M84 134 L100 176 L116 134 Z" fill="#FFFFFF" stroke="#DBEAFE" stroke-width="1.5"/>
        <path d="M84 134 L94 147 L100 139 L106 147 L116 134" fill="#F8FAFC" stroke="#3B82F6" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M84 134 L70 144 L76 156 L70 162 L97 176 Z" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M116 134 L130 144 L124 156 L130 162 L103 176 Z" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M122 174 L137 174 L135 167 L125 167 Z" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.3"/>
        <path d="M77 152 L79 156 L84 157 L80 160 L81 165 L77 162 L73 165 L74 160 L70 157 L75 156 Z" fill="#FBBF24" stroke="#D97706" stroke-width="0.9"/>
        <circle cx="100" cy="182" r="2.8" fill="#1E40AF"/>
        <rect x="91" y="121" width="18" height="17" rx="8" fill="#FDE1C6"/>
        <circle cx="62" cy="92" r="9" fill="#FDE1C6" stroke="#D9A074" stroke-width="1.8"/>
        <circle cx="138" cy="92" r="9" fill="#FDE1C6" stroke="#D9A074" stroke-width="1.8"/>
        <ellipse cx="100" cy="88" rx="38" ry="40" fill="#FFE6CE" stroke="#D9A074" stroke-width="2"/>
        <ellipse cx="76" cy="99" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.45"/>
        <ellipse cx="124" cy="99" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.45"/>
        <path d="M61 84 C58 50 78 35 102 35 C126 35 143 51 139 84 C136 69 127 60 116 60 C106 60 100 54 92 60 C81 66 67 66 61 84 Z" fill="#4B3832" stroke="#3B2A25" stroke-width="2"/>
        <path d="M74 47 Q95 39 116 48" fill="none" stroke="#6D534A" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
        <path d="M78 76 Q85 72 91 76 M109 76 Q115 72 122 76" fill="none" stroke="#4B3832" stroke-width="2.3" stroke-linecap="round"/>
        ${
          mood === 'celebrate'
            ? `<path d="M79 88 Q85 82 91 88 M109 88 Q115 82 121 88" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>`
            : `<circle cx="85" cy="88" r="4.3" fill="#1E293B"/><circle cx="86.6" cy="86.4" r="1.5" fill="#FFFFFF"/>
               <circle cx="115" cy="88" r="4.3" fill="#1E293B"/><circle cx="116.6" cy="86.4" r="1.5" fill="#FFFFFF"/>`
        }
        <circle cx="85" cy="88" r="12" fill="rgba(255,255,255,0.22)" stroke="#334155" stroke-width="2.4"/>
        <circle cx="115" cy="88" r="12" fill="rgba(255,255,255,0.22)" stroke="#334155" stroke-width="2.4"/>
        <line x1="97" y1="88" x2="103" y2="88" stroke="#334155" stroke-width="2.4"/>
        <line x1="63" y1="86" x2="73" y2="87" stroke="#334155" stroke-width="2"/>
        <line x1="127" y1="87" x2="137" y2="86" stroke="#334155" stroke-width="2"/>
        <path d="M99 95 Q101 99 98 100" fill="none" stroke="#D19A6E" stroke-width="2" stroke-linecap="round"/>
        <path d="${mouthPath}" fill="${mouthFill}" stroke="#9A3412" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${wandGroup}
        <circle cx="148" cy="142" r="10" fill="#FFE6CE" stroke="#D9A074" stroke-width="2"/>
        <path d="M36 52 L39 58 L45 60 L39 62 L36 68 L33 62 L27 60 L33 58 Z" fill="#FBBF24"/>
      </svg>
    `;
  }

  function getFungSirMedia(mood = 'happy', className = 'art-img') {
    const url = getAssetUrl(`fung_sir_${mood}`) || getAssetUrl('fung_sir');
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="馮Sir日系療癒手繪插畫" class="${className}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit;" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><span style="display:none;width:100%;height:100%;">${getFungSirSVG(mood)}</span>`;
    }
    return getFungSirSVG(mood);
  }

  function getLandmarkBackdropContent(landmarkId) {
    switch (landmarkId) {
      case 'cafe':
        return `
          <rect width="400" height="300" fill="url(#sky-grad)"/>
          <circle cx="330" cy="56" r="32" fill="#FEF08A" opacity="0.85"/>
          <rect x="30" y="95" width="340" height="165" rx="18" fill="#FFFBEB" stroke="#F59E0B" stroke-width="3"/>
          <path d="M24 108 L376 108 L364 140 L36 140 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/>
          <path d="M74 108 L114 108 L110 140 L70 140 Z M154 108 L194 108 L194 140 L154 140 Z M234 108 L274 108 L278 140 L238 140 Z M314 108 L354 108 L360 140 L320 140 Z" fill="#FEF08A"/>
          <rect x="64" y="160" width="130" height="72" rx="10" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2.5"/>
          <ellipse cx="98" cy="216" rx="18" ry="10" fill="#D97706"/><ellipse cx="98" cy="212" rx="14" ry="7" fill="#FDE047"/>
          <ellipse cx="144" cy="216" rx="18" ry="10" fill="#D97706"/><ellipse cx="144" cy="212" rx="14" ry="7" fill="#FDE047"/>
          <rect x="0" y="255" width="400" height="45" fill="#BAE6FD"/>
        `;
      case 'tram':
        return `
          <rect width="400" height="300" fill="url(#sky-grad)"/>
          <circle cx="72" cy="58" r="30" fill="#FEF08A" opacity="0.85"/>
          <rect x="30" y="88" width="54" height="150" rx="8" fill="#E0F2FE" stroke="#BAE6FD" stroke-width="2"/>
          <rect x="96" y="64" width="62" height="174" rx="8" fill="#FEF9C3" stroke="#FDE68A" stroke-width="2"/>
          <rect x="260" y="76" width="58" height="162" rx="8" fill="#E0F2FE" stroke="#BAE6FD" stroke-width="2"/>
          <g transform="translate(112, 114)">
            <rect x="0" y="0" width="176" height="118" rx="18" fill="#38BDF8" stroke="#0284C7" stroke-width="3"/>
            <rect x="0" y="54" width="176" height="14" fill="#FDE047"/>
            <rect x="16" y="14" width="38" height="32" rx="6" fill="#FFFFFF"/>
            <rect x="68" y="14" width="40" height="32" rx="6" fill="#FFFFFF"/>
            <rect x="122" y="14" width="38" height="32" rx="6" fill="#FFFFFF"/>
            <rect x="16" y="76" width="38" height="30" rx="6" fill="#FFFFFF"/>
            <rect x="68" y="76" width="40" height="30" rx="6" fill="#FFFFFF"/>
            <rect x="122" y="76" width="38" height="30" rx="6" fill="#FFFFFF"/>
            <circle cx="42" cy="120" r="11" fill="#334155"/><circle cx="134" cy="120" r="11" fill="#334155"/>
          </g>
          <rect x="0" y="236" width="400" height="64" fill="#CBD5E1"/>
        `;
      case 'ferry':
        return `
          <rect width="400" height="300" fill="url(#sky-grad)"/>
          <circle cx="326" cy="58" r="28" fill="#FDE047"/>
          <path d="M0 175 Q90 120 190 155 Q290 118 400 165 L400 200 L0 200 Z" fill="#BAE6FD" opacity="0.85"/>
          <rect x="0" y="190" width="400" height="110" fill="#7DD3FC"/>
          <g transform="translate(106, 152)">
            <path d="M12 52 L176 52 L164 76 L24 76 Z" fill="#0284C7" stroke="#0369A1" stroke-width="2.5"/>
            <rect x="24" y="24" width="140" height="28" rx="6" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5"/>
            <rect x="36" y="31" width="22" height="14" rx="3" fill="#BAE6FD"/>
            <rect x="68" y="31" width="22" height="14" rx="3" fill="#BAE6FD"/>
            <rect x="100" y="31" width="22" height="14" rx="3" fill="#BAE6FD"/>
            <rect x="132" y="31" width="22" height="14" rx="3" fill="#BAE6FD"/>
            <rect x="84" y="6" width="20" height="18" rx="4" fill="#FBBF24"/>
          </g>
        `;
      case 'peak':
        return `
          <rect width="400" height="300" fill="url(#sky-grad)"/>
          <circle cx="88" cy="64" r="32" fill="#FEF08A"/>
          <path d="M0 210 Q110 135 220 190 Q310 140 400 195 L400 300 L0 300 Z" fill="#86EFAC"/>
          <path d="M134 152 L266 152 L248 186 L152 186 Z" fill="#FFFFFF" stroke="#38BDF8" stroke-width="3"/>
          <rect x="166" y="186" width="68" height="24" fill="#BAE6FD"/>
          <circle cx="68" cy="242" r="10" fill="#FDE047"/><circle cx="332" cy="248" r="11" fill="#FBBF24"/>
        `;
      case 'ferris':
        return `
          <rect width="400" height="300" fill="url(#sky-grad)"/>
          <circle cx="68" cy="56" r="24" fill="#FEF08A"/>
          <g transform="translate(200, 134)">
            <circle cx="0" cy="0" r="78" fill="none" stroke="#FFFFFF" stroke-width="5"/>
            <circle cx="0" cy="0" r="64" fill="none" stroke="#BAE6FD" stroke-width="2.5"/>
            <line x1="0" y1="-78" x2="0" y2="78" stroke="#FFFFFF" stroke-width="2"/>
            <line x1="-78" y1="0" x2="78" y2="0" stroke="#FFFFFF" stroke-width="2"/>
            <circle cx="0" cy="-78" r="10" fill="#FBBF24"/><circle cx="78" cy="0" r="10" fill="#38BDF8"/>
            <circle cx="0" cy="78" r="10" fill="#FBBF24"/><circle cx="-78" cy="0" r="10" fill="#38BDF8"/>
            <path d="M-38 112 L0 0 L38 112" fill="none" stroke="#0284C7" stroke-width="6" stroke-linecap="round"/>
            <circle cx="0" cy="0" r="10" fill="#F59E0B"/>
          </g>
          <rect x="0" y="242" width="400" height="58" fill="#7DD3FC"/>
        `;
      case 'ocean_park':
        return `
          <rect width="400" height="300" fill="url(#sky-grad)"/>
          <circle cx="84" cy="56" r="28" fill="#FEF08A"/>
          <line x1="0" y1="74" x2="400" y2="50" stroke="#0284C7" stroke-width="2.5" stroke-dasharray="6 4"/>
          <rect x="272" y="64" width="38" height="28" rx="9" fill="#FBBF24" stroke="#D97706" stroke-width="2.5"/>
          <path d="M0 198 Q100 162 200 194 T400 186 L400 300 L0 300 Z" fill="#67E8F9"/>
          <path d="M0 232 Q120 212 240 236 T400 226 L400 300 L0 300 Z" fill="#22D3EE" opacity="0.65"/>
          <path d="M138 206 Q165 138 216 178 Q192 184 182 206 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/>
          <circle cx="192" cy="172" r="3" fill="#0F172A"/>
        `;
      case 'tai_po':
        return `
          <rect width="400" height="300" fill="url(#sky-grad)"/>
          <circle cx="316" cy="58" r="28" fill="#FEF08A"/>
          <path d="M0 176 Q140 128 280 172 L400 156 L400 220 L0 220 Z" fill="#BAE6FD"/>
          <rect x="0" y="196" width="400" height="54" fill="#86EFAC"/>
          <rect x="0" y="242" width="400" height="58" fill="#4ADE80"/>
          <circle cx="152" cy="242" r="20" fill="none" stroke="#0284C7" stroke-width="4"/>
          <circle cx="222" cy="242" r="20" fill="none" stroke="#0284C7" stroke-width="4"/>
          <path d="M152 242 L182 214 L208 214 L222 242 M182 214 L190 242 L152 242" fill="none" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="308" y="162" width="12" height="44" rx="4" fill="#92400E"/>
          <circle cx="314" cy="144" r="28" fill="#22C55E"/>
        `;
      case 'west_kowloon':
        return `
          <rect width="400" height="300" fill="#FEF3C7"/>
          <rect width="400" height="200" fill="#FDE68A" opacity="0.65"/>
          <circle cx="200" cy="118" r="46" fill="#FB7185" opacity="0.35"/>
          <rect x="0" y="172" width="400" height="40" fill="#7DD3FC" opacity="0.8"/>
          <path d="M84 180 L316 180 L292 128 L108 128 Z" fill="#FFFBEB" stroke="#EC4899" stroke-width="2.5"/>
          <path d="M0 210 Q180 192 400 214 L400 300 L0 300 Z" fill="#86EFAC"/>
          <circle cx="110" cy="248" r="8" fill="#F472B6"/>
          <circle cx="290" cy="244" r="9" fill="#A855F7"/>
        `;
      case 'disney':
        return `
          <rect width="400" height="300" fill="#E0F2FE"/>
          <circle cx="88" cy="64" r="18" fill="#FDE047" opacity="0.9"/>
          <circle cx="316" cy="70" r="22" fill="#F9A8D4" opacity="0.65"/>
          <path d="M88 64 l4-14 M88 64 l14-4 M88 64 l-14 4 M316 70 l5-16 M316 70 l16-4" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"/>
          <rect x="132" y="148" width="136" height="106" rx="10" fill="#FCE7F3" stroke="#A855F7" stroke-width="2.5"/>
          <rect x="176" y="104" width="48" height="150" rx="6" fill="#EDE9FE" stroke="#8B5CF6" stroke-width="2.5"/>
          <polygon points="176,104 200,56 224,104" fill="#A855F7" stroke="#7E22CE" stroke-width="2"/>
          <polygon points="128,148 152,110 176,148" fill="#F472B6"/>
          <polygon points="224,148 248,110 272,148" fill="#F472B6"/>
          <path d="M182 254 v-36 a18 18 0 0 1 36 0 v36 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2"/>
          <rect x="0" y="252" width="400" height="48" fill="#BBF7D0"/>
        `;
      case 'school':
      default:
        return `
          <rect width="400" height="300" fill="url(#sky-grad)"/>
          <circle cx="332" cy="56" r="30" fill="#FEF08A" opacity="0.9"/>
          <ellipse cx="90" cy="64" rx="34" ry="16" fill="#FFFFFF" opacity="0.9"/>
          <rect x="76" y="112" width="248" height="132" rx="16" fill="#FFFBEB" stroke="#FBBF24" stroke-width="3"/>
          <path d="M62 118 L200 58 L338 118 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="200" cy="96" r="14" fill="#FEF08A" stroke="#F59E0B" stroke-width="2"/>
          <rect x="178" y="180" width="44" height="64" rx="10" fill="#7DD3FC" stroke="#0284C7" stroke-width="2.5"/>
          <rect x="104" y="144" width="44" height="38" rx="8" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2"/>
          <rect x="252" y="144" width="44" height="38" rx="8" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2"/>
          <rect x="0" y="242" width="400" height="58" fill="#BBF7D0"/>
        `;
    }
  }

  function getLandmarkThumbMedia(landmarkId) {
    const url = getAssetUrl(`landmark_${landmarkId}`);
    const svg = `
      <svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="香港魔法地標插畫">
        ${WC_DEFS}
        <g transform="translate(0, -24)">
          ${getLandmarkBackdropContent(landmarkId)}
        </g>
        <path d="M356 26 L360 36 L370 38 L360 42 L356 52 L352 42 L342 38 L352 36 Z" fill="#FBBF24"/>
      </svg>
    `;
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="香港魔法地標風景" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><span style="display:none;width:100%;height:100%;">${svg}</span>`;
    }
    return svg;
  }

  function getPetBodyGroup(petId, happyBoost = false) {
    const eyes = (lx, rx, y, r = 5.2) =>
      happyBoost
        ? `<path d="M${lx - 6} ${y} Q${lx} ${y - 7} ${lx + 6} ${y} M${rx - 6} ${y} Q${rx} ${y - 7} ${rx + 6} ${y}" fill="none" stroke="#1E293B" stroke-width="3.2" stroke-linecap="round"/>`
        : `<circle cx="${lx}" cy="${y}" r="${r}" fill="#1E293B"/><circle cx="${lx + 1.8}" cy="${y - 1.8}" r="${Math.max(1.5, r * 0.36)}" fill="#FFFFFF"/>
           <circle cx="${rx}" cy="${y}" r="${r}" fill="#1E293B"/><circle cx="${rx + 1.8}" cy="${y - 1.8}" r="${Math.max(1.5, r * 0.36)}" fill="#FFFFFF"/>`;

    const cape = `
      <path d="M162 210 Q200 226 238 210 L246 234 Q200 248 154 234 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.2"/>
      <path d="M200 218 L203 226 L211 227 L205 232 L207 240 L200 235 L193 240 L195 232 L189 227 L197 226 Z" fill="#FDE047"/>
    `;

    switch (petId) {
      case 'dolphin':
        return `
          <g>
            <path d="M236 238 Q272 228 266 200 Q254 206 244 218" fill="#60A5FA" stroke="#0284C7" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M148 196 Q130 184 138 206" fill="#60A5FA" stroke="#0284C7" stroke-width="2.2"/>
            <path d="M252 196 Q270 184 262 206" fill="#60A5FA" stroke="#0284C7" stroke-width="2.2"/>
            <path d="M196 132 Q210 112 222 136" fill="#38BDF8" stroke="#0284C7" stroke-width="2.2"/>
            <ellipse cx="200" cy="238" rx="40" ry="34" fill="#7DD3FC" stroke="#0284C7" stroke-width="2.4"/>
            <ellipse cx="200" cy="242" rx="25" ry="23" fill="#F0F9FF"/>
            ${cape}
            <ellipse cx="200" cy="176" rx="46" ry="42" fill="#7DD3FC" stroke="#0284C7" stroke-width="2.4"/>
            <ellipse cx="200" cy="188" rx="34" ry="26" fill="#F0F9FF"/>
            <ellipse cx="168" cy="186" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.6"/>
            <ellipse cx="232" cy="186" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.6"/>
            ${eyes(181, 219, 174)}
            <path d="M189 190 Q200 201 211 190" fill="none" stroke="#0369A1" stroke-width="2.5" stroke-linecap="round"/>
          </g>`;
      case 'cat':
        return `
          <g>
            <path d="M242 246 Q276 232 268 196" fill="none" stroke="#FB923C" stroke-width="11" stroke-linecap="round"/>
            <ellipse cx="200" cy="238" rx="42" ry="34" fill="#FDBA74" stroke="#EA580C" stroke-width="2.4"/>
            <ellipse cx="200" cy="244" rx="25" ry="22" fill="#FFF7ED"/>
            ${cape}
            <path d="M158 156 L146 114 L184 138 Z" fill="#FDBA74" stroke="#EA580C" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M161 149 L153 126 L174 139 Z" fill="#FECDD3"/>
            <path d="M242 156 L254 114 L216 138 Z" fill="#FDBA74" stroke="#EA580C" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M239 149 L247 126 L226 139 Z" fill="#FECDD3"/>
            <ellipse cx="200" cy="174" rx="47" ry="41" fill="#FDBA74" stroke="#EA580C" stroke-width="2.4"/>
            <ellipse cx="200" cy="187" rx="34" ry="24" fill="#FFF7ED"/>
            <path d="M196 135 L200 146 L204 135 M184 138 L188 148 M216 138 L212 148" stroke="#EA580C" stroke-width="2.4" stroke-linecap="round"/>
            <ellipse cx="168" cy="188" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.6"/>
            <ellipse cx="232" cy="188" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.6"/>
            ${eyes(181, 219, 174)}
            <polygon points="196,184 204,184 200,189" fill="#FB7185"/>
            <path d="M190 193 Q195 200 200 193 Q205 200 210 193" fill="none" stroke="#9A3412" stroke-width="2.3" stroke-linecap="round"/>
            <path d="M158 182 L140 179 M158 189 L140 192 M242 182 L260 179 M242 189 L260 192" stroke="#9A3412" stroke-width="1.8" stroke-linecap="round"/>
          </g>`;
      case 'rabbit':
        return `
          <g>
            <circle cx="242" cy="248" r="13" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
            <ellipse cx="200" cy="238" rx="42" ry="34" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.3"/>
            ${cape}
            <ellipse cx="176" cy="110" rx="13" ry="38" transform="rotate(-10 176 110)" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.3"/>
            <ellipse cx="176" cy="112" rx="7" ry="26" transform="rotate(-10 176 112)" fill="#FECDD3"/>
            <ellipse cx="224" cy="110" rx="13" ry="38" transform="rotate(10 224 110)" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.3"/>
            <ellipse cx="224" cy="112" rx="7" ry="26" transform="rotate(10 224 112)" fill="#FECDD3"/>
            <ellipse cx="200" cy="176" rx="46" ry="40" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.3"/>
            <ellipse cx="170" cy="188" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.65"/>
            <ellipse cx="230" cy="188" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.65"/>
            ${eyes(181, 219, 174)}
            <ellipse cx="200" cy="184" rx="4.5" ry="3.2" fill="#FB7185"/>
            <path d="M191 192 Q196 198 200 192 Q204 198 209 192" fill="none" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>
          </g>`;
      case 'hamster':
        return `
          <g>
            <ellipse cx="200" cy="236" rx="46" ry="35" fill="#FDE68A" stroke="#D97706" stroke-width="2.3"/>
            <ellipse cx="200" cy="242" rx="29" ry="23" fill="#FFFBEB"/>
            ${cape}
            <circle cx="162" cy="142" r="14" fill="#FBBF24" stroke="#D97706" stroke-width="2.3"/>
            <circle cx="162" cy="142" r="7" fill="#FECDD3"/>
            <circle cx="238" cy="142" r="14" fill="#FBBF24" stroke="#D97706" stroke-width="2.3"/>
            <circle cx="238" cy="142" r="7" fill="#FECDD3"/>
            <ellipse cx="200" cy="176" rx="50" ry="42" fill="#FDE68A" stroke="#D97706" stroke-width="2.3"/>
            <ellipse cx="168" cy="190" rx="13" ry="10" fill="#FECDD3" opacity="0.8"/>
            <ellipse cx="232" cy="190" rx="13" ry="10" fill="#FECDD3" opacity="0.8"/>
            <ellipse cx="200" cy="189" rx="22" ry="16" fill="#FFFBEB"/>
            ${eyes(182, 218, 173)}
            <ellipse cx="200" cy="183" rx="4" ry="3" fill="#FB7185"/>
            <path d="M192 190 Q196 196 200 190 Q204 196 208 190" fill="none" stroke="#92400E" stroke-width="2.2" stroke-linecap="round"/>
          </g>`;
      case 'panda':
        return `
          <g>
            <ellipse cx="200" cy="238" rx="44" ry="34" fill="#FFFFFF" stroke="#334155" stroke-width="2.5"/>
            <ellipse cx="166" cy="264" rx="14" ry="10" fill="#334155"/>
            <ellipse cx="234" cy="264" rx="14" ry="10" fill="#334155"/>
            ${cape}
            <circle cx="160" cy="140" r="16" fill="#334155"/>
            <circle cx="240" cy="140" r="16" fill="#334155"/>
            <ellipse cx="200" cy="176" rx="48" ry="42" fill="#FFFFFF" stroke="#334155" stroke-width="2.5"/>
            <ellipse cx="179" cy="176" rx="13" ry="11" transform="rotate(-18 179 176)" fill="#334155"/>
            <ellipse cx="221" cy="176" rx="13" ry="11" transform="rotate(18 221 176)" fill="#334155"/>
            ${
              happyBoost
                ? `<path d="M173 176 Q179 169 185 176 M215 176 Q221 169 227 176" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>`
                : `<circle cx="179" cy="176" r="4" fill="#FFFFFF"/><circle cx="180" cy="175" r="1.6" fill="#1E293B"/>
                   <circle cx="221" cy="176" r="4" fill="#FFFFFF"/><circle cx="222" cy="175" r="1.6" fill="#1E293B"/>`
            }
            <ellipse cx="167" cy="192" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.6"/>
            <ellipse cx="233" cy="192" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.6"/>
            <ellipse cx="200" cy="187" rx="6" ry="4" fill="#334155"/>
            <path d="M190 195 Q195 201 200 195 Q205 201 210 195" fill="none" stroke="#334155" stroke-width="2.3" stroke-linecap="round"/>
          </g>`;
      case 'penguin':
        return `
          <g>
            <ellipse cx="174" cy="268" rx="14" ry="8" fill="#F59E0B" stroke="#D97706" stroke-width="2"/>
            <ellipse cx="226" cy="268" rx="14" ry="8" fill="#F59E0B" stroke="#D97706" stroke-width="2"/>
            <ellipse cx="152" cy="222" rx="12" ry="26" transform="rotate(18 152 222)" fill="#475569" stroke="#334155" stroke-width="2"/>
            <ellipse cx="248" cy="222" rx="12" ry="26" transform="rotate(-18 248 222)" fill="#475569" stroke="#334155" stroke-width="2"/>
            <ellipse cx="200" cy="234" rx="44" ry="38" fill="#475569" stroke="#334155" stroke-width="2.4"/>
            <ellipse cx="200" cy="238" rx="30" ry="30" fill="#FFFFFF"/>
            ${cape}
            <ellipse cx="200" cy="174" rx="45" ry="41" fill="#475569" stroke="#334155" stroke-width="2.4"/>
            <path d="M166 176 Q184 152 200 166 Q216 152 234 176 Q234 210 200 210 Q166 210 166 176 Z" fill="#FFFFFF"/>
            <ellipse cx="172" cy="188" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.65"/>
            <ellipse cx="228" cy="188" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.65"/>
            ${eyes(182, 218, 174)}
            <polygon points="192,184 208,184 200,195" fill="#FBBF24" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>
          </g>`;
      case 'corgi':
        return `
          <g>
            <ellipse cx="200" cy="240" rx="45" ry="32" fill="#F59E0B" stroke="#B45309" stroke-width="2.4"/>
            <ellipse cx="200" cy="245" rx="28" ry="21" fill="#FFFFFF"/>
            <ellipse cx="172" cy="267" rx="13" ry="8" fill="#FFFFFF" stroke="#B45309" stroke-width="2"/>
            <ellipse cx="228" cy="267" rx="13" ry="8" fill="#FFFFFF" stroke="#B45309" stroke-width="2"/>
            ${cape}
            <ellipse cx="164" cy="134" rx="15" ry="26" transform="rotate(-18 164 134)" fill="#F59E0B" stroke="#B45309" stroke-width="2.4"/>
            <ellipse cx="164" cy="136" rx="8" ry="17" transform="rotate(-18 164 136)" fill="#FECDD3"/>
            <ellipse cx="236" cy="134" rx="15" ry="26" transform="rotate(18 236 134)" fill="#F59E0B" stroke="#B45309" stroke-width="2.4"/>
            <ellipse cx="236" cy="136" rx="8" ry="17" transform="rotate(18 236 136)" fill="#FECDD3"/>
            <ellipse cx="200" cy="176" rx="48" ry="41" fill="#F59E0B" stroke="#B45309" stroke-width="2.4"/>
            <path d="M192 142 L208 142 L212 178 Q232 176 242 192 Q232 214 200 214 Q168 214 158 192 Q168 176 188 178 Z" fill="#FFFFFF"/>
            <ellipse cx="169" cy="190" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.6"/>
            <ellipse cx="231" cy="190" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.6"/>
            ${eyes(181, 219, 175)}
            <ellipse cx="200" cy="186" rx="5.5" ry="4" fill="#334155"/>
            <path d="M190 194 Q200 205 210 194" fill="#FB7185" stroke="#9A3412" stroke-width="2"/>
          </g>`;
      case 'owl':
        return `
          <g>
            <ellipse cx="152" cy="226" rx="14" ry="26" transform="rotate(14 152 226)" fill="#B45309" stroke="#78350F" stroke-width="2.2"/>
            <ellipse cx="248" cy="226" rx="14" ry="26" transform="rotate(-14 248 226)" fill="#B45309" stroke="#78350F" stroke-width="2.2"/>
            <ellipse cx="200" cy="232" rx="44" ry="38" fill="#D97706" stroke="#78350F" stroke-width="2.4"/>
            <ellipse cx="200" cy="238" rx="30" ry="26" fill="#FEF3C7"/>
            ${cape}
            <path d="M162 142 L152 122 L176 134 Z M238 142 L248 122 L224 134 Z" fill="#B45309" stroke="#78350F" stroke-width="2"/>
            <ellipse cx="200" cy="174" rx="47" ry="41" fill="#D97706" stroke="#78350F" stroke-width="2.4"/>
            <circle cx="180" cy="174" r="18" fill="#FFFBEB" stroke="#B45309" stroke-width="2"/>
            <circle cx="220" cy="174" r="18" fill="#FFFBEB" stroke="#B45309" stroke-width="2"/>
            ${eyes(180, 220, 174, 5.5)}
            <polygon points="193,182 207,182 200,193" fill="#FBBF24" stroke="#92400E" stroke-width="1.8" stroke-linejoin="round"/>
          </g>`;
      case 'turtle':
        return `
          <g>
            <ellipse cx="152" cy="224" rx="16" ry="11" transform="rotate(-24 152 224)" fill="#4ADE80" stroke="#15803D" stroke-width="2.2"/>
            <ellipse cx="248" cy="224" rx="16" ry="11" transform="rotate(24 248 224)" fill="#4ADE80" stroke="#15803D" stroke-width="2.2"/>
            <ellipse cx="200" cy="238" rx="44" ry="34" fill="#FDE047" stroke="#15803D" stroke-width="2.4"/>
            <path d="M164 236 Q200 206 236 236" fill="#22C55E" opacity="0.25"/>
            ${cape}
            <ellipse cx="200" cy="176" rx="46" ry="40" fill="#86EFAC" stroke="#15803D" stroke-width="2.4"/>
            <ellipse cx="169" cy="188" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.6"/>
            <ellipse cx="231" cy="188" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.6"/>
            ${eyes(181, 219, 174)}
            <path d="M189 190 Q200 200 211 190" fill="none" stroke="#166534" stroke-width="2.5" stroke-linecap="round"/>
          </g>`;
      case 'shiba':
      default:
        return `
          <g>
            <path d="M244 236 Q274 224 268 196 Q256 188 246 206" fill="#FBBF24" stroke="#D97706" stroke-width="2.5" stroke-linecap="round"/>
            <ellipse cx="200" cy="238" rx="44" ry="34" fill="#FCD34D" stroke="#D97706" stroke-width="2.5"/>
            <ellipse cx="200" cy="244" rx="28" ry="22" fill="#FFFBEB"/>
            <ellipse cx="174" cy="266" rx="13" ry="9" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/>
            <ellipse cx="226" cy="266" rx="13" ry="9" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/>
            ${cape}
            <path d="M158 156 L146 116 L182 138 Z" fill="#FBBF24" stroke="#D97706" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M161 150 L153 126 L174 140 Z" fill="#FEF3C7"/>
            <path d="M242 156 L254 116 L218 138 Z" fill="#FBBF24" stroke="#D97706" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M239 150 L247 126 L226 140 Z" fill="#FEF3C7"/>
            <ellipse cx="200" cy="174" rx="48" ry="42" fill="#FCD34D" stroke="#D97706" stroke-width="2.5"/>
            <path d="M156 184 Q176 168 200 184 Q224 168 244 184 Q238 214 200 214 Q162 214 156 184 Z" fill="#FFFBEB"/>
            <ellipse cx="182" cy="160" rx="5" ry="3.5" fill="#FFFBEB"/><ellipse cx="218" cy="160" rx="5" ry="3.5" fill="#FFFBEB"/>
            <ellipse cx="168" cy="190" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.55"/><ellipse cx="232" cy="190" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.55"/>
            ${eyes(181, 219, 176)}
            <ellipse cx="200" cy="186" rx="5.5" ry="4" fill="#334155"/>
            <path d="M190 194 Q195 201 200 194 Q205 201 210 194" fill="none" stroke="#78350F" stroke-width="2.5" stroke-linecap="round"/>
          </g>`;
    }
  }

  function getHatGroup(hatId) {
    if (hatId === 'wizard') {
      return `<g transform="translate(200, 128)"><ellipse cx="0" cy="2" rx="44" ry="11" fill="#0284C7"/><path d="M-28 2 L2 -54 L30 2 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 -34 L4 -25 L13 -24 L6 -18 L8 -9 L0 -14 L-8 -9 L-6 -18 L-13 -24 L-4 -25 Z" fill="#FDE047"/></g>`;
    }
    if (hatId === 'crown') {
      return `<g transform="translate(200, 122)"><path d="M-26 6 L-30 -24 L-10 -8 L0 -30 L10 -8 L30 -24 L26 6 Z" fill="#FBBF24" stroke="#D97706" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="-10" r="4.5" fill="#38BDF8"/></g>`;
    }
    if (hatId === 'tram') {
      return `<g transform="translate(200, 126)"><ellipse cx="0" cy="4" rx="38" ry="8" fill="#0369A1"/><rect x="-26" y="-22" width="52" height="24" rx="10" fill="#0284C7" stroke="#0369A1" stroke-width="2"/><rect x="-26" y="-5" width="52" height="6" fill="#FDE047"/><circle cx="0" cy="-12" r="5" fill="#FBBF24"/></g>`;
    }
    if (hatId === 'eggtart') {
      return `<g transform="translate(200, 124)"><path d="M-28 4 L-20 -18 L20 -18 L28 4 Z" fill="#D97706" stroke="#B45309" stroke-width="2"/><ellipse cx="0" cy="-16" rx="22" ry="9" fill="#FDE047" stroke="#F59E0B" stroke-width="2"/></g>`;
    }
    if (hatId === 'bow') {
      return `<g transform="translate(226, 130) rotate(18)"><path d="M0 0 L-22 -14 L-22 14 Z M0 0 L22 -14 L22 14 Z" fill="#FB7185" stroke="#E11D48" stroke-width="2"/><circle cx="0" cy="0" r="6" fill="#FDE047" stroke="#E11D48" stroke-width="2"/></g>`;
    }
    return '';
  }

  function getPetAvatarSVG(petId = 'shiba') {
    const url = getAssetUrl(`pet_${petId}_cutout`) || getAssetUrl(`pet_${petId}`);
    const fallbackSvg = `
      <svg viewBox="118 76 164 198" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="魔法寵物頭像">
        ${WC_DEFS}
        <circle cx="200" cy="186" r="76" fill="url(#wash-sky)"/>
        <circle cx="200" cy="196" r="60" fill="url(#wash-sun)"/>
        ${getPetBodyGroup(petId, false)}
      </svg>
    `;
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="寵物頭像" style="width:100%;height:100%;object-fit:contain;background:transparent;display:block;" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><span style="display:none;width:100%;height:100%;">${fallbackSvg}</span>`;
    }
    return fallbackSvg;
  }

  function getMagicPetSVG({ petId = 'shiba', hatId = 'none', bgId = 'school', happyBoost = false } = {}) {
    return `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="我的魔法寵物在香港社區">
        ${WC_DEFS}
        ${getLandmarkBackdropContent(bgId)}
        <ellipse cx="200" cy="272" rx="68" ry="15" fill="rgba(15,23,42,0.12)"/>
        ${getPetBodyGroup(petId, happyBoost)}
        ${getHatGroup(hatId)}
      </svg>
    `;
  }

  const HAT_ICONS = { wizard: '🧙', eggtart: '🥧', tram: '🚋', bow: '🎀', crown: '👑' };

  const ACCESSORY_SVG_MAP = {
    acc_school_cap: `
      <polygon points="60,18 104,36 60,52 16,36" fill="#0284C7" stroke="#0369A1" stroke-width="3" stroke-linejoin="round"/>
      <path d="M34,44 v18 c0,9 52,9 52,0 v-18" fill="#38BDF8" stroke="#0369A1" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M92,40 v26" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
      <circle cx="92" cy="68" r="5" fill="#FDE047" stroke="#D97706" stroke-width="1.8"/>
    `,
    acc_mk_sneakers: `
      <g transform="translate(66, 74) scale(0.42)">
        <path d="M10,58 Q12,32 34,28 L52,18 Q64,34 86,42 Q102,48 102,64 L10,64 Z" fill="#EF4444" stroke="#991B1B" stroke-width="4" stroke-linejoin="round"/>
        <rect x="8" y="60" width="96" height="14" rx="7" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
        <path d="M40,34 L54,28 M46,44 L62,38" stroke="#FEF08A" stroke-width="4.5" stroke-linecap="round"/>
      </g>
    `,
    acc_tram_cap: `
      <ellipse cx="60" cy="68" rx="44" ry="11" fill="#0369A1"/>
      <rect x="26" y="34" width="68" height="34" rx="14" fill="#38BDF8" stroke="#0369A1" stroke-width="3"/>
      <rect x="26" y="54" width="68" height="8" fill="#FDE047"/>
      <circle cx="60" cy="44" r="7" fill="#FBBF24" stroke="#D97706" stroke-width="2"/>
    `,
    acc_tst_glasses: `
      <path d="M18,56 L30,42 L48,50 L36,68 L18,62 Z" fill="rgba(56,189,248,0.45)" stroke="#D97706" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M102,56 L90,42 L72,50 L84,68 L102,62 Z" fill="rgba(56,189,248,0.45)" stroke="#D97706" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M48,52 Q60,46 72,52" fill="none" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="28" cy="52" r="2.5" fill="#FEF08A"/>
      <circle cx="92" cy="52" r="2.5" fill="#FEF08A"/>
    `,
    acc_dolphin_hat: `
      <path d="M22,68 C22,30 98,30 98,68 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="3"/>
      <path d="M52,32 Q66,10 78,34 Z" fill="#0EA5E9" stroke="#0284C7" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="60" cy="64" rx="28" ry="12" fill="#E0F2FE"/>
      <circle cx="42" cy="52" r="3.5" fill="#0F172A"/>
      <circle cx="78" cy="52" r="3.5" fill="#0F172A"/>
    `,
    acc_peak_goggles: `
      <line x1="12" y1="54" x2="108" y2="54" stroke="#92400E" stroke-width="5" stroke-linecap="round"/>
      <circle cx="38" cy="55" r="17" fill="rgba(253,224,71,0.48)" stroke="#B45309" stroke-width="4"/>
      <circle cx="82" cy="55" r="17" fill="rgba(253,224,71,0.48)" stroke="#B45309" stroke-width="4"/>
      <rect x="53" y="51" width="14" height="8" rx="4" fill="#92400E"/>
      <path d="M30,48 Q35,44 42,46 M74,48 Q79,44 86,46" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
    `,
    acc_bike_helmet: `
      <path d="M20,66 C20,26 100,26 100,66 Z" fill="#22C55E" stroke="#15803D" stroke-width="3"/>
      <path d="M16,66 L106,66 Q108,74 96,74 L22,74 Q14,74 16,66 Z" fill="#16A34A" stroke="#15803D" stroke-width="2.5"/>
      <rect x="44" y="34" width="10" height="20" rx="5" fill="#BBF7D0"/>
      <rect x="66" y="34" width="10" height="20" rx="5" fill="#BBF7D0"/>
    `,
    acc_gold_crown: `
      <path d="M24,68 L18,32 L42,48 L60,22 L78,48 L102,32 L96,68 Z" fill="#FDE047" stroke="#D97706" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="60" cy="48" r="6" fill="#38BDF8" stroke="#0284C7" stroke-width="2"/>
      <circle cx="38" cy="54" r="4" fill="#FB7185"/>
      <circle cx="82" cy="54" r="4" fill="#FB7185"/>
    `,
    acc_artist_beret: `
      <ellipse cx="62" cy="50" rx="40" ry="22" transform="rotate(-10 62 50)" fill="#FB7185" stroke="#BE123C" stroke-width="3"/>
      <path d="M56,28 Q62,18 68,26" fill="none" stroke="#BE123C" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="62" cy="68" rx="30" ry="6" fill="#E11D48"/>
      <circle cx="42" cy="48" r="5" fill="#FEF08A"/>
    `,
    acc_magic_ears: `
      <circle cx="32" cy="40" r="21" fill="#A855F7" stroke="#6B21A8" stroke-width="3"/>
      <circle cx="88" cy="40" r="21" fill="#A855F7" stroke="#6B21A8" stroke-width="3"/>
      <circle cx="32" cy="40" r="11" fill="#F9A8D4"/>
      <circle cx="88" cy="40" r="11" fill="#F9A8D4"/>
      <path d="M36,68 Q60,50 84,68" fill="none" stroke="#7E22CE" stroke-width="5" stroke-linecap="round"/>
      <path d="M60,44 L64,52 L72,53 L66,58 L68,66 L60,62 L52,66 L54,58 L48,53 L56,52 Z" fill="#FDE047" stroke="#D97706" stroke-width="1.5"/>
    `,
    acc_berry_bow: `
      <g transform="translate(60, 54)">
        <path d="M0,0 L-34,-20 Q-42,0 -34,20 Z" fill="#FB7185" stroke="#E11D48" stroke-width="3" stroke-linejoin="round"/>
        <path d="M0,0 L34,-20 Q42,0 34,20 Z" fill="#FB7185" stroke="#E11D48" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="-20" cy="-4" r="3.5" fill="#FFF1F2"/>
        <circle cx="20" cy="4" r="3.5" fill="#FFF1F2"/>
        <circle cx="0" cy="0" r="10" fill="#FDE047" stroke="#E11D48" stroke-width="3"/>
      </g>
    `,
    acc_heart_blush: `
      <ellipse cx="26" cy="64" rx="14" ry="8" fill="#FDA4AF" opacity="0.82"/>
      <ellipse cx="94" cy="64" rx="14" ry="8" fill="#FDA4AF" opacity="0.82"/>
      <path d="M26,56 c-2-3-6-1-6,2 c0,4 6,7 6,7 s6-3 6-7 c0-3-4-5-6-2 z" fill="#F43F5E"/>
      <path d="M94,56 c-2-3-6-1-6,2 c0,4 6,7 6,7 s6-3 6-7 c0-3-4-5-6-2 z" fill="#F43F5E"/>
    `,
    acc_star_glasses: `
      <circle cx="38" cy="56" r="16" fill="rgba(167,243,208,0.4)" stroke="#EC4899" stroke-width="3.5"/>
      <circle cx="82" cy="56" r="16" fill="rgba(196,181,253,0.4)" stroke="#8B5CF6" stroke-width="3.5"/>
      <line x1="54" y1="56" x2="66" y2="56" stroke="#F59E0B" stroke-width="3.5"/>
      <path d="M22,42 L25,47 L30,48 L26,51 L27,56 L22,53 L17,56 L18,51 L14,48 L19,47 Z" fill="#FDE047"/>
    `,
    acc_harbour_halo: `
      <circle cx="60" cy="60" r="54" fill="none" stroke="#FDE047" stroke-width="3" stroke-dasharray="10 7"/>
      <path d="M60,4 L63,11 L70,12 L65,16 L66,23 L60,19 L54,23 L55,16 L50,12 L57,11 Z" fill="#FDE047" stroke="#D97706" stroke-width="1.2"/>
      <circle cx="14" cy="34" r="4.5" fill="#38BDF8"/>
      <circle cx="106" cy="36" r="4.5" fill="#FB7185"/>
      <circle cx="16" cy="88" r="4" fill="#A78BFA"/>
      <circle cx="104" cy="86" r="4" fill="#34D399"/>
    `,
    acc_star_cape: `
      <path d="M18,74 Q60,108 102,74 L110,98 Q60,122 10,98 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="3" stroke-linejoin="round"/>
      <path d="M60,82 L64,90 L73,91 L66,97 L68,106 L60,101 L52,106 L54,97 L47,91 L56,90 Z" fill="#FDE047" stroke="#D97706" stroke-width="1.4"/>
    `,
    acc_chef_hat: `
      <path d="M26,46 C20,30 34,18 48,24 C52,14 68,14 72,24 C86,18 100,30 94,46 Z" fill="#FFFFFF" stroke="#D97706" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="30" y="44" width="60" height="18" rx="4" fill="#FEF3C7" stroke="#D97706" stroke-width="2.6"/>
      <ellipse cx="60" cy="53" rx="8" ry="4.5" fill="#F59E0B"/>
      <ellipse cx="60" cy="51.5" rx="5.5" ry="2.8" fill="#FDE047"/>
    `,
    acc_round_glasses: `
      <circle cx="38" cy="56" r="15" fill="rgba(255,255,255,0.28)" stroke="#78350F" stroke-width="3.6"/>
      <circle cx="82" cy="56" r="15" fill="rgba(255,255,255,0.28)" stroke="#78350F" stroke-width="3.6"/>
      <path d="M53,55 Q60,50 67,55" fill="none" stroke="#78350F" stroke-width="3.4" stroke-linecap="round"/>
      <line x1="20" y1="54" x2="23" y2="54" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
      <line x1="97" y1="54" x2="100" y2="54" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
    `,
    acc_sun_shades: `
      <rect x="20" y="44" width="34" height="22" rx="9" fill="#0F172A" opacity="0.88" stroke="#F59E0B" stroke-width="3"/>
      <rect x="66" y="44" width="34" height="22" rx="9" fill="#0F172A" opacity="0.88" stroke="#F59E0B" stroke-width="3"/>
      <line x1="54" y1="52" x2="66" y2="52" stroke="#F59E0B" stroke-width="3.5"/>
      <line x1="26" y1="49" x2="36" y2="60" stroke="#7DD3FC" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="72" y1="49" x2="82" y2="60" stroke="#7DD3FC" stroke-width="2.6" stroke-linecap="round"/>
    `,
    acc_star_cheek: `
      <ellipse cx="26" cy="64" rx="13" ry="7.5" fill="#FDBA74" opacity="0.72"/>
      <ellipse cx="94" cy="64" rx="13" ry="7.5" fill="#FDBA74" opacity="0.72"/>
      <path d="M26,55 L28,60 L33,61 L29,64 L30,69 L26,66 L22,69 L23,64 L19,61 L24,60 Z" fill="#FACC15" stroke="#D97706" stroke-width="1"/>
      <path d="M94,55 L96,60 L101,61 L97,64 L98,69 L94,66 L90,69 L91,64 L87,61 L92,60 Z" fill="#FACC15" stroke="#D97706" stroke-width="1"/>
    `,
    acc_flower_blush: `
      <ellipse cx="25" cy="64" rx="13" ry="8" fill="#FBCFE8" opacity="0.82"/>
      <ellipse cx="95" cy="64" rx="13" ry="8" fill="#FBCFE8" opacity="0.82"/>
      <circle cx="24" cy="58" r="4" fill="#F472B6"/><circle cx="30" cy="61" r="4" fill="#F472B6"/><circle cx="24" cy="64" r="4" fill="#F472B6"/><circle cx="27" cy="61" r="3" fill="#FEF08A"/>
      <circle cx="96" cy="58" r="4" fill="#F472B6"/><circle cx="90" cy="61" r="4" fill="#F472B6"/><circle cx="96" cy="64" r="4" fill="#F472B6"/><circle cx="93" cy="61" r="3" fill="#FEF08A"/>
    `,
    acc_detective_monocle: `
      <circle cx="82" cy="56" r="16" fill="rgba(224,242,254,0.42)" stroke="#D97706" stroke-width="3.6"/>
      <path d="M98,58 Q106,74 96,94" fill="none" stroke="#F59E0B" stroke-width="2.4" stroke-dasharray="3 3" stroke-linecap="round"/>
      <path d="M74,47 L78,45 M72,52 L75,50" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    `,
    acc_rainbow_arc: `
      <path d="M10,72 A50,50 0 0 1 110,72" fill="none" stroke="#FB7185" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
      <path d="M16,72 A44,44 0 0 1 104,72" fill="none" stroke="#FBBF24" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
      <path d="M22,72 A38,38 0 0 1 98,72" fill="none" stroke="#34D399" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
      <path d="M28,72 A32,32 0 0 1 92,72" fill="none" stroke="#38BDF8" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
      <circle cx="14" cy="74" r="9" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="2"/>
      <circle cx="106" cy="74" r="9" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="2"/>
    `,
    acc_music_notes: `
      <circle cx="60" cy="60" r="52" fill="none" stroke="#FDE047" stroke-width="2.4" stroke-dasharray="6 8"/>
      <g fill="#F59E0B" stroke="#B45309" stroke-width="1.2">
        <circle cx="18" cy="40" r="5"/><path d="M22,40 V22 L34,19 V36" fill="none" stroke="#B45309" stroke-width="2.5"/><circle cx="30" cy="37" r="5"/>
        <circle cx="96" cy="36" r="5"/><path d="M100,36 V18 L108,22" fill="none" stroke="#B45309" stroke-width="2.5"/>
        <circle cx="20" cy="86" r="4.5"/><path d="M24,86 V70 L32,73" fill="none" stroke="#0284C7" stroke-width="2.4"/>
      </g>
    `,
    acc_bubble_ring: `
      <circle cx="18" cy="36" r="10" fill="rgba(186,230,253,0.5)" stroke="#38BDF8" stroke-width="2"/>
      <circle cx="15" cy="33" r="2.5" fill="#FFFFFF"/>
      <circle cx="102" cy="34" r="12" fill="rgba(221,214,254,0.5)" stroke="#A78BFA" stroke-width="2"/>
      <circle cx="98" cy="30" r="3" fill="#FFFFFF"/>
      <circle cx="16" cy="84" r="8" fill="rgba(167,243,208,0.5)" stroke="#34D399" stroke-width="2"/>
      <circle cx="104" cy="82" r="9" fill="rgba(253,230,138,0.5)" stroke="#FBBF24" stroke-width="2"/>
    `,
    acc_angel_wings: `
      <path d="M36,56 C14,34 4,46 8,66 C12,80 28,84 40,76 Z" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M84,56 C106,34 116,46 112,66 C108,80 92,84 80,76 Z" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M14,56 Q22,64 34,64 M106,56 Q98,64 86,64" fill="none" stroke="#BAE6FD" stroke-width="2.4" stroke-linecap="round"/>
    `,
    acc_sakura_petals: `
      <path d="M16,32 Q24,24 28,34 Q20,38 16,32 Z" fill="#F9A8D4" stroke="#EC4899" stroke-width="1.5"/>
      <path d="M98,28 Q108,24 108,36 Q98,38 98,28 Z" fill="#FBCFE8" stroke="#EC4899" stroke-width="1.5"/>
      <path d="M12,78 Q22,74 22,86 Q12,88 12,78 Z" fill="#FBCFE8" stroke="#EC4899" stroke-width="1.5"/>
      <path d="M96,80 Q106,74 108,86 Q98,90 96,80 Z" fill="#F9A8D4" stroke="#EC4899" stroke-width="1.5"/>
      <circle cx="60" cy="14" r="4" fill="#FDE047"/>
      <circle cx="28" cy="18" r="3" fill="#F472B6"/>
      <circle cx="88" cy="18" r="3" fill="#F472B6"/>
    `,
    acc_lantern_glow: `
      <rect x="86" y="42" width="24" height="28" rx="10" fill="#FB7185" stroke="#BE123C" stroke-width="2.4"/>
      <line x1="98" y1="30" x2="98" y2="42" stroke="#D97706" stroke-width="2.5"/>
      <line x1="98" y1="70" x2="98" y2="82" stroke="#F59E0B" stroke-width="2.5"/>
      <line x1="88" y1="56" x2="108" y2="56" stroke="#FDE047" stroke-width="2"/>
      <circle cx="18" cy="48" r="5" fill="#FDE047" opacity="0.85"/>
      <circle cx="26" cy="28" r="3.5" fill="#FDBA74"/>
    `
  };

  function getAccessorySVG(accId, extraClass = '') {
    const imgUrl = getAssetUrl(accId);
    if (imgUrl) {
      const cls = extraClass ? `pet-acc-img ${extraClass}` : 'pet-acc-img';
      return `<img src="${safeAttrUrl(imgUrl)}" alt="寵物配件" class="${cls}" />`;
    }
    const inner = ACCESSORY_SVG_MAP[accId];
    if (!inner) return '';
    const cls = extraClass ? `pet-acc-svg ${extraClass}` : 'pet-acc-svg';
    return `<svg viewBox="0 0 120 120" class="${cls}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  }

  function getNapQuiltSVG() {
    return `
      <svg viewBox="0 0 120 120" class="pet-nap-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M8,74 Q60,58 112,74 L116,116 L4,116 Z" fill="#BAE6FD" stroke="#0284C7" stroke-width="3" stroke-linejoin="round"/>
        <path d="M8,74 Q60,58 112,74 L112,86 Q60,70 8,86 Z" fill="#FEF9C3" stroke="#F59E0B" stroke-width="2"/>
        <circle cx="42" cy="96" r="7" fill="#FFFFFF" opacity="0.8"/>
        <circle cx="78" cy="98" r="6" fill="#FDE68A" opacity="0.9"/>
        <text x="82" y="34" font-size="16" font-weight="900" fill="#0284C7" font-family="sans-serif">Z</text>
        <text x="96" y="22" font-size="13" font-weight="900" fill="#38BDF8" font-family="sans-serif">z</text>
      </svg>
    `;
  }

  const PET_ANCHORS = {
    shiba:   { crownY: 13, eyeY: 31, cheekY: 38, headW: 66, pawY: 88, footW: 48, handX: 72, handY: 54 },
    cat:     { crownY: 14, eyeY: 33, cheekY: 40, headW: 66, pawY: 88, footW: 46, handX: 72, handY: 54 },
    rabbit:  { crownY: 24, eyeY: 38, cheekY: 44, headW: 54, pawY: 88, footW: 42, handX: 68, handY: 56 },
    hamster: { crownY: 10, eyeY: 27, cheekY: 35, headW: 78, pawY: 88, footW: 54, handX: 76, handY: 54 },
    panda:   { crownY: 10, eyeY: 31, cheekY: 39, headW: 76, pawY: 88, footW: 54, handX: 76, handY: 54 },
    dolphin: { crownY: 12, eyeY: 34, cheekY: 42, headW: 64, pawY: 86, footW: 44, handX: 72, handY: 56 },
    penguin: { crownY: 11, eyeY: 27, cheekY: 35, headW: 70, pawY: 89, footW: 50, handX: 75, handY: 54 },
    corgi:   { crownY: 15, eyeY: 35, cheekY: 42, headW: 62, pawY: 88, footW: 46, handX: 70, handY: 55 },
    owl:     { crownY: 10, eyeY: 33, cheekY: 41, headW: 72, pawY: 88, footW: 46, handX: 74, handY: 54 },
    turtle:  { crownY: 10, eyeY: 31, cheekY: 38, headW: 68, pawY: 88, footW: 50, handX: 73, handY: 55 }
  };

  const ACCESSORY_FIT_TYPE = {
    acc_school_cap: 'hat',
    acc_tram_cap: 'hat',
    acc_gold_crown: 'hat',
    acc_artist_beret: 'hat',
    acc_voice_speaker_cap: 'hat',
    acc_star_ferry_cap: 'hat',
    acc_eggtart_beret: 'hat',
    acc_postman_dove_hat: 'hat',
    acc_chef_hat: 'tall_hat',
    acc_dimsum_basket_hat: 'tall_hat',
    acc_rainbow_wizard_hat: 'tall_hat',
    acc_storybook_pop_crown: 'tall_hat',
    acc_dolphin_hat: 'hood',
    acc_cable_car_aviator: 'hood',
    acc_lion_dance_hood: 'hood',
    acc_bike_helmet: 'helmet',
    acc_space_com_helmet: 'helmet_bubble',
    acc_magic_ears: 'ears',
    acc_berry_bow: 'bow',
    acc_tst_glasses: 'glasses',
    acc_star_glasses: 'glasses',
    acc_round_glasses: 'glasses',
    acc_sun_shades: 'glasses',
    acc_storyteller_specs: 'glasses',
    acc_rainbow_candy_glasses: 'glasses',
    acc_lemon_iced_shades: 'glasses',
    acc_heart_star_mismatch: 'glasses',
    acc_peak_goggles: 'goggles',
    acc_dingding_tram_goggles: 'goggles',
    acc_kid_scientist_goggles: 'goggles',
    acc_detective_monocle: 'monocle',
    acc_celestial_monocle: 'monocle',
    acc_heart_blush: 'cheek_pair',
    acc_star_cheek: 'cheek_pair',
    acc_flower_blush: 'cheek_pair',
    acc_speech_bubble_blush: 'cheek_pair',
    acc_kitten_whiskers_blush: 'cheek_pair',
    acc_phonics_sparkle_decals: 'cheek_pair',
    acc_mk_sneakers: 'footwear',
    acc_magic_star_wand: 'handheld',
    acc_lantern_glow: 'side_float',
    acc_star_cape: 'cape_back',
    acc_lion_rock_dawn_cape: 'cape_back',
    acc_dimsum_picnic_pack: 'backpack',
    acc_angel_wings: 'wings',
    acc_tram_track_trail: 'ground_trail',
    acc_rainbow_arc: 'rainbow_arch',
    acc_harbour_halo: 'ring_halo',
    acc_music_notes: 'ring_halo',
    acc_bubble_ring: 'ring_halo',
    acc_sakura_petals: 'ring_halo',
    acc_candy_orbit_aura: 'ring_halo',
    acc_flying_books_aura: 'ring_halo',
    acc_block_step_sparkles: 'ring_halo',
    acc_victoria_firework_halo: 'ring_halo',
    acc_speech_bubble_halo: 'ring_halo',
    acc_bird_chorus_aura: 'ring_halo'
  };

  function getAccessoryLayerStyle(accId, slot, petId = 'shiba') {
    const a = PET_ANCHORS[petId] || PET_ANCHORS.shiba;
    const fit = ACCESSORY_FIT_TYPE[accId] || (slot === 'head' ? 'hat' : slot === 'face' ? 'glasses' : 'ring_halo');
    const center = (w) => Math.round((100 - w) / 2);
    let box;
    switch (fit) {
      case 'hat': {
        const w = Math.round(a.headW * 0.68);
        box = { w, h: 34, l: center(w), t: a.crownY - 18, z: 4 };
        break;
      }
      case 'tall_hat': {
        const w = Math.round(a.headW * 0.74);
        box = { w, h: 44, l: center(w), t: a.crownY - 26, z: 4 };
        break;
      }
      case 'hood': {
        const w = Math.min(92, Math.round(a.headW * 1.04));
        box = { w, h: 48, l: center(w), t: a.crownY - 24, z: 4 };
        break;
      }
      case 'helmet': {
        const w = Math.round(a.headW * 0.88);
        box = { w, h: 44, l: center(w), t: a.crownY - 20, z: 4 };
        break;
      }
      case 'helmet_bubble': {
        const w = Math.min(96, Math.round(a.headW * 1.14));
        const h = Math.round(w * 0.9);
        box = { w, h, l: center(w), t: Math.max(-16, a.eyeY - Math.round(h * 0.56)), z: 4 };
        break;
      }
      case 'ears': {
        const w = Math.round(a.headW * 0.92);
        box = { w, h: 36, l: center(w), t: a.crownY - 20, z: 4 };
        break;
      }
      case 'bow': {
        const w = Math.round(a.headW * 0.52);
        box = { w, h: 26, l: center(w), t: a.crownY - 14, z: 4 };
        break;
      }
      case 'glasses': {
        const w = Math.round(a.headW * 0.78);
        box = { w, h: 24, l: center(w), t: a.eyeY - 12, z: 3 };
        break;
      }
      case 'goggles': {
        const w = Math.round(a.headW * 0.84);
        box = { w, h: 27, l: center(w), t: a.eyeY - 13, z: 3 };
        break;
      }
      case 'monocle': {
        const w = Math.round(a.headW * 0.42);
        box = { w, h: 26, l: 48, t: a.eyeY - 9, z: 3 };
        break;
      }
      case 'cheek_pair': {
        const w = Math.round(a.headW * 0.88);
        box = { w, h: 24, l: center(w), t: a.cheekY - 12, z: 3 };
        break;
      }
      case 'footwear': {
        const w = Math.round(a.footW * 0.78);
        box = { w, h: 24, l: center(w), t: a.pawY - 16, z: 4 };
        break;
      }
      case 'handheld':
        box = { w: 34, h: 36, l: a.handX - 6, t: a.handY - 18, z: 4 };
        break;
      case 'side_float':
        box = { w: 34, h: 36, l: 70, t: 14, z: 4 };
        break;
      case 'cape_back': {
        const w = Math.min(112, Math.round(a.headW * 1.4));
        box = { w, h: 62, l: center(w), t: 34, z: 1 };
        break;
      }
      case 'backpack': {
        const w = Math.min(116, Math.round(a.headW * 1.38));
        box = { w, h: 64, l: center(w) + 10, t: 28, z: 1 };
        break;
      }
      case 'wings':
        box = { w: 118, h: 56, l: -9, t: 24, z: 1 };
        break;
      case 'ground_trail':
        box = { w: 120, h: 102, l: -10, t: 8, z: 1 };
        break;
      case 'rainbow_arch':
        box = { w: 122, h: 68, l: -11, t: -18, z: 1 };
        break;
      case 'ring_halo':
      default:
        box = { w: 122, h: 120, l: -11, t: -10, z: 1 };
        break;
    }
    return `left:${box.l}%;top:${box.t}%;width:${box.w}%;height:${box.h}%;z-index:${box.z};`;
  }

  function buildPetLayersHTML(equippedAccessories, { petId = 'shiba', isNapping = false } = {}) {
    const eq = equippedAccessories || {};
    const hasAcc = (id) => Boolean(id && id !== 'none' && (ACCESSORY_SVG_MAP[id] || getAssetUrl(id)));
    const auraHTML = hasAcc(eq.aura)
      ? `<span class="pet-layer pet-layer-aura has-fit" style="${getAccessoryLayerStyle(eq.aura, 'aura', petId)}">${getAccessorySVG(eq.aura)}</span>`
      : '';
    const faceHTML = !isNapping && hasAcc(eq.face)
      ? `<span class="pet-layer pet-layer-face has-fit" style="${getAccessoryLayerStyle(eq.face, 'face', petId)}">${getAccessorySVG(eq.face)}</span>`
      : '';
    const headHTML = hasAcc(eq.head)
      ? `<span class="pet-layer pet-layer-head has-fit" style="${getAccessoryLayerStyle(eq.head, 'head', petId)}">${getAccessorySVG(eq.head)}</span>`
      : '';
    const napHTML = isNapping ? `<span class="pet-layer pet-layer-nap">${getNapQuiltSVG()}</span>` : '';
    return { auraHTML, faceHTML, headHTML, napHTML };
  }

  function getPetDressedAvatar({ petId = 'shiba', equippedAccessories = null, isNapping = false, animState = '' } = {}) {
    const stateCls = isNapping
      ? 'is-napping'
      : animState === 'listening'
      ? 'is-listening'
      : animState === 'happy-jump'
      ? 'is-happy-jump'
      : '';
    const layers = buildPetLayersHTML(equippedAccessories, { petId, isNapping });
    return `
      <div class="pet-dressed-avatar ${stateCls}">
        ${layers.auraHTML}
        ${getPetAvatarSVG(petId)}
        ${layers.faceHTML}
        ${layers.headHTML}
        ${layers.napHTML}
      </div>
    `;
  }

  function getPetStageMedia({
    petId = 'shiba',
    hatId = 'none',
    bgId = 'school',
    happyBoost = false,
    foodIcon = '',
    equippedAccessories = null,
    isNapping = false,
    animState = ''
  } = {}) {
    const petUrl = getAssetUrl(`pet_${petId}_cutout`) || getAssetUrl(`pet_${petId}`);
    const hasEquippedObj = equippedAccessories && (equippedAccessories.head !== 'none' || equippedAccessories.face !== 'none' || equippedAccessories.aura !== 'none');
    if (petUrl) {
      const stateCls = isNapping
        ? 'is-napping'
        : animState === 'listening'
        ? 'is-listening'
        : animState === 'happy-jump'
        ? 'is-happy-jump'
        : happyBoost
        ? 'is-happy'
        : '';
      const layers = buildPetLayersHTML(equippedAccessories, { petId, isNapping });
      const stageBadge = foodIcon
        ? `<span class="pet-stage-food-badge" aria-label="剛享用的美食">${foodIcon}</span>`
        : !hasEquippedObj && hatId && hatId !== 'none' && HAT_ICONS[hatId]
        ? `<span class="pet-stage-hat-badge" aria-label="配戴帽飾">${HAT_ICONS[hatId]}</span>`
        : '';
      return `
        <div class="pet-stage-layered">
          <div class="pet-stage-bg">${getLandmarkThumbMedia(bgId)}</div>
          <div class="pet-stage-actor ${stateCls}">
            <span class="pet-ground-shadow" aria-hidden="true"></span>
            ${layers.auraHTML}
            <img class="pet-stage-cutout" src="${safeAttrUrl(petUrl)}" alt="我的魔法寵物" onerror="this.style.display='none';" />
            ${layers.faceHTML}
            ${layers.headHTML}
            ${layers.napHTML}
            ${stageBadge}
          </div>
        </div>
      `;
    }
    return getMagicPetSVG({ petId, hatId, bgId, happyBoost });
  }

  function getStoryPanelSVG(panelKey, customUrl = '') {
    const scenes = {
      'tart-1': `<rect width="320" height="240" fill="#FFFDF7"/><circle cx="70" cy="60" r="56" fill="url(#wash-sky)"/><circle cx="255" cy="70" r="60" fill="url(#wash-sun)"/><rect x="160" y="54" width="136" height="128" rx="14" fill="#E0F2FE" stroke="#38BDF8" stroke-width="3"/><path d="M152 60 L304 60 L294 86 L162 86 Z" fill="#FBBF24" stroke="#D97706" stroke-width="2"/><rect x="176" y="138" width="104" height="10" rx="4" fill="#94A3B8"/><ellipse cx="198" cy="133" rx="14" ry="8" fill="#D97706"/><ellipse cx="198" cy="130" rx="10" ry="5" fill="#FDE047"/><ellipse cx="228" cy="133" rx="14" ry="8" fill="#D97706"/><ellipse cx="228" cy="130" rx="10" ry="5" fill="#FDE047"/><ellipse cx="258" cy="133" rx="14" ry="8" fill="#D97706"/><ellipse cx="258" cy="130" rx="10" ry="5" fill="#FDE047"/><rect x="54" y="132" width="24" height="36" rx="8" fill="#F59E0B"/><rect x="70" y="128" width="38" height="52" rx="14" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/><circle cx="90" cy="100" r="24" fill="#FFE6CE" stroke="#D9A074" stroke-width="2"/><path d="M66 96 C66 72 114 72 114 96 C106 84 74 84 66 96 Z" fill="#4B3832"/><circle cx="84" cy="100" r="3" fill="#1E293B"/><circle cx="98" cy="100" r="3" fill="#1E293B"/><path d="M85 110 Q91 116 97 110" fill="none" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/><rect x="0" y="196" width="320" height="44" fill="#E0F2FE"/>`,
      'tart-2': `<rect width="320" height="240" fill="#FFFDF7"/><circle cx="165" cy="95" r="85" fill="url(#wash-sun)"/><path d="M36 114 Q110 74 176 92 T284 56" fill="none" stroke="#38BDF8" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 8"/><g transform="translate(216, 66) rotate(-14)"><circle cx="0" cy="0" r="32" fill="#FEF08A" opacity="0.7"/><ellipse cx="0" cy="6" rx="22" ry="12" fill="#D97706"/><ellipse cx="0" cy="2" rx="17" ry="8" fill="#FDE047"/></g><rect x="74" y="138" width="42" height="54" rx="14" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/><circle cx="96" cy="108" r="24" fill="#FFE6CE" stroke="#D9A074" stroke-width="2"/><path d="M72 104 C72 80 120 80 120 104 Z" fill="#4B3832"/><circle cx="90" cy="106" r="3.5" fill="#1E293B"/><circle cx="104" cy="106" r="3.5" fill="#1E293B"/><ellipse cx="97" cy="119" rx="5.5" ry="6.5" fill="#FB7185"/><rect x="0" y="198" width="320" height="42" fill="#FEF3C7"/>`,
      'tart-3': `<rect width="320" height="240" fill="#FFFDF7"/><circle cx="160" cy="110" r="88" fill="url(#wash-sky)"/><g transform="translate(88, 108)"><rect x="0" y="24" width="38" height="48" rx="14" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/><circle cx="20" cy="-2" r="22" fill="#FFE6CE" stroke="#D9A074" stroke-width="2"/><path d="M-2 -6 C-2 -28 42 -28 42 -6 Z" fill="#4B3832"/><circle cx="15" cy="-2" r="3" fill="#1E293B"/><circle cx="27" cy="-2" r="3" fill="#1E293B"/><circle cx="-18" cy="-26" r="11" fill="#FDE047" stroke="#F59E0B" stroke-width="2"/><line x1="36" y1="30" x2="108" y2="-18" stroke="#92400E" stroke-width="5" stroke-linecap="round"/><ellipse cx="122" cy="-28" rx="24" ry="18" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/><ellipse cx="122" cy="-26" rx="14" ry="8" fill="#D97706"/><ellipse cx="122" cy="-29" rx="10" ry="5" fill="#FDE047"/></g><rect x="0" y="200" width="320" height="40" fill="#E0F2FE"/>`,
      'tart-4': `<rect width="320" height="240" fill="#FFFDF7"/><circle cx="160" cy="104" r="92" fill="url(#wash-sun)"/><ellipse cx="160" cy="176" rx="74" ry="22" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5"/><ellipse cx="160" cy="170" rx="18" ry="10" fill="#D97706"/><ellipse cx="160" cy="167" rx="13" ry="6" fill="#FDE047"/><rect x="64" y="132" width="38" height="48" rx="12" fill="#38BDF8"/><circle cx="84" cy="106" r="22" fill="#FFE6CE" stroke="#D9A074" stroke-width="2"/><path d="M62 102 C62 80 106 80 106 102 Z" fill="#4B3832"/><rect x="216" y="126" width="42" height="54" rx="12" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5"/><circle cx="236" cy="98" r="23" fill="#FFE6CE" stroke="#D9A074" stroke-width="2"/><path d="M214 94 C214 74 258 74 258 94 Z" fill="#64748B"/><path d="M160 44 L164 54 L175 56 L166 62 L169 72 L160 66 L151 72 L154 62 L145 56 L156 54 Z" fill="#FBBF24"/>`,

      'park-1': `<rect width="320" height="240" fill="url(#sky-grad)"/><circle cx="268" cy="48" r="24" fill="#FEF08A"/><rect x="0" y="168" width="320" height="72" fill="#86EFAC"/><polygon points="210,44 252,66 218,108 184,82" fill="#FDE047" stroke="#F59E0B" stroke-width="3"/><line x1="218" y1="108" x2="112" y2="154" stroke="#FFFFFF" stroke-width="2"/><rect x="52" y="114" width="38" height="64" rx="14" fill="#38BDF8"/><circle cx="71" cy="92" r="20" fill="#FFE6CE"/><path d="M51 90 C51 68 91 68 91 90 Z" fill="#4B3832"/><rect x="98" y="134" width="30" height="44" rx="12" fill="#FBBF24"/><circle cx="113" cy="114" r="17" fill="#FFE6CE"/><path d="M96 112 C96 94 130 94 130 112 Z" fill="#4B3832"/>`,
      'park-2': `<rect width="320" height="240" fill="#E0F2FE"/><path d="M36 66 Q96 42 150 62 T260 52" fill="none" stroke="#38BDF8" stroke-width="4" stroke-dasharray="9 7"/><rect x="206" y="126" width="22" height="76" rx="6" fill="#92400E"/><circle cx="218" cy="92" r="56" fill="#4ADE80"/><polygon points="222,52 256,66 232,96 202,78" fill="#FDE047" stroke="#F59E0B" stroke-width="2.5"/><rect x="74" y="138" width="34" height="48" rx="12" fill="#FBBF24"/><circle cx="91" cy="116" r="19" fill="#FFE6CE"/><path d="M72 114 C72 94 110 94 110 114 Z" fill="#4B3832"/><ellipse cx="92" cy="127" rx="4.5" ry="5.5" fill="#FB7185"/><rect x="0" y="196" width="320" height="44" fill="#86EFAC"/>`,
      'park-3': `<rect width="320" height="240" fill="#FFFDF7"/><circle cx="210" cy="92" r="54" fill="#4ADE80"/><rect x="198" y="124" width="22" height="78" fill="#92400E"/><rect x="44" y="120" width="42" height="66" rx="14" fill="#0284C7"/><circle cx="65" cy="94" r="21" fill="#FFE6CE"/><rect x="44" y="68" width="42" height="12" rx="4" fill="#0369A1"/><line x1="84" y1="138" x2="218" y2="86" stroke="#B45309" stroke-width="5" stroke-linecap="round"/><polygon points="220,62 248,74 228,100 204,84" fill="#FDE047" stroke="#F59E0B" stroke-width="2"/><rect x="108" y="140" width="30" height="46" rx="12" fill="#FBBF24"/><circle cx="123" cy="118" r="17" fill="#FFE6CE"/><rect x="0" y="198" width="320" height="42" fill="#86EFAC"/>`,
      'park-4': `<rect width="320" height="240" fill="url(#sky-grad)"/><rect x="0" y="176" width="320" height="64" fill="#86EFAC"/><polygon points="200,32 252,58 212,108 168,78" fill="#FDE047" stroke="#F59E0B" stroke-width="3"/><path d="M160 120 L166 132 L178 134 L168 142 L171 154 L160 148 L149 154 L152 142 L142 134 L154 132 Z" fill="#FBBF24"/><rect x="82" y="136" width="34" height="48" rx="12" fill="#FBBF24"/><circle cx="99" cy="114" r="19" fill="#FFE6CE"/><path d="M80 112 C80 92 118 92 118 112 Z" fill="#4B3832"/><rect x="210" y="128" width="38" height="56" rx="14" fill="#0284C7"/><circle cx="229" cy="102" r="20" fill="#FFE6CE"/>`,

      'tram-1': `<rect width="320" height="240" fill="url(#sky-grad)"/><circle cx="58" cy="52" r="24" fill="#FEF08A"/><rect x="150" y="72" width="136" height="98" rx="14" fill="#38BDF8" stroke="#0284C7" stroke-width="3"/><rect x="150" y="114" width="136" height="12" fill="#FDE047"/><rect x="166" y="84" width="34" height="22" rx="4" fill="#FFFFFF"/><rect x="212" y="84" width="34" height="22" rx="4" fill="#FFFFFF"/><rect x="40" y="126" width="34" height="52" rx="12" fill="#38BDF8"/><circle cx="57" cy="102" r="18" fill="#FFE6CE"/><rect x="84" y="114" width="38" height="64" rx="14" fill="#FDE68A" stroke="#D97706" stroke-width="2"/><circle cx="103" cy="90" r="20" fill="#FFE6CE"/><rect x="0" y="182" width="320" height="58" fill="#CBD5E1"/>`,
      'tram-2': `<rect width="320" height="240" fill="#FFFDF7"/><rect x="70" y="136" width="180" height="18" rx="6" fill="#D97706" stroke="#92400E" stroke-width="2"/><rect x="90" y="154" width="12" height="36" fill="#92400E"/><rect x="218" y="154" width="12" height="36" fill="#92400E"/><ellipse cx="160" cy="176" rx="22" ry="16" fill="#FDBA74" stroke="#EA580C" stroke-width="2"/><circle cx="160" cy="158" r="16" fill="#FDBA74" stroke="#EA580C" stroke-width="2"/><polygon points="146,146 142,134 154,142" fill="#FDBA74"/><polygon points="174,146 178,134 166,142" fill="#FDBA74"/><ellipse cx="160" cy="168" rx="12" ry="4" fill="#38BDF8"/><circle cx="70" cy="98" r="22" fill="#FFE6CE"/><rect x="52" y="118" width="36" height="48" rx="12" fill="#38BDF8"/><rect x="0" y="192" width="320" height="48" fill="#E0F2FE"/>`,
      'tram-3': `<rect width="320" height="240" fill="#FFFDF7"/><circle cx="204" cy="94" r="36" fill="#E0F2FE" stroke="#38BDF8" stroke-width="3"/><circle cx="204" cy="94" r="14" fill="#FDE047" stroke="#F59E0B" stroke-width="2"/><rect x="228" y="112" width="54" height="72" rx="12" fill="#BAE6FD" stroke="#0284C7" stroke-width="2.5"/><rect x="108" y="140" width="54" height="48" rx="10" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2"/><circle cx="135" cy="160" r="14" fill="#FDBA74"/><rect x="46" y="128" width="34" height="52" rx="12" fill="#38BDF8"/><circle cx="63" cy="104" r="18" fill="#FFE6CE"/><rect x="0" y="192" width="320" height="48" fill="#FEF3C7"/>`,
      'tram-4': `<rect width="320" height="240" fill="url(#sky-grad)"/><circle cx="160" cy="108" r="80" fill="url(#wash-sun)"/><rect x="196" y="114" width="44" height="66" rx="14" fill="#FDE68A" stroke="#F59E0B" stroke-width="2.5"/><circle cx="218" cy="88" r="21" fill="#FFE6CE"/><circle cx="192" cy="146" r="18" fill="#FDBA74" stroke="#EA580C" stroke-width="2"/><rect x="64" y="128" width="36" height="52" rx="12" fill="#38BDF8"/><circle cx="82" cy="102" r="19" fill="#FFE6CE"/><ellipse cx="144" cy="152" rx="18" ry="12" fill="#F59E0B"/><ellipse cx="144" cy="148" rx="15" ry="9" fill="#FDE047"/><rect x="0" y="186" width="320" height="54" fill="#BAE6FD"/>`,

      'mtr-1': `<rect width="320" height="240" fill="#FFFDF7"/><rect x="28" y="42" width="264" height="148" rx="16" fill="#E0F2FE" stroke="#38BDF8" stroke-width="3"/><rect x="110" y="124" width="34" height="66" rx="6" fill="#38BDF8"/><rect x="176" y="124" width="34" height="66" rx="6" fill="#38BDF8"/><rect x="116" y="132" width="22" height="16" rx="4" fill="#86EFAC"/><rect x="52" y="126" width="32" height="52" rx="12" fill="#FBBF24"/><circle cx="68" cy="102" r="18" fill="#FFE6CE"/><rect x="234" y="116" width="36" height="62" rx="12" fill="#38BDF8"/><circle cx="252" cy="92" r="20" fill="#FFE6CE"/><rect x="0" y="190" width="320" height="50" fill="#CBD5E1"/>`,
      'mtr-2': `<rect width="320" height="240" fill="#E0F2FE"/><circle cx="158" cy="108" r="74" fill="url(#wash-sun)"/><rect x="116" y="136" width="44" height="58" rx="14" fill="#FBBF24" stroke="#D97706" stroke-width="2"/><circle cx="138" cy="108" r="22" fill="#FFE6CE"/><ellipse cx="138" cy="120" rx="5" ry="6" fill="#FB7185"/><rect x="82" y="142" width="28" height="36" rx="8" fill="#38BDF8"/><circle cx="232" cy="104" r="32" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2" stroke-dasharray="5 4"/><rect x="212" y="92" width="40" height="26" rx="5" fill="#FDE047" stroke="#F59E0B" stroke-width="2"/><rect x="0" y="194" width="320" height="46" fill="#BAE6FD"/>`,
      'mtr-3': `<rect width="320" height="240" fill="#FFFDF7"/><rect x="176" y="64" width="114" height="128" rx="14" fill="#E0F2FE" stroke="#0284C7" stroke-width="3"/><rect x="192" y="88" width="82" height="58" rx="8" fill="#FFFFFF"/><circle cx="233" cy="118" r="18" fill="#FFE6CE"/><rect x="214" y="96" width="38" height="12" rx="4" fill="#0284C7"/><rect x="64" y="134" width="34" height="52" rx="12" fill="#FBBF24"/><circle cx="81" cy="110" r="19" fill="#FFE6CE"/><rect x="108" y="122" width="36" height="64" rx="12" fill="#38BDF8"/><circle cx="126" cy="96" r="20" fill="#FFE6CE"/><rect x="0" y="192" width="320" height="48" fill="#BAE6FD"/>`,
      'mtr-4': `<rect width="320" height="240" fill="url(#sky-grad)"/><circle cx="160" cy="110" r="78" fill="url(#wash-sun)"/><rect x="136" y="76" width="48" height="32" rx="6" fill="#FDE047" stroke="#F59E0B" stroke-width="3"/><circle cx="160" cy="92" r="7" fill="#38BDF8"/><rect x="82" y="136" width="34" height="52" rx="12" fill="#FBBF24"/><circle cx="99" cy="112" r="19" fill="#FFE6CE"/><rect x="202" y="124" width="42" height="62" rx="14" fill="#0284C7"/><circle cx="223" cy="98" r="21" fill="#FFE6CE"/><path d="M160 36 L164 46 L175 48 L166 54 L169 64 L160 58 L151 64 L154 54 L145 48 L156 46 Z" fill="#FBBF24"/><rect x="0" y="192" width="320" height="48" fill="#BBF7D0"/>`,

      'ferry-1': `<rect width="320" height="240" fill="url(#sky-grad)"/><circle cx="268" cy="48" r="24" fill="#FEF08A"/><rect x="0" y="168" width="320" height="72" fill="#7DD3FC"/><path d="M180 162 L302 162 L292 184 L190 184 Z" fill="#0284C7"/><rect x="192" y="138" width="98" height="24" rx="5" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/><rect x="44" y="114" width="38" height="62" rx="14" fill="#38BDF8"/><circle cx="63" cy="90" r="20" fill="#FFE6CE"/><path d="M43 88 C43 66 83 66 83 88 Z" fill="#4B3832"/><rect x="96" y="132" width="30" height="44" rx="12" fill="#FBBF24"/><circle cx="111" cy="112" r="17" fill="#FFE6CE"/><circle cx="92" cy="108" r="8" fill="#4B3832"/><circle cx="130" cy="108" r="8" fill="#4B3832"/><path d="M94 110 C94 90 128 90 128 110 Z" fill="#4B3832"/>`,
      'ferry-2': `<rect width="320" height="240" fill="#E0F2FE"/><ellipse cx="160" cy="48" rx="76" ry="26" fill="#94A3B8"/><path d="M92 88 L86 106 M132 88 L126 106 M172 88 L166 106 M212 88 L206 106" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/><rect x="136" y="148" width="44" height="54" rx="14" fill="#FBBF24"/><circle cx="158" cy="120" r="24" fill="#FFE6CE"/><circle cx="132" cy="116" r="10" fill="#4B3832"/><circle cx="184" cy="116" r="10" fill="#4B3832"/><path d="M134 118 C134 94 182 94 182 118 Z" fill="#4B3832"/><circle cx="242" cy="118" r="30" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2" stroke-dasharray="5 4"/><path d="M222 118 Q242 96 262 118 Z" fill="#FDE047" stroke="#F59E0B" stroke-width="2"/>`,
      'ferry-3': `<rect width="320" height="240" fill="#FFFDF7"/><rect x="180" y="64" width="110" height="130" rx="12" fill="#E0F2FE" stroke="#0284C7" stroke-width="3"/><rect x="196" y="88" width="78" height="58" rx="8" fill="#FFFFFF"/><circle cx="235" cy="118" r="18" fill="#FFE6CE"/><rect x="218" y="94" width="34" height="12" rx="4" fill="#0284C7"/><rect x="68" y="136" width="38" height="54" rx="12" fill="#FBBF24"/><circle cx="88" cy="110" r="22" fill="#FFE6CE"/><path d="M66 108 C66 86 110 86 110 108 Z" fill="#4B3832"/><circle cx="136" cy="80" r="14" fill="#FDE047" stroke="#F59E0B" stroke-width="2"/><rect x="0" y="194" width="320" height="46" fill="#BAE6FD"/>`,
      'ferry-4': `<rect width="320" height="240" fill="#FFFDF7"/><rect x="30" y="150" width="96" height="14" rx="4" fill="#D97706"/><line x1="210" y1="126" x2="310" y2="126" stroke="#0284C7" stroke-width="5"/><path d="M90 132 Q160 102 232 114" fill="none" stroke="#38BDF8" stroke-width="4" stroke-dasharray="8 6"/><g transform="translate(248, 108) rotate(28)"><path d="M-28 0 Q0 -26 28 0 Z" fill="#FDE047" stroke="#F59E0B" stroke-width="2.5"/><path d="M0 0 L0 26" stroke="#0284C7" stroke-width="3"/></g><rect x="128" y="138" width="34" height="48" rx="12" fill="#FBBF24"/><circle cx="148" cy="116" r="19" fill="#FFE6CE"/><path d="M129 114 C129 94 167 94 167 114 Z" fill="#4B3832"/><rect x="0" y="196" width="320" height="44" fill="#7DD3FC"/>`,
      'ferry-5': `<rect width="320" height="240" fill="#FFFDF7"/><rect x="54" y="122" width="44" height="66" rx="14" fill="#0284C7"/><circle cx="76" cy="96" r="22" fill="#FFE6CE"/><rect x="54" y="68" width="44" height="14" rx="5" fill="#0369A1"/><line x1="94" y1="142" x2="224" y2="106" stroke="#B45309" stroke-width="5" stroke-linecap="round"/><g transform="translate(242, 92) rotate(12)"><path d="M-28 0 Q0 -26 28 0 Z" fill="#FDE047" stroke="#F59E0B" stroke-width="2.5"/><path d="M0 0 L0 26" stroke="#0284C7" stroke-width="3"/></g><rect x="0" y="192" width="320" height="48" fill="#BAE6FD"/>`,
      'ferry-6': `<rect width="320" height="240" fill="url(#sky-grad)"/><path d="M36 168 A124 124 0 0 1 284 168" fill="none" stroke="#FDE047" stroke-width="8" opacity="0.7"/><path d="M48 168 A112 112 0 0 1 272 168" fill="none" stroke="#38BDF8" stroke-width="8" opacity="0.6"/><path d="M108 118 Q160 72 212 118 Z" fill="#FDE047" stroke="#F59E0B" stroke-width="3"/><line x1="160" y1="118" x2="160" y2="176" stroke="#0284C7" stroke-width="3.5"/><rect x="140" y="156" width="40" height="50" rx="14" fill="#FBBF24"/><circle cx="160" cy="136" r="20" fill="#FFE6CE"/><path d="M140 134 C140 114 180 114 180 134 Z" fill="#4B3832"/><rect x="0" y="202" width="320" height="38" fill="#7DD3FC"/>`,

      'peak-1': `<rect width="320" height="240" fill="url(#sky-grad)"/><path d="M0 164 Q100 118 200 156 Q270 130 320 154 L320 240 L0 240 Z" fill="#86EFAC"/><rect x="118" y="176" width="96" height="22" rx="6" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2"/><rect x="148" y="156" width="36" height="22" rx="6" fill="#D97706"/><rect x="64" y="128" width="34" height="52" rx="12" fill="#38BDF8"/><circle cx="81" cy="104" r="19" fill="#FFE6CE"/><rect x="224" y="134" width="30" height="46" rx="12" fill="#FBBF24"/><circle cx="239" cy="112" r="17" fill="#FFE6CE"/>`,
      'peak-2': `<rect width="320" height="240" fill="#FFFDF7"/><path d="M174 88 L296 88 L274 62 L196 62 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2"/><ellipse cx="192" cy="54" rx="14" ry="9" fill="#FBBF24"/><ellipse cx="222" cy="52" rx="12" ry="8" fill="#FDE047"/><rect x="234" y="54" width="24" height="26" rx="4" fill="#BAE6FD" stroke="#0284C7" stroke-width="2"/><rect x="64" y="136" width="34" height="52" rx="12" fill="#38BDF8"/><circle cx="81" cy="112" r="19" fill="#FFE6CE"/><rect x="114" y="142" width="30" height="46" rx="12" fill="#FBBF24"/><circle cx="129" cy="120" r="17" fill="#FFE6CE"/><rect x="0" y="192" width="320" height="48" fill="#86EFAC"/>`,
      'peak-3': `<rect width="320" height="240" fill="#FFFDF7"/><rect x="196" y="148" width="84" height="16" rx="4" fill="#CBD5E1"/><circle cx="228" cy="142" r="4" fill="#FDE047"/><circle cx="242" cy="144" r="4" fill="#F59E0B"/><circle cx="256" cy="142" r="4" fill="#FDE047"/><ellipse cx="240" cy="120" rx="12" ry="8" fill="#FBBF24"/><rect x="64" y="128" width="36" height="52" rx="12" fill="#38BDF8"/><circle cx="82" cy="102" r="19" fill="#FFE6CE"/><circle cx="116" cy="78" r="14" fill="#FDE047" stroke="#F59E0B" stroke-width="2"/><rect x="0" y="192" width="320" height="48" fill="#BBF7D0"/>`,
      'peak-4': `<rect width="320" height="240" fill="#E0F2FE"/><path d="M90 88 L266 88 L244 58 L112 58 Z" fill="#0284C7"/><rect x="108" y="88" width="14" height="104" fill="#92400E"/><rect x="234" y="88" width="14" height="104" fill="#92400E"/><rect x="196" y="54" width="26" height="28" rx="4" fill="#BAE6FD" stroke="#0284C7" stroke-width="2"/><rect x="136" y="138" width="34" height="52" rx="12" fill="#38BDF8"/><circle cx="153" cy="114" r="19" fill="#FFE6CE"/><rect x="0" y="192" width="320" height="48" fill="#86EFAC"/>`,
      'peak-5': `<rect width="320" height="240" fill="#FFFDF7"/><rect x="50" y="116" width="42" height="68" rx="14" fill="#22C55E" stroke="#15803D" stroke-width="2"/><circle cx="71" cy="92" r="20" fill="#FFE6CE"/><line x1="88" y1="138" x2="216" y2="76" stroke="#64748B" stroke-width="5" stroke-linecap="round"/><rect x="218" y="64" width="26" height="28" rx="4" fill="#BAE6FD" stroke="#0284C7" stroke-width="2"/><rect x="128" y="136" width="32" height="48" rx="12" fill="#38BDF8"/><circle cx="144" cy="112" r="18" fill="#FFE6CE"/><rect x="0" y="192" width="320" height="48" fill="#BBF7D0"/>`,
      'peak-6': `<rect width="320" height="240" fill="url(#sky-grad)"/><path d="M0 168 Q160 124 320 168 L320 240 L0 240 Z" fill="#86EFAC"/><circle cx="72" cy="150" r="6" fill="#FDE047"/><circle cx="102" cy="144" r="5" fill="#FDE047"/><circle cx="242" cy="148" r="6" fill="#FDE047"/><circle cx="272" cy="154" r="5" fill="#FDE047"/><rect x="114" y="176" width="94" height="20" rx="6" fill="#FFFBEB" stroke="#F59E0B" stroke-width="2"/><rect x="64" y="132" width="34" height="50" rx="12" fill="#38BDF8"/><circle cx="81" cy="108" r="18" fill="#FFE6CE"/><rect x="220" y="138" width="30" height="44" rx="12" fill="#FBBF24"/><circle cx="235" cy="116" r="17" fill="#FFE6CE"/>`
    };
    const svg = `<svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="故事繪本插畫">${WC_DEFS}${scenes[panelKey] || ''}</svg>`;
    const url = (customUrl && customUrl.trim()) || getAssetUrl(`story_${panelKey}`) || getAssetUrl(panelKey);
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="故事繪本圖卡" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><span style="display:none;width:100%;height:100%;">${svg}</span>`;
    }
    return svg;
  }

  function getWordArtSVG(emoji = '✨', accent = 'sky', customUrl = '', imageKey = '') {
    const wash = accent === 'sun' ? 'url(#wash-sun)' : 'url(#wash-sky)';
    const ring = accent === 'sun' ? '#FDE68A' : '#BAE6FD';
    const svg = `
      <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="詞彙魔法圖卡">
        ${WC_DEFS}
        <rect width="180" height="180" rx="20" fill="#FFFFFF"/>
        <circle cx="90" cy="92" r="74" fill="${wash}"/>
        <circle cx="90" cy="92" r="56" fill="#FFFFFF" stroke="${ring}" stroke-width="3" stroke-dasharray="7 5"/>
        <text x="90" y="114" text-anchor="middle" font-size="68">${emoji}</text>
        <path d="M36 36 L39 43 L46 45 L39 47 L36 54 L33 47 L26 45 L33 43 Z" fill="#FBBF24"/>
      </svg>
    `;
    const url = (customUrl && customUrl.trim()) || getAssetUrl(imageKey);
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="發音圖卡插畫" style="width:100%;height:100%;object-fit:contain;background:#fbf8ef;border-radius:16px;display:block;" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><span style="display:none;width:100%;height:100%;">${svg}</span>`;
    }
    return svg;
  }

  /**
   * 口腔側面舌位圖（Lateral Sagittal Cross-Section）
   * 優先顯示 Gemini AI 風格 2 生成圖（tongue_g..c / tongue_m），未生成時提供同畫風側面解剖示範 SVG（如 /-m/ 雙唇閉合鼻腔氣流）。
   */
  function getTongueModelMedia(tongueKey = 'tongue_g') {
    const isClosedLips = tongueKey === 'tongue_m';
    const isNasal = tongueKey === 'tongue_n' || tongueKey === 'tongue_m';
    const fallbackSvg = `
      <svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="口腔側面舌位與氣流示意圖">
        ${WC_DEFS}
        <rect width="320" height="240" rx="18" fill="#FFFDF8"/>
        <circle cx="96" cy="128" r="78" fill="url(#wash-sky)"/>
        <circle cx="222" cy="116" r="72" fill="url(#wash-sun)"/>
        <!-- 兒童側面輪廓 -->
        <path d="M114 36 C178 18 242 52 246 116 C248 158 228 192 204 206 L204 232 L138 232 L138 206 C112 204 102 192 102 178 C96 172 95 164 102 158 C95 150 96 142 103 136 C96 132 82 126 84 114 C86 104 98 96 102 84 C100 62 104 44 114 36 Z" fill="#FFE6CE" stroke="#C58B61" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- 頭髮 -->
        <path d="M108 58 C108 26 156 14 204 24 C244 34 260 74 252 126 C244 152 232 162 222 166 C224 146 218 134 208 132 C202 130 198 110 202 92 C182 88 154 78 128 62 Z" fill="#6D4C3D" stroke="#4A3227" stroke-width="2"/>
        <!-- 眼睛與耳朵 -->
        <circle cx="122" cy="88" r="5" fill="#2E2018"/><circle cx="123.6" cy="86.5" r="1.6" fill="#FFFFFF"/>
        <path d="M114 78 Q122 73 130 78" fill="none" stroke="#4A3227" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="212" cy="126" rx="11" ry="16" fill="#FFE6CE" stroke="#C58B61" stroke-width="2"/>
        <!-- 鼻腔與口腔剖面 -->
        <path d="M102 114 C124 98 164 98 184 118 C194 128 196 154 192 206 L174 206 L176 158 C176 142 166 134 148 134 L112 138 Z" fill="#F8A5B0" stroke="#C0566B" stroke-width="1.8"/>
        <!-- 上顎與牙齒 -->
        <path d="M110 138 Q144 126 174 140 L178 152 Q146 138 112 148 Z" fill="#FFF7ED" stroke="#C58B61" stroke-width="1.6"/>
        <rect x="110" y="144" width="8" height="12" rx="3" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.4"/>
        <rect x="111" y="162" width="8" height="11" rx="3" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.4"/>
        <!-- 雙唇狀態（/-m/ 完全合攏） -->
        ${
          isClosedLips
            ? `<path d="M97 157 Q105 158 112 157" fill="none" stroke="#B45309" stroke-width="3" stroke-linecap="round"/>
               <circle cx="101" cy="157" r="4" fill="#FDE047" opacity="0.8"/>`
            : ''
        }
        <!-- 舌頭放置位置（/-m/ 平放放鬆） -->
        <path d="M118 178 C126 164 156 164 170 176 C176 184 174 198 166 202 L124 202 Z" fill="#FB7185" stroke="#BE123C" stroke-width="2"/>
        <!-- 鼻腔氣流箭嘴（/-n/ 與 /-m/ 由鼻腔送出） -->
        ${
          isNasal
            ? `<path d="M184 192 C186 158 184 128 172 118 C154 106 122 108 82 122" fill="none" stroke="#38BDF8" stroke-width="3.6" stroke-dasharray="6 5" stroke-linecap="round"/>
               <polygon points="72,125 84,115 86,127" fill="#38BDF8"/>
               <path d="M62 114 L65 120 L71 122 L65 124 L62 130 L59 124 L53 122 L59 120 Z" fill="#FBBF24"/>`
            : `<path d="M184 188 C184 162 174 152 146 150 L94 154" fill="none" stroke="#38BDF8" stroke-width="3.6" stroke-dasharray="6 5" stroke-linecap="round"/>
               <polygon points="84,155 96,148 96,161" fill="#38BDF8"/>`
        }
      </svg>
    `;
    const url = getAssetUrl(tongueKey);
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="口腔側面舌位示意圖" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit;" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><span style="display:none;width:100%;height:100%;">${fallbackSvg}</span>`;
    }
    return fallbackSvg;
  }

  function getStoryElementMedia(iconKey, label = '故事元素') {
    const url = getAssetUrl(iconKey);
    const safeLabel = String(label || '故事元素').replace(/"/g, '&quot;');
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="${safeLabel}" class="sg-el-img" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" /><span class="sg-el-fallback" style="display:none;">${safeLabel}</span>`;
    }
    return `<span class="sg-el-fallback">${safeLabel}</span>`;
  }

  function getPetItemMedia(itemId, fallbackEmoji = '✨') {
    const url = getAssetUrl(`item_${itemId}`);
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="寵物魔法道具" class="pet-item-art-img" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" /><span class="pet-item-ico" style="display:none;" aria-hidden="true">${fallbackEmoji}</span>`;
    }
    return `<span class="pet-item-ico" aria-hidden="true">${fallbackEmoji}</span>`;
  }

  function getMagicChestMedia() {
    const url = getAssetUrl('pet_magic_chest');
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="每週魔法寶箱" class="pet-chest-art-img" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" /><span style="display:none;font-size:1.7rem;" aria-hidden="true">🎁</span>`;
    }
    return `<span style="font-size:1.7rem;" aria-hidden="true">🎁</span>`;
  }

  function getMapBoardBgMedia() {
    const url = getAssetUrl('hk_mtr_map_bg');
    const svg = `
      <svg class="mtr-bg-art" viewBox="0 0 1000 430" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="mtrStorySky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#CBEBFA"/>
            <stop offset="52%" stop-color="#EAF7FE"/>
            <stop offset="100%" stop-color="#FFFDF3"/>
          </linearGradient>
          <linearGradient id="mtrStorySea" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#7DD3FC"/>
            <stop offset="50%" stop-color="#5EEAD4" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#60A5FA"/>
          </linearGradient>
          <linearGradient id="mtrHillBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#A7F3D0"/>
            <stop offset="100%" stop-color="#6EE7B7"/>
          </linearGradient>
          <linearGradient id="mtrHillFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D9F99D"/>
            <stop offset="100%" stop-color="#86EFAC"/>
          </linearGradient>
        </defs>
        <rect width="1000" height="430" fill="url(#mtrStorySky)"/>
        <circle cx="96" cy="74" r="56" fill="#FEF08A" opacity="0.4"/>
        <circle cx="96" cy="74" r="34" fill="#FDE047" opacity="0.92"/>
        <!-- Soft Storybook Clouds -->
        <g fill="#FFFFFF" opacity="0.9">
          <ellipse cx="230" cy="68" rx="54" ry="20"/><ellipse cx="262" cy="58" rx="34" ry="18"/><ellipse cx="198" cy="72" rx="28" ry="14"/>
          <ellipse cx="520" cy="52" rx="60" ry="20"/><ellipse cx="556" cy="44" rx="36" ry="16"/>
          <ellipse cx="835" cy="74" rx="52" ry="18"/><ellipse cx="866" cy="64" rx="32" ry="15"/>
        </g>
        <!-- Layered HK Peak, Lion Rock & Coastal Islands -->
        <path d="M-20 278 Q120 154 275 244 T590 198 T870 176 L1020 250 L1020 430 L-20 430 Z" fill="url(#mtrHillBack)" opacity="0.86"/>
        <!-- Iconic Harbour & Central Skyline Silhouette -->
        <g fill="#BAE6FD" stroke="#7DD3FC" stroke-width="1.2" opacity="0.82">
          <rect x="330" y="196" width="22" height="58" rx="3"/>
          <rect x="358" y="176" width="28" height="78" rx="4"/>
          <polygon points="402,254 416,158 430,254" fill="#A5F3FC"/>
          <rect x="444" y="186" width="24" height="68" rx="3"/>
          <rect x="476" y="146" width="28" height="108" rx="6"/>
          <rect x="486" y="132" width="8" height="16" rx="2"/>
          <rect x="514" y="192" width="26" height="62" rx="3"/>
        </g>
        <!-- Central Ferris Wheel & Castle Accent Silhouettes -->
        <g opacity="0.72" stroke="#F59E0B" stroke-width="2.2" fill="none">
          <circle cx="755" cy="196" r="32" fill="rgba(254,249,195,0.4)"/>
          <line x1="742" y1="226" x2="755" y2="196"/><line x1="768" y1="226" x2="755" y2="196"/>
        </g>
        <g opacity="0.78">
          <rect x="892" y="178" width="44" height="44" rx="4" fill="#FBCFE8" stroke="#EC4899" stroke-width="1.5"/>
          <polygon points="890,178 902,152 914,178" fill="#60A5FA"/>
          <polygon points="914,178 926,156 938,178" fill="#A78BFA"/>
        </g>
        <!-- Shimmering Victoria Harbour Waterway -->
        <path d="M-20 246 Q250 220 510 250 T1020 222 L1020 302 Q730 326 490 296 T-20 304 Z" fill="url(#mtrStorySea)" opacity="0.78"/>
        <path d="M160 264 h90 M360 278 h120 M560 262 h110 M790 276 h95" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/>
        <!-- Star Ferry & Junk Boat -->
        <g transform="translate(362, 246)">
          <path d="M0 14 L52 14 L46 24 L6 24 Z" fill="#059669"/>
          <rect x="8" y="6" width="36" height="8" rx="3" fill="#FFFBEB" stroke="#047857" stroke-width="1.3"/>
        </g>
        <g transform="translate(642, 244)">
          <path d="M0 20 L38 20 L32 28 L6 28 Z" fill="#92400E"/>
          <path d="M12 20 L12 2 L28 16 Z" fill="#E11D48"/><path d="M22 20 L22 5 L35 17 Z" fill="#F97316"/>
        </g>
        <!-- Foreground Sunny Lush Promenades & Gardens -->
        <path d="M-20 326 Q190 270 430 318 T760 292 T1020 328 L1020 430 L-20 430 Z" fill="url(#mtrHillFront)"/>
        <path d="M-20 366 Q260 320 540 368 T1020 352 L1020 430 L-20 430 Z" fill="#ECFCCB" opacity="0.72"/>
        <!-- Golden Magic Sparkles -->
        <g fill="#FDE047" opacity="0.88">
          <path d="M196 130 l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>
          <path d="M582 114 l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>
          <path d="M846 142 l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>
        </g>
        <!-- Subtle MTR Emblem Pill -->
        <g transform="translate(20, 16)">
          <rect x="0" y="0" width="154" height="32" rx="16" fill="#FFFFFF" opacity="0.92" stroke="#38BDF8" stroke-width="1.6"/>
          <circle cx="19" cy="16" r="9" fill="none" stroke="#E11D48" stroke-width="2.5"/>
          <path d="M13 16h12M19 10v12" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>
          <text x="36" y="21" font-size="13" font-weight="800" fill="#0369A1" font-family="sans-serif">香港語言探索線</text>
        </g>
      </svg>
    `;
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="香港魔法探索地圖背景" class="mtr-bg-art" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><span class="mtr-bg-art" style="display:none;">${svg}</span>`;
    }
    return svg;
  }

  function getPetFoodMedia(foodId, fallbackEmoji = '🍽️') {
    const url = getAssetUrl(`food_${foodId}`);
    if (url) {
      return `<img src="${safeAttrUrl(url)}" alt="寵物美食" class="pet-food-photo" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';" /><span class="pet-food-ico" style="display:none;" aria-hidden="true">${fallbackEmoji}</span>`;
    }
    return `<span class="pet-food-ico" aria-hidden="true">${fallbackEmoji}</span>`;
  }

  return {
    getAssetUrl,
    getFungSirSVG,
    getFungSirMedia,
    getLandmarkThumbMedia,
    getMapBoardBgMedia,
    getPetAvatarSVG,
    getMagicPetSVG,
    getAccessorySVG,
    getPetDressedAvatar,
    getPetStageMedia,
    getStoryPanelSVG,
    getStoryElementMedia,
    getPetItemMedia,
    getPetFoodMedia,
    getMagicChestMedia,
    getWordArtSVG,
    getTongueModelMedia
  };
})();
