/* ============================================================================
   VICE CITY 26 — MULTI-LAYER SAMPLE-BASED VEHICLE & WORLD WEBAUDIO ENGINE
   Real Multi-Layer Engine Banks (V8, Supercar, Sedan, Compact, Superbike,
   Harley Chopper, Heavy Diesel Truck, Panzer Tank) + 5-Speed Gearbox Shifts,
   Turbo BOV, Exhaust Backfires, Real Horns, Sirens, Skids, Doors & Crashes
   ============================================================================ */

const VEHICLE_AUDIO_MANIFEST = {
    // 5-Layer OGG Engine Banks (Idle / Low / Mid / High / Limiter)
    v8_idle: "assets/sfx/vehicles/v8_idle.ogg",
    v8_low: "assets/sfx/vehicles/v8_low.ogg",
    v8_mid: "assets/sfx/vehicles/v8_mid.ogg",
    v8_high: "assets/sfx/vehicles/v8_high.ogg",
    v8_limiter: "assets/sfx/vehicles/v8_limiter.ogg",

    super_idle: "assets/sfx/vehicles/super_idle.ogg",
    super_low: "assets/sfx/vehicles/super_low.ogg",
    super_mid: "assets/sfx/vehicles/super_mid.ogg",
    super_high: "assets/sfx/vehicles/super_high.ogg",
    super_limiter: "assets/sfx/vehicles/super_limiter.ogg",

    sedan_idle: "assets/sfx/vehicles/sedan_idle.ogg",
    sedan_low: "assets/sfx/vehicles/sedan_low.ogg",
    sedan_mid: "assets/sfx/vehicles/sedan_mid.ogg",
    sedan_high: "assets/sfx/vehicles/sedan_high.ogg",
    sedan_limiter: "assets/sfx/vehicles/sedan_limiter.ogg",

    compact_idle: "assets/sfx/vehicles/compact_idle.ogg",
    compact_low: "assets/sfx/vehicles/compact_low.ogg",
    compact_mid: "assets/sfx/vehicles/compact_mid.ogg",
    compact_high: "assets/sfx/vehicles/compact_high.ogg",

    moto_idle: "assets/sfx/vehicles/moto_idle.ogg",
    moto_low: "assets/sfx/vehicles/moto_low.ogg",
    moto_mid: "assets/sfx/vehicles/moto_mid.ogg",
    moto_high: "assets/sfx/vehicles/moto_high.ogg",
    moto_limiter: "assets/sfx/vehicles/moto_limiter.ogg",

    // Chopper, Heavy Diesel Truck & Tank Loops
    harley_idle: "assets/sfx/vehicles/harley_idle.wav",
    harley_rev: "assets/sfx/vehicles/harley_rev.wav",
    harley_start: "assets/sfx/vehicles/harley_start.wav",

    truck_idle: "assets/sfx/vehicles/truck_idle.wav",
    truck_rev: "assets/sfx/vehicles/truck_rev.wav",
    truck_start: "assets/sfx/vehicles/truck_start.wav",

    tank_idle: "assets/sfx/vehicles/tank_idle.wav",
    tank_rev: "assets/sfx/vehicles/tank_rev.wav",
    tank_start: "assets/sfx/vehicles/tank_start.wav",
    tank_tracks: "assets/sfx/vehicles/tank_tracks.wav",
    tank_turret_loop: "assets/sfx/vehicles/tank_turret_loop.wav",

    // Authentic GTA Bicycle Brass Rotary Bell, E-Scooter & Police Chopper Loops
    bike_bell: "assets/sfx/vehicles/bike_bell.wav",
    scooter_loop: "assets/sfx/vehicles/scooter_loop.wav",
    scooter_horn: "assets/sfx/vehicles/scooter_horn.wav",
    heli_rotor_loop: "assets/sfx/vehicles/heli_rotor_loop.wav",

    // Authentic GTA 1 Boat Engine (STYLE001.G24 eVehicleClass_Boat mEngine=12 / LEVEL001.SDT #57) & Marine Watercraft Loops
    gta_boat_engine: "assets/sfx/vehicles/gta_boat_engine.wav",
    boat_idle: "assets/sfx/vehicles/boat_idle.wav",
    boat_rev: "assets/sfx/vehicles/boat_rev.wav",
    jetski_idle: "assets/sfx/vehicles/jetski_idle.wav",
    jetski_rev: "assets/sfx/vehicles/jetski_rev.wav",
    airboat_idle: "assets/sfx/vehicles/airboat_idle.wav",
    airboat_rev: "assets/sfx/vehicles/airboat_rev.wav",
    boat_water_loop: "assets/sfx/vehicles/boat_water_loop.wav",
    horn_boat: "assets/sfx/vehicles/horn_boat.wav",

    // Starters & Doors
    start_v8: "assets/sfx/vehicles/start_v8.wav",
    start_super: "assets/sfx/vehicles/start_super.wav",
    start_sedan: "assets/sfx/vehicles/start_sedan.wav",
    car_door: "assets/sfx/vehicles/car_door.wav",
    truck_door: "assets/sfx/vehicles/truck_door.wav",

    // Transmission, Turbo & Exhaust Backfires
    gear_shift_up: "assets/sfx/vehicles/gear_shift_up.wav",
    gear_shift_down: "assets/sfx/vehicles/gear_shift_down.wav",
    turbo_bov: "assets/sfx/vehicles/turbo_bov.wav",
    turbo_whistle: "assets/sfx/vehicles/turbo_whistle.wav",
    supercharger_whine: "assets/sfx/vehicles/supercharger_whine.wav",
    backfire_1: "assets/sfx/vehicles/backfire_1.wav",
    backfire_2: "assets/sfx/vehicles/backfire_2.wav",
    backfire_3: "assets/sfx/vehicles/backfire_3.wav",

    // Tires, Air Brakes & Reverse Warning
    tire_skid_loop: "assets/sfx/vehicles/tire_skid_loop.wav",
    tire_squeal: "assets/sfx/vehicles/tire_squeal.wav",
    air_brake: "assets/sfx/vehicles/air_brake.wav",
    reverse_beep: "assets/sfx/vehicles/reverse_beep.wav",

    // Horns
    horn_car: "assets/sfx/vehicles/horn_car.wav",
    horn_sport: "assets/sfx/vehicles/horn_sport.wav",
    horn_truck: "assets/sfx/vehicles/horn_truck.wav",
    horn_airhorn: "assets/sfx/vehicles/horn_airhorn.wav?v=101_248",
    horn_dixie: "assets/sfx/vehicles/horn_dixie.wav",

    // Emergency Sirens
    siren_police: "assets/sfx/vehicles/siren_police.wav?v=101_248",
    siren_medic: "assets/sfx/vehicles/siren_medic.wav?v=101_248",
    siren_firetruck: "assets/sfx/vehicles/siren_firetruck.wav?v=101_248",

    // Crash Impacts
    crash_heavy: "assets/sfx/vehicles/crash_heavy.wav",
    crash_metal: "assets/sfx/vehicles/crash_metal.wav",

    // Weapons (Modern High-Definition + Authentic GTA Layers)
    shot_pistol_1: "assets/sfx/world/shot_pistol_1.ogg",
    shot_pistol_2: "assets/sfx/world/shot_pistol_2.wav",
    gta_shot_pistol: "assets/sfx/world/gta_shot_pistol.wav",
    pistol_reload: "assets/sfx/world/pistol_reload.ogg",

    shot_uzi_1: "assets/sfx/world/shot_uzi_1.ogg",
    shot_uzi_2: "assets/sfx/world/shot_uzi_2.ogg",
    shot_uzi_3: "assets/sfx/world/shot_uzi_3.ogg",
    gta_shot_uzi: "assets/sfx/world/gta_shot_uzi.wav",
    heavy_mg_shot: "assets/sfx/world/heavy_mg_shot.wav",

    shot_shotgun_1: "assets/sfx/world/shot_shotgun_1.ogg",
    shot_shotgun_2: "assets/sfx/world/shot_shotgun_2.wav",
    shotgun_reload: "assets/sfx/world/shotgun_reload.ogg",

    gta_shot_rocket: "assets/sfx/world/gta_shot_rocket.wav",
    cannon_blast: "assets/sfx/world/cannon_blast.wav",

    gta_shot_flamethrower: "assets/sfx/world/gta_shot_flamethrower.wav",
    flame_burst: "assets/sfx/world/flame_burst.ogg",

    electro_zap: "assets/sfx/world/electro_zap.ogg",
    gta_scream_electro: "assets/sfx/world/gta_scream_electro.wav",

    melee_swing: "assets/sfx/world/melee_swing.ogg",
    gta_punch: "assets/sfx/world/gta_punch.wav",
    melee_hit_1: "assets/sfx/world/melee_hit_1.ogg",
    melee_hit_2: "assets/sfx/world/melee_hit_2.ogg",

    // Explosions, Bullet Ricochets & Shell Casings
    explosion_modern: "assets/sfx/world/explosion_modern.ogg",
    gta_explosion: "assets/sfx/world/gta_explosion.wav",
    gta_huge_explosion: "assets/sfx/world/gta_huge_explosion.wav",
    ricochet_1: "assets/sfx/world/ricochet_1.ogg",
    ricochet_2: "assets/sfx/world/ricochet_2.ogg",
    ricochet_3: "assets/sfx/world/ricochet_3.ogg",
    gta_ricochet: "assets/sfx/world/gta_ricochet.wav",
    casing_bounce_1: "assets/sfx/world/casing_bounce_1.ogg",
    casing_bounce_2: "assets/sfx/world/casing_bounce_2.ogg",

    // Pedestrian Screams, Pain & Roadkill Splat
    gta_scream_scared_1: "assets/sfx/world/gta_scream_scared_1.wav",
    gta_scream_scared_2: "assets/sfx/world/gta_scream_scared_2.wav",
    gta_scream_scared_3: "assets/sfx/world/gta_scream_scared_3.wav",
    gta_scream_die_1: "assets/sfx/world/gta_scream_die_1.wav",
    gta_scream_die_2: "assets/sfx/world/gta_scream_die_2.wav",
    gta_scream_die_3: "assets/sfx/world/gta_scream_die_3.wav",
    pain_1: "assets/sfx/world/pain_1.ogg",
    pain_2: "assets/sfx/world/pain_2.ogg",
    pain_3: "assets/sfx/world/pain_3.ogg",
    die_1: "assets/sfx/world/die_1.ogg",
    die_2: "assets/sfx/world/die_2.ogg",
    gta_squashed: "assets/sfx/world/gta_squashed.wav",
    splat: "assets/sfx/world/splat.wav",

    // Footsteps & Water Splash
    gta_step_1: "assets/sfx/world/gta_step_1.wav",
    gta_step_2: "assets/sfx/world/gta_step_2.wav",
    step_soft: "assets/sfx/world/step_soft.ogg",
    step_grass: "assets/sfx/world/step_grass.ogg",
    gta_water_splash: "assets/sfx/world/gta_water_splash.wav",
    water_splash_1: "assets/sfx/world/water_splash_1.ogg",
    water_splash_2: "assets/sfx/world/water_splash_2.ogg",

    // World Objects, Pickups, Doors, Payphone, Pager & Comedy
    gta_car_door_open: "assets/sfx/world/gta_car_door_open.wav",
    gta_car_door_close: "assets/sfx/world/gta_car_door_close.wav",
    gta_carjack: "assets/sfx/world/gta_carjack.wav",
    gta_pickup: "assets/sfx/world/gta_pickup.wav",
    pickup_weapon: "assets/sfx/world/pickup_weapon.ogg",
    pickup_armor: "assets/sfx/world/pickup_armor.ogg",
    pickup_health: "assets/sfx/world/pickup_health.ogg",
    gta_crate_break: "assets/sfx/world/gta_crate_break.wav",
    gta_phone_ring: "assets/sfx/world/gta_phone_ring.wav",
    gta_pager: "assets/sfx/world/gta_pager.wav",
    ankle_alarm: "assets/sfx/world/ankle_alarm.ogg",
    gta_burp: "assets/sfx/world/gta_burp.wav",
    gta_fart: "assets/sfx/world/gta_fart.wav",

    // Authentic GTA Vocal Announcer Clips
    gta_vocal_grand_theft_auto: "assets/sfx/world/gta_vocal_grand_theft_auto.wav",
    gta_vocal_mission_complete: "assets/sfx/world/gta_vocal_mission_complete.wav",
    gta_vocal_mission_failed: "assets/sfx/world/gta_vocal_mission_failed.wav",
    gta_vocal_kill_frenzy: "assets/sfx/world/gta_vocal_kill_frenzy.wav",
    gta_vocal_excellent: "assets/sfx/world/gta_vocal_excellent.wav",
    gta_vocal_player_dies: "assets/sfx/world/gta_vocal_player_dies.wav",

    // Nature Ambience
    bird_call: "assets/sfx/world/bird_call.ogg",
    night_crickets: "assets/sfx/world/night_crickets.ogg"
};

const ENGINE_BANK_SPECS = {
    SUPER: [
        { key: "super_idle", center: 0.0, width: 0.34, baseRate: 0.96, rateSpan: 0.24, gain: 0.14 },
        { key: "super_low", center: 0.30, width: 0.38, baseRate: 0.84, rateSpan: 0.44, gain: 0.16 },
        { key: "super_mid", center: 0.64, width: 0.38, baseRate: 0.82, rateSpan: 0.48, gain: 0.17 },
        { key: "super_high", center: 0.96, width: 0.38, baseRate: 0.80, rateSpan: 0.50, gain: 0.19 }
    ],
    V8: [
        { key: "v8_idle", center: 0.0, width: 0.35, baseRate: 0.95, rateSpan: 0.22, gain: 0.16 },
        { key: "v8_low", center: 0.30, width: 0.38, baseRate: 0.84, rateSpan: 0.42, gain: 0.18 },
        { key: "v8_mid", center: 0.64, width: 0.38, baseRate: 0.82, rateSpan: 0.44, gain: 0.18 },
        { key: "v8_high", center: 0.96, width: 0.38, baseRate: 0.80, rateSpan: 0.46, gain: 0.20 }
    ],
    SEDAN: [
        { key: "sedan_idle", center: 0.0, width: 0.36, baseRate: 0.96, rateSpan: 0.22, gain: 0.15 },
        { key: "sedan_low", center: 0.32, width: 0.38, baseRate: 0.84, rateSpan: 0.40, gain: 0.17 },
        { key: "sedan_mid", center: 0.65, width: 0.38, baseRate: 0.82, rateSpan: 0.42, gain: 0.17 },
        { key: "sedan_high", center: 0.96, width: 0.38, baseRate: 0.80, rateSpan: 0.42, gain: 0.185 }
    ],
    COMPACT: [
        { key: "compact_idle", center: 0.0, width: 0.36, baseRate: 0.96, rateSpan: 0.24, gain: 0.15 },
        { key: "compact_low", center: 0.32, width: 0.38, baseRate: 0.84, rateSpan: 0.42, gain: 0.17 },
        { key: "compact_mid", center: 0.65, width: 0.38, baseRate: 0.82, rateSpan: 0.44, gain: 0.17 },
        { key: "compact_high", center: 0.96, width: 0.38, baseRate: 0.80, rateSpan: 0.46, gain: 0.185 }
    ],
    MOTO: [
        { key: "moto_idle", center: 0.0, width: 0.34, baseRate: 0.96, rateSpan: 0.26, gain: 0.14 },
        { key: "moto_low", center: 0.30, width: 0.38, baseRate: 0.84, rateSpan: 0.46, gain: 0.16 },
        { key: "moto_mid", center: 0.64, width: 0.38, baseRate: 0.82, rateSpan: 0.48, gain: 0.17 },
        { key: "moto_high", center: 0.96, width: 0.38, baseRate: 0.80, rateSpan: 0.52, gain: 0.19 }
    ],
    HARLEY: [
        { key: "harley_idle", center: 0.0, width: 0.52, baseRate: 0.94, rateSpan: 0.30, gain: 0.18 },
        { key: "harley_rev", center: 0.72, width: 0.70, baseRate: 0.78, rateSpan: 0.52, gain: 0.20 }
    ],
    TRUCK: [
        { key: "truck_idle", center: 0.0, width: 0.52, baseRate: 0.94, rateSpan: 0.26, gain: 0.17 },
        { key: "truck_rev", center: 0.72, width: 0.70, baseRate: 0.78, rateSpan: 0.46, gain: 0.19 }
    ],
    TANK: [
        { key: "tank_idle", center: 0.0, width: 0.56, baseRate: 0.92, rateSpan: 0.24, gain: 0.20 },
        { key: "tank_rev", center: 0.68, width: 0.72, baseRate: 0.80, rateSpan: 0.44, gain: 0.22 },
        { key: "tank_tracks", center: 0.56, width: 0.75, baseRate: 0.78, rateSpan: 0.58, gain: 0.19 },
        { key: "tank_turret_loop", center: 0.50, width: 0.90, baseRate: 0.90, rateSpan: 0.35, gain: 0.16 }
    ],
    BICYCLE: [],
    ESCOOTER: [
        { key: "scooter_loop", center: 0.50, width: 0.95, baseRate: 0.74, rateSpan: 0.78, gain: 0.19 }
    ],
    BOAT: [
        { key: "boat_idle", center: 0.0, width: 0.56, baseRate: 0.90, rateSpan: 0.28, gain: 0.17 },
        { key: "gta_boat_engine", center: 0.48, width: 0.62, baseRate: 0.82, rateSpan: 0.42, gain: 0.18 },
        { key: "boat_rev", center: 0.82, width: 0.66, baseRate: 0.80, rateSpan: 0.44, gain: 0.20 },
        { key: "boat_water_loop", center: 0.55, width: 0.85, baseRate: 0.84, rateSpan: 0.38, gain: 0.19 }
    ],
    JETSKI: [
        { key: "jetski_idle", center: 0.0, width: 0.54, baseRate: 0.92, rateSpan: 0.32, gain: 0.16 },
        { key: "gta_boat_engine", center: 0.50, width: 0.60, baseRate: 0.94, rateSpan: 0.48, gain: 0.16 },
        { key: "jetski_rev", center: 0.82, width: 0.66, baseRate: 0.84, rateSpan: 0.50, gain: 0.19 },
        { key: "boat_water_loop", center: 0.55, width: 0.85, baseRate: 0.92, rateSpan: 0.42, gain: 0.18 }
    ],
    AIRBOAT: [
        { key: "airboat_idle", center: 0.0, width: 0.54, baseRate: 0.90, rateSpan: 0.30, gain: 0.17 },
        { key: "airboat_rev", center: 0.74, width: 0.72, baseRate: 0.78, rateSpan: 0.46, gain: 0.20 },
        { key: "boat_water_loop", center: 0.55, width: 0.85, baseRate: 0.86, rateSpan: 0.40, gain: 0.18 }
    ]
};

class RetroAudioEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.initialized = false;

        // Radio Station Metadata (YouTube Soundtrack — Nl7r0rL38nU primary)
        this.stations = [
            { name: "FLASH FM LEONIDA 97.1", genre: "Vice Outrun Synthwave", bpm: 124, videoId: "Nl7r0rL38nU" },
            { name: "CALIENTE 98.3 MIAMI", genre: "Leonida Latin Electro-Bass", bpm: 118, videoId: "Nl7r0rL38nU" },
            { name: "OCEAN DRIVE BOOGIE 101.9", genre: "Sunset Coast Italo-Disco", bpm: 120, videoId: "Nl7r0rL38nU" },
            { name: "GELLHORN GARAGE 104.5", genre: "90s GTA 1 Big Beat & Synth-Rock", bpm: 132, videoId: "Nl7r0rL38nU" }
        ];

        this.currentStationIdx = 0;
        this.inVehicle = false;
        this.ytRadioPlaying = true;
        this.musicEnabled = false;
        this.musicVolume = 0;
        this._unlockedBuffer = false;

        // Preloaded Raw ArrayBuffers & Decoded WebAudio Buffers (lazy on-demand + throttled decode queue on mobile!)
        this._isMobileAudio = typeof window !== "undefined" && Boolean(
            (typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "")) ||
            (window.matchMedia && window.matchMedia("(pointer: coarse)").matches && Math.min(window.innerWidth || 9999, window.innerHeight || 9999) <= 820)
        );
        this._rawArrayBuffers = {};
        this.buffers = {};
        this._fetchingKeys = new Set();
        this._fetchQueue = [];
        this._queuedFetchKeys = new Set();
        this._decodingKeys = new Set();
        this._queuedDecodeKeys = new Set();
        this._decodeQueue = [];
        this._activeDecodeCount = 0;
        this._failCounts = {};
        this._failedKeys = new Set();
        this._pendingPlayOnDecode = {};

        // Multi-Layer Player Vehicle Engine State
        this._activeEngineClass = null;
        this._engineLayers = [];
        this.engineMasterFilter = null;
        this.engineMasterGain = null;
        this._currentGear = 1;
        this._smoothedRpm = 0.0;
        this._shiftDipTimer = 0.0;
        this._shiftCooldown = 0.0;
        this._bovCooldown = 0.0;
        this._airBrakeCooldown = 0.0;
        this._reverseBeepTimer = 0.0;
        this._prevThrottle = 0;
        this._prevAbsSpeed = 0;

        // Looping Tire Skid Node (active while drifting)
        this._skidLoopNode = null;
        this._skidLoopGain = null;

        // Looping Emergency Siren Node (Police / Ambulance / Fire Truck)
        this._activeSirenKey = null;
        this._sirenNode = null;
        this.sirenGain = null;
        this.sirenPhase = 0;

        // Spatial AI Traffic Pass-By Sample Loop (with Doppler shift!)
        this._trafficCarNode = null;
        this._trafficMotoNode = null;
        this.trafficFilter = null;
        this.trafficGain = null;

        // Ocean Surf & City Ambience continuous filtered noise
        this.oceanFilter = null;
        this.oceanGain = null;
        this.cityHumOsc = null;
        this.cityHumGain = null;
        this.ambientTimer = 0;
        this.seagullCooldown = 6.0;
        this.cricketCooldown = 2.5;

        // Active one-shot voice pool (prevents WebAudio mixer overload / stuck buffer loops during heavy chaos)
        this._activeVoices = [];
        this._maxActiveVoices = this._isMobileAudio ? 8 : 14;
        this._sharedNoiseBuffer = null;

        // Start fetching audio files (deferred & lazy on mobile so boot never freezes or bloats PCM RAM!)
        this._preloadRawAudioFiles();
    }

    _ensureKeyLoaded(key, highPriority = false) {
        if (!key || this.buffers[key] || this._failedKeys.has(key)) return;
        if (this._rawArrayBuffers[key]) {
            if (this.ctx) this._decodeKey(key, highPriority);
            return;
        }
        if (this._fetchingKeys.has(key) || this._decodingKeys.has(key)) return;
        if (!VEHICLE_AUDIO_MANIFEST[key] || typeof fetch !== "function") return;
        if (this._queuedFetchKeys.has(key)) {
            if (highPriority) {
                const idx = this._fetchQueue.indexOf(key);
                if (idx > 0) {
                    this._fetchQueue.splice(idx, 1);
                    this._fetchQueue.unshift(key);
                }
            }
            this._pumpFetchQueue();
            return;
        }
        this._queuedFetchKeys.add(key);
        if (highPriority) {
            this._fetchQueue.unshift(key);
        } else {
            this._fetchQueue.push(key);
        }
        this._pumpFetchQueue();
    }

    _pumpFetchQueue() {
        if (typeof fetch !== "function") return;
        const maxConcFetch = this._isMobileAudio ? 2 : 6;
        while (this._fetchingKeys.size < maxConcFetch && this._fetchQueue.length > 0) {
            const key = this._fetchQueue.shift();
            this._queuedFetchKeys.delete(key);
            if (!key || this.buffers[key] || this._rawArrayBuffers[key] || this._fetchingKeys.has(key) || this._failedKeys.has(key)) {
                continue;
            }
            const url = VEHICLE_AUDIO_MANIFEST[key];
            if (!url) continue;
            const fetchUrl = url.includes("?") ? url : `${url}?v=101_118`;
            this._fetchingKeys.add(key);
            fetch(fetchUrl, { cache: "force-cache" })
                .then((res) => (res && res.ok ? res.arrayBuffer() : null))
                .then((buf) => {
                    this._fetchingKeys.delete(key);
                    if (buf && buf.byteLength > 0) {
                        this._rawArrayBuffers[key] = buf;
                        if (this.ctx) {
                            const isUrgent = Boolean(this._pendingPlayOnDecode && this._pendingPlayOnDecode[key]);
                            this._decodeKey(key, isUrgent);
                        }
                    } else {
                        this._failCounts[key] = (this._failCounts[key] || 0) + 1;
                        if (this._failCounts[key] >= 3) {
                            this._failedKeys.add(key);
                        }
                    }
                    this._pumpFetchQueue();
                })
                .catch(() => {
                    this._fetchingKeys.delete(key);
                    this._failCounts[key] = (this._failCounts[key] || 0) + 1;
                    if (this._failCounts[key] >= 3) {
                        this._failedKeys.add(key);
                    }
                    this._pumpFetchQueue();
                });
        }
    }

    _preloadRawAudioFiles() {
        if (typeof window === "undefined" || typeof fetch !== "function") return;
        const corePriorityKeys = [
            "sedan_idle", "sedan_low", "sedan_mid", "sedan_high",
            "v8_idle", "v8_low", "v8_mid", "v8_high",
            "super_idle", "super_low", "super_mid", "super_high",
            "moto_idle", "moto_low", "moto_mid", "moto_high",
            "car_door", "gta_car_door_open", "gta_car_door_close",
            "start_sedan", "start_v8", "start_super",
            "crash_metal", "crash_heavy", "tire_skid_loop",
            "siren_police", "siren_medic", "siren_firetruck",
            "horn_car", "horn_sport", "horn_truck",
            "shot_pistol_1", "gta_shot_pistol", "shot_uzi_1", "gta_shot_uzi",
            "shot_shotgun_1", "explosion_modern", "gta_explosion",
            "gta_pickup", "gta_pager", "gta_scream_scared_1", "gta_scream_die_1",
            "gta_step_1", "gta_step_2"
        ];
        if (this._isMobileAudio) {
            const mobileCoreKeys = corePriorityKeys.slice(0, 18);
            setTimeout(() => {
                for (const k of mobileCoreKeys) {
                    this._ensureKeyLoaded(k, false);
                }
            }, 600);
            return;
        }
        // On desktop, enqueue Priority Tier 1 core sounds first, then Tier 2 ambient/secondary clips
        // via a 6-connection concurrent pool (eliminates the 114-simultaneous-request startup storm!)
        for (const k of corePriorityKeys) {
            this._ensureKeyLoaded(k, false);
        }
        setTimeout(() => {
            for (const k of Object.keys(VEHICLE_AUDIO_MANIFEST)) {
                if (!this.buffers[k] && !this._rawArrayBuffers[k] && !this._queuedFetchKeys.has(k) && !this._fetchingKeys.has(k)) {
                    this._ensureKeyLoaded(k, false);
                }
            }
        }, 350);
    }

    _decodeKey(key, highPriority = false) {
        if (!key || this.buffers[key] || this._failedKeys.has(key) || this._decodingKeys.has(key)) {
            return;
        }
        if (this._queuedDecodeKeys.has(key)) {
            if (highPriority) {
                const idx = this._decodeQueue.indexOf(key);
                if (idx > 0) {
                    this._decodeQueue.splice(idx, 1);
                    this._decodeQueue.unshift(key);
                }
            }
            this._pumpDecodeQueue();
            return;
        }
        if (!this._rawArrayBuffers[key]) {
            this._ensureKeyLoaded(key, highPriority);
            return;
        }
        if (!this.ctx) return;
        this._queuedDecodeKeys.add(key);
        if (highPriority) {
            this._decodeQueue.unshift(key);
        } else {
            this._decodeQueue.push(key);
        }
        this._pumpDecodeQueue();
    }

    _pumpDecodeQueue() {
        if (!this.ctx) return;
        const maxConc = this._isMobileAudio ? 2 : 6;
        while (this._activeDecodeCount < maxConc && this._decodeQueue.length > 0) {
            const key = this._decodeQueue.shift();
            this._queuedDecodeKeys.delete(key);
            if (!key || this.buffers[key] || this._failedKeys.has(key) || this._decodingKeys.has(key)) continue;
            const raw = this._rawArrayBuffers[key];
            if (!raw) continue;
            // Transfer ownership directly to decodeAudioData without raw.slice(0) memory duplication!
            delete this._rawArrayBuffers[key];
            this._decodingKeys.add(key);
            this._activeDecodeCount++;
            try {
                this.ctx.decodeAudioData(
                    raw,
                    (audioBuf) => {
                        this.buffers[key] = audioBuf;
                        this._decodingKeys.delete(key);
                        this._activeDecodeCount = Math.max(0, this._activeDecodeCount - 1);
                        if ((key === "sedan_low" || key === "moto_low") && this.initialized) {
                            this._ensureTrafficSampleLoops();
                        }
                        if (this._pendingPlayOnDecode && this._pendingPlayOnDecode[key]) {
                            const req = this._pendingPlayOnDecode[key];
                            delete this._pendingPlayOnDecode[key];
                            if (performance.now() - req.ts < 420) {
                                this.playSample(key, req.vol, req.rate, req.maxDuration);
                            }
                        }
                        this._pumpDecodeQueue();
                    },
                    () => {
                        this._failCounts[key] = (this._failCounts[key] || 0) + 1;
                        if (this._failCounts[key] >= 3) {
                            this._failedKeys.add(key);
                        }
                        this._decodingKeys.delete(key);
                        this._activeDecodeCount = Math.max(0, this._activeDecodeCount - 1);
                        this._pumpDecodeQueue();
                    }
                );
            } catch (_e) {
                this._failCounts[key] = (this._failCounts[key] || 0) + 1;
                if (this._failCounts[key] >= 3) {
                    this._failedKeys.add(key);
                }
                this._decodingKeys.delete(key);
                this._activeDecodeCount = Math.max(0, this._activeDecodeCount - 1);
            }
        }
    }

    _decodeAllAvailable() {
        if (!this.ctx) return;
        for (const key of Object.keys(this._rawArrayBuffers)) {
            this._decodeKey(key);
        }
    }

    getVehicleAudioClass(specKey) {
        switch (specKey) {
            case "BANSHEE_GT":
            case "PENETRATOR_GT":
            case "PORKA_TURBO":
            case "STINGER_CABRIO":
            case "TURISMO_CABRIO":
            case "VICE_CHEETAH":
            case "SILVER_ROADSTER":
            case "COSSIE_RS":
                return "SUPER";

            case "CHALLENGER_RT":
            case "MINT_STALLION":
            case "TULIP_MUSCLE":
            case "FJORD_FASTBACK":
            case "MONSTER_BUGGY":
            case "GATOR_4X4":
            case "PICKUP_4X4":
            case "VCPD_CRUISER":
                return "V8";

            case "SPEEDBOAT":
            case "YACHT":
                return "BOAT";

            case "SUPERBIKE":
                return "MOTO";

            case "JETSKI":
                return "JETSKI";

            case "HARLEY_BIKE":
                return "HARLEY";

            case "AIRBOAT":
            case "SWAMP_BOAT":
                return "AIRBOAT";

            case "BMX_BIKE":
                return "BICYCLE";

            case "E_SCOOTER":
            case "FAGGIO_SCOOTER":
                return "ESCOOTER";

            case "PANZER_TANK":
                return "TANK";

            case "BOXVILLE_VAN":
            case "CITY_BUS":
            case "TOUR_COACH":
            case "FLATBED_TRUCK":
            case "TOW_TRUCK":
            case "TANKER_RIG":
            case "SWAT_ENFORCER":
            case "BRINKS_TRUCK":
            case "FIRE_TRUCK":
            case "MEDIC_AMBULANCE":
                return "TRUCK";

            case "BEETLE_BUG":
            case "MICRO_KART":
            case "PICKUP_TRUCK":
            case "CAMPER_PICKUP":
            case "HOTDOG_VAN":
                return "COMPACT";

            default:
                return "SEDAN";
        }
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            this.initialized = true;

            // Master SFX Boost Gain Node + Limiter Compressor
            this.sfxCompressor = this.ctx.createDynamicsCompressor();
            this.sfxCompressor.threshold.value = -8;
            this.sfxCompressor.knee.value = 10;
            this.sfxCompressor.ratio.value = 4;
            this.sfxCompressor.attack.value = 0.003;
            this.sfxCompressor.release.value = 0.15;
            this.sfxCompressor.connect(this.ctx.destination);

            this.sfxMasterGain = this.ctx.createGain();
            this.sfxMasterGain.gain.value = 4.2;
            this.sfxMasterGain.connect(this.sfxCompressor);

            this.musicMasterGain = this.ctx.createGain();
            this.musicMasterGain.gain.value = 1.45;
            this.musicMasterGain.connect(this.sfxCompressor);

            // Decode any preloaded vehicle audio buffers immediately
            this._decodeAllAvailable();

            // Auto-recover AudioContext if mobile OS interrupts or suspends it
            this.ctx.onstatechange = () => {
                if (this.ctx && this.ctx.state !== "running" && !document.hidden && !this.muted) {
                    this.ctx.resume().catch(() => {});
                }
            };
            const onVisOrFocus = () => {
                if (!document.hidden && this.ctx && this.ctx.state !== "running" && !this.muted) {
                    this.ctx.resume().catch(() => {});
                }
            };
            document.addEventListener("visibilitychange", onVisOrFocus);
            window.addEventListener("pageshow", onVisOrFocus);
            window.addEventListener("focus", onVisOrFocus);

            // 1. Player Multi-Layer Vehicle Engine Master Bus (Dynamic Lowpass + Master Gain)
            this.engineMasterFilter = this.ctx.createBiquadFilter();
            this.engineMasterFilter.type = "lowpass";
            this.engineMasterFilter.frequency.value = 3400;
            this.engineMasterFilter.Q.value = 0.7;

            this.engineMasterGain = this.ctx.createGain();
            this.engineMasterGain.gain.value = 0.0;
            this.engineMasterFilter.connect(this.engineMasterGain);
            this.engineMasterGain.connect(this.sfxMasterGain);

            // 2. Emergency Siren Master Gain
            this.sirenGain = this.ctx.createGain();
            this.sirenGain.gain.value = 0.0;
            this.sirenGain.connect(this.sfxMasterGain);

            // 3. Spatial AI Traffic Pass-By Bus
            this.trafficFilter = this.ctx.createBiquadFilter();
            this.trafficFilter.type = "lowpass";
            this.trafficFilter.frequency.value = 950;
            this.trafficGain = this.ctx.createGain();
            this.trafficGain.gain.value = 0.0;
            this.trafficFilter.connect(this.trafficGain);
            this.trafficGain.connect(this.sfxMasterGain);
            this._ensureTrafficSampleLoops();

            // 4. Looping Ocean Waves / Beach Surf Noise Buffer (6-second seamless crossfaded pink/brown noise loop — zero 3s seam!)
            const loopLen = Math.floor(this.ctx.sampleRate * 6.0);
            const loopBuf = this.ctx.createBuffer(1, loopLen, this.ctx.sampleRate);
            const ch = loopBuf.getChannelData(0);
            let lastOut = 0;
            for (let i = 0; i < loopLen; i++) {
                const white = Math.random() * 2 - 1;
                lastOut = (lastOut + 0.04 * white) / 1.04;
                ch[i] = lastOut * 2.4;
            }
            const fadeSamples = Math.min(4096, Math.floor(loopLen * 0.08));
            for (let i = 0; i < fadeSamples; i++) {
                const t = i / fadeSamples;
                ch[loopLen - fadeSamples + i] = ch[loopLen - fadeSamples + i] * (1 - t) + ch[i] * t;
            }
            const oceanSrc = this.ctx.createBufferSource();
            oceanSrc.buffer = loopBuf;
            oceanSrc.loop = true;
            this.oceanFilter = this.ctx.createBiquadFilter();
            this.oceanFilter.type = "bandpass";
            this.oceanFilter.frequency.value = 340;
            this.oceanFilter.Q.value = 0.7;
            this.oceanGain = this.ctx.createGain();
            this.oceanGain.gain.value = 0.0;
            oceanSrc.connect(this.oceanFilter);
            this.oceanFilter.connect(this.oceanGain);
            this.oceanGain.connect(this.sfxMasterGain);
            oceanSrc.start();

            // 5. Subtle Urban Street Ambience Hum
            this.cityHumOsc = this.ctx.createOscillator();
            this.cityHumGain = this.ctx.createGain();
            this.cityHumOsc.type = "triangle";
            this.cityHumOsc.frequency.value = 62;
            this.cityHumGain.gain.value = 0.0;
            this.cityHumOsc.connect(this.cityHumGain);
            this.cityHumGain.connect(this.sfxMasterGain);
            this.cityHumOsc.start();

            // 6. Pre-allocated shared 1.0s White Noise Buffer for one-shot impacts/rotors
            const noiseLen = Math.floor(this.ctx.sampleRate * 1.0);
            this._sharedNoiseBuffer = this.ctx.createBuffer(1, noiseLen, this.ctx.sampleRate);
            const nCh = this._sharedNoiseBuffer.getChannelData(0);
            for (let i = 0; i < noiseLen; i++) {
                nCh[i] = Math.random() * 2 - 1;
            }
        } catch (e) {
            console.warn("WebAudio init blocked or unavailable:", e);
        }
    }

    sfxOut() {
        return this.sfxMasterGain || (this.ctx ? this.ctx.destination : null);
    }

    musicOut() {
        return this.musicMasterGain || (this.ctx ? this.ctx.destination : null);
    }

    resume() {
        if (!this.initialized) this.init();
        if (!this.ctx) return;
        this._decodeAllAvailable();
        if (this.ctx.state !== "running") {
            this.ctx.resume().catch(() => {});
        }
        // Mandatory iOS Safari WebKit hardware unlock
        if (!this._unlockedBuffer) {
            try {
                const buf = this.ctx.createBuffer(1, 1, 22050);
                const src = this.ctx.createBufferSource();
                src.buffer = buf;
                src.connect(this.ctx.destination);
                src.start(0);
                if (this.ctx.state === "running") {
                    this._unlockedBuffer = true;
                }
            } catch (_e) {}
        }
    }

    _registerVoice(src, nodesToDisconnect, stopTime) {
        if (!this._activeVoices) this._activeVoices = [];
        const now = this.ctx ? this.ctx.currentTime : 0;
        // Purge already-expired voices first
        for (let i = this._activeVoices.length - 1; i >= 0; i--) {
            if (this._activeVoices[i].stopTime <= now) {
                this._cleanupVoice(this._activeVoices[i]);
                this._activeVoices.splice(i, 1);
            }
        }
        // Voice stealing: if too many simultaneous sounds play at once, kill the oldest voice immediately
        while (this._activeVoices.length >= (this._maxActiveVoices || 14)) {
            const oldest = this._activeVoices.shift();
            this._cleanupVoice(oldest);
        }
        const entry = { src, nodes: nodesToDisconnect, stopTime, cleaned: false };
        this._activeVoices.push(entry);
        src.onended = () => {
            this._cleanupVoice(entry);
            const idx = this._activeVoices.indexOf(entry);
            if (idx !== -1) this._activeVoices.splice(idx, 1);
        };
    }

    _cleanupVoice(entry) {
        if (!entry || entry.cleaned) return;
        entry.cleaned = true;
        if (entry.src) {
            try {
                entry.src.onended = null;
                entry.src.stop();
            } catch (_e) {}
            try {
                entry.src.disconnect();
            } catch (_e) {}
        }
        if (Array.isArray(entry.nodes)) {
            for (const n of entry.nodes) {
                if (n) {
                    try {
                        n.disconnect();
                    } catch (_e) {}
                }
            }
        }
    }

    _setParamSmooth(param, target, alpha = 0.25) {
        if (!param || !Number.isFinite(target)) return;
        const cur = Number.isFinite(param.value) ? param.value : 0;
        const safeAlpha = Number.isFinite(alpha) ? Math.min(1.0, Math.max(0.05, alpha)) : 0.25;
        const next = cur + (target - cur) * safeAlpha;
        if (!Number.isFinite(next)) return;
        if (Math.abs(next - cur) > 0.0002 || (target === 0 && cur !== 0)) {
            param.value = Math.abs(target) < 0.0003 && Math.abs(next) < 0.0005 ? 0 : next;
        }
    }

    setMuted(muted) {
        this.muted = Boolean(muted);
        if (this.muted) {
            this._wasMuted = true;
            this.resetLoops();
            if (this.sfxMasterGain && this.sfxMasterGain.gain) {
                this.sfxMasterGain.gain.value = 0.0;
            }
            if (this.musicMasterGain && this.musicMasterGain.gain) {
                this.musicMasterGain.gain.value = 0.0;
            }
        } else {
            this._wasMuted = false;
            if (this.sfxMasterGain && this.sfxMasterGain.gain) {
                this.sfxMasterGain.gain.value = 4.2;
            }
            if (this.musicMasterGain && this.musicMasterGain.gain) {
                this.musicMasterGain.gain.value = 1.45;
            }
            if (this.ctx && this.ctx.state !== "running" && (typeof document === "undefined" || !document.hidden)) {
                this.ctx.resume().catch(() => {});
            }
        }
    }

    playSample(key, vol = 0.12, rate = 1.0, maxDuration = 0) {
        if (!this.initialized || this.muted || !this.ctx) return false;
        const safeInVol = Number.isFinite(vol) ? vol : 0.12;
        const safeInRate = Number.isFinite(rate) ? rate : 1.0;
        if (safeInVol <= 0) return false;
        const buf = this.buffers[key];
        if (!buf) {
            if (!this._pendingPlayOnDecode) this._pendingPlayOnDecode = {};
            this._pendingPlayOnDecode[key] = { vol: safeInVol, rate: safeInRate, maxDuration, ts: performance.now() };
            this._decodeKey(key, true);
            return false;
        }
        try {
            const now = this.ctx.currentTime;
            if (!this._lastSampleByKey) this._lastSampleByKey = {};
            const isUiOrPickup = key.startsWith("gta_pickup") || key.startsWith("pickup_") || key.startsWith("gta_vocal_") || key.startsWith("gta_phone") || key.startsWith("gta_pager");
            const isCrashOrBlast = key.startsWith("crash_") || key.startsWith("explosion_") || key.startsWith("gta_explosion") || key.startsWith("gta_huge_explosion") || key === "gta_crate_break";
            const minKeyGap = isCrashOrBlast ? 0.14 : (isUiOrPickup ? 0.095 : 0.048);
            if (this._lastSampleByKey[key] && (now - this._lastSampleByKey[key]) < minKeyGap) {
                return true;
            }
            this._lastSampleByKey[key] = now;

            const safeRate = Math.max(0.45, Math.min(2.2, safeInRate));
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            src.loop = false;
            src.playbackRate.value = safeRate;
            const g = this.ctx.createGain();
            const scaledVol = Math.max(0.001, Math.min(0.35, safeInVol * 0.85));
            g.gain.setValueAtTime(scaledVol, now);
            const naturalDur = Math.min(3.2, buf.duration / safeRate);
            const effDur = (maxDuration > 0 && maxDuration < naturalDur) ? maxDuration : naturalDur;
            if (effDur > 0.06) {
                g.gain.setValueAtTime(scaledVol, now + Math.max(0.02, effDur - 0.04));
                g.gain.linearRampToValueAtTime(0.0001, now + effDur);
            }
            src.connect(g);
            g.connect(this.sfxOut());
            const stopAt = now + effDur + 0.015;
            src.start(now);
            src.stop(stopAt);
            this._registerVoice(src, [g], stopAt);
            return true;
        } catch (_e) {
            return false;
        }
    }

    resetLoops() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        this.inVehicle = false;
        this._stopEngineLayers();
        if (this._skidLoopNode) {
            try {
                this._skidLoopNode.stop();
                this._skidLoopNode.disconnect();
            } catch (_e) {}
            this._skidLoopNode = null;
        }
        if (this._skidLoopGain) {
            try {
                this._skidLoopGain.gain.cancelScheduledValues(now);
                this._skidLoopGain.gain.setValueAtTime(0.0, now);
                this._skidLoopGain.disconnect();
            } catch (_e) {}
            this._skidLoopGain = null;
        }
        if (this._sirenNode) {
            try {
                this._sirenNode.stop();
                this._sirenNode.disconnect();
            } catch (_e) {}
            this._sirenNode = null;
            this._activeSirenKey = null;
        }
        this._stopSynthSirenFallback();
        if (this._heliLoopNode) {
            try {
                this._heliLoopNode.stop();
                this._heliLoopNode.disconnect();
            } catch (_e) {}
            this._heliLoopNode = null;
        }
        if (this._heliLoopGain) {
            try {
                this._heliLoopGain.gain.cancelScheduledValues(now);
                this._heliLoopGain.gain.setValueAtTime(0.0, now);
                this._heliLoopGain.disconnect();
            } catch (_e) {}
            this._heliLoopGain = null;
        }
        for (const gainNode of [this.engineMasterGain, this.sirenGain, this.trafficGain, this.oceanGain, this.cityHumGain]) {
            if (gainNode && gainNode.gain) {
                try {
                    gainNode.gain.cancelScheduledValues(now);
                    gainNode.gain.value = 0.0;
                } catch (_e) {}
            }
        }
        if (Array.isArray(this._activeVoices)) {
            for (const v of this._activeVoices) {
                this._cleanupVoice(v);
            }
            this._activeVoices = [];
        }
        this._currentGear = 1;
        this._smoothedRpm = 0;
        this._prevThrottle = 0;
        this._prevAbsSpeed = 0;
        this._shiftCooldown = 0;
        this._shiftDipTimer = 0;
    }

    _stopEngineLayers() {
        for (const layer of this._engineLayers) {
            try {
                layer.src.stop();
                layer.src.disconnect();
                layer.gainNode.disconnect();
            } catch (_e) {}
        }
        this._engineLayers = [];
        this._activeEngineClass = null;
    }

    _ensureEngineLayers(vehClass) {
        if (!this.ctx || !this.engineMasterFilter) return false;
        let specs = ENGINE_BANK_SPECS[vehClass] || ENGINE_BANK_SPECS.SEDAN;
        let effClass = vehClass;
        // Fallback to universal .wav PCM engine bank if .ogg Vorbis decode is unsupported on older iOS WebKit
        if (specs.some((s) => this._failedKeys.has(s.key)) && vehClass !== "TRUCK") {
            effClass = "TRUCK";
            specs = ENGINE_BANK_SPECS.TRUCK;
        }
        // Trigger high-priority fetch/decode for all required layers of this class at once
        let readyCount = 0;
        for (const s of specs) {
            if (!this.buffers[s.key]) {
                this._decodeKey(s.key, true);
            } else {
                readyCount++;
            }
        }
        const allReady = (readyCount === specs.length);
        // If this class's buffers are still decoding on initial vehicle entry, temporarily use SEDAN bank if ready!
        if (readyCount === 0) {
            if (effClass !== "SEDAN" && ENGINE_BANK_SPECS.SEDAN.every((s) => Boolean(this.buffers[s.key]))) {
                effClass = "SEDAN_FALLBACK";
                specs = ENGINE_BANK_SPECS.SEDAN;
            } else {
                return false;
            }
        } else if (!allReady) {
            effClass = `${effClass}_PARTIAL_${readyCount}`;
            specs = specs.filter((s) => Boolean(this.buffers[s.key]));
        }
        if (this._activeEngineClass === effClass && this._engineLayers.length === specs.length) {
            return true;
        }
        this._stopEngineLayers();
        const now = this.ctx.currentTime;
        for (const s of specs) {
            const src = this.ctx.createBufferSource();
            src.buffer = this.buffers[s.key];
            src.loop = true;
            src.playbackRate.setValueAtTime(s.baseRate, now);
            const gainNode = this.ctx.createGain();
            gainNode.gain.setValueAtTime(0.0, now);
            src.connect(gainNode);
            gainNode.connect(this.engineMasterFilter);
            src.start(now);
            this._engineLayers.push({
                spec: s,
                src,
                gainNode
            });
        }
        this._activeEngineClass = effClass;
        return true;
    }

    _ensureTrafficSampleLoops() {
        if (!this.ctx || !this.trafficFilter) return;
        const now = this.ctx.currentTime;
        if (!this._trafficCarNode && this.buffers.sedan_low) {
            try {
                const src = this.ctx.createBufferSource();
                src.buffer = this.buffers.sedan_low;
                src.loop = true;
                const g = this.ctx.createGain();
                g.gain.setValueAtTime(1.0, now);
                src.connect(g);
                g.connect(this.trafficFilter);
                src.start(now);
                this._trafficCarNode = { src, gain: g };
            } catch (_e) {}
        }
        if (!this._trafficMotoNode && this.buffers.moto_low) {
            try {
                const src = this.ctx.createBufferSource();
                src.buffer = this.buffers.moto_low;
                src.loop = true;
                const g = this.ctx.createGain();
                g.gain.setValueAtTime(0.0, now);
                src.connect(g);
                g.connect(this.trafficFilter);
                src.start(now);
                this._trafficMotoNode = { src, gain: g };
            } catch (_e) {}
        }
    }

    _stopSynthSirenFallback() {
        if (this._sirenSynthOsc) {
            try {
                this._sirenSynthOsc.stop();
                this._sirenSynthOsc.disconnect();
            } catch (_e) {}
            this._sirenSynthOsc = null;
        }
        if (this._sirenSynthGain) {
            try {
                this._sirenSynthGain.disconnect();
            } catch (_e) {}
            this._sirenSynthGain = null;
        }
    }

    _updateSynthSirenFallback(dt, sirenType, prox, doppler = 1.0) {
        if (!this.ctx || !this.sirenGain) return;
        if (!this._sirenSynthOsc) {
            try {
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = "triangle";
                osc.frequency.value = 640;
                g.gain.value = 0.001;
                osc.connect(g);
                g.connect(this.sirenGain);
                osc.start(this.ctx.currentTime);
                this._sirenSynthOsc = osc;
                this._sirenSynthGain = g;
            } catch (_e) {
                return;
            }
        }
        this.sirenPhase = (this.sirenPhase || 0) + dt * (sirenType === "MEDIC" ? 3.2 : (sirenType === "FIRE" ? 1.15 : 1.75));
        const lfo = 0.5 + 0.5 * Math.sin(this.sirenPhase * Math.PI * 2);
        const baseLo = sirenType === "FIRE" ? 410 : (sirenType === "MEDIC" ? 660 : 580);
        const baseHi = sirenType === "FIRE" ? 780 : (sirenType === "MEDIC" ? 940 : 1020);
        const targetHz = (baseLo + (baseHi - baseLo) * lfo) * Math.max(0.9, Math.min(1.1, doppler || 1.0));
        this._setParamSmooth(this._sirenSynthOsc.frequency, targetHz, 0.35);
        this._setParamSmooth(this._sirenSynthGain.gain, 0.38, 0.25);
        this._setParamSmooth(this.sirenGain.gain, prox * 0.055, 0.25);
    }

    _ensureSirenLoop(sirenKey) {
        if (!this.ctx || !this.sirenGain) return false;
        if (!this.buffers[sirenKey]) {
            this._decodeKey(sirenKey, true);
            return false;
        }
        this._stopSynthSirenFallback();
        if (this._activeSirenKey === sirenKey && this._sirenNode) {
            return true;
        }
        if (this._sirenNode) {
            try {
                this._sirenNode.stop();
                this._sirenNode.disconnect();
            } catch (_e) {}
            this._sirenNode = null;
        }
        try {
            const src = this.ctx.createBufferSource();
            src.buffer = this.buffers[sirenKey];
            src.loop = true;
            // Gentle anti-harshness EQ notch (-4.5 dB at 3100 Hz) + warm 1450..3600 Hz low-pass so sirens are clearly audible without piercing the ears!
            if (!this._sirenNotch) {
                this._sirenNotch = this.ctx.createBiquadFilter();
                this._sirenNotch.type = "peaking";
                this._sirenNotch.frequency.value = 3100;
                this._sirenNotch.Q.value = 1.25;
                this._sirenNotch.gain.value = -4.5;
            }
            if (!this._sirenLP) {
                this._sirenLP = this.ctx.createBiquadFilter();
                this._sirenLP.type = "lowpass";
                this._sirenLP.Q.value = 0.65;
                this._sirenLP.frequency.value = 2600;
                this._sirenNotch.connect(this._sirenLP);
                this._sirenLP.connect(this.sirenGain);
            }
            src.connect(this._sirenNotch);
            src.start(this.ctx.currentTime);
            this._sirenNode = src;
            this._activeSirenKey = sirenKey;
            return true;
        } catch (_e) {
            return false;
        }
    }

    _updateSkidLoop(now, isDrifting, speedRatio) {
        if (!this.ctx) return;
        if (isDrifting && this.inVehicle && speedRatio > 0.18) {
            if (!this._skidLoopNode && !this.buffers.tire_skid_loop) {
                this._decodeKey("tire_skid_loop");
            }
            if (!this._skidLoopNode && this.buffers.tire_skid_loop) {
                try {
                    const src = this.ctx.createBufferSource();
                    src.buffer = this.buffers.tire_skid_loop;
                    src.loop = true;
                    const g = this.ctx.createGain();
                    g.gain.setValueAtTime(0.01, now);
                    src.connect(g);
                    g.connect(this.sfxOut());
                    src.start(now);
                    this._skidLoopNode = src;
                    this._skidLoopGain = g;
                } catch (_e) {}
            }
            if (this._skidLoopNode && this._skidLoopGain) {
                const targetGain = Math.min(0.075, 0.030 + speedRatio * 0.045);
                this._setParamSmooth(this._skidLoopGain.gain, targetGain, 0.30);
                this._setParamSmooth(this._skidLoopNode.playbackRate, 0.92 + speedRatio * 0.22, 0.25);
            }
        } else if (this._skidLoopNode) {
            try {
                this._skidLoopNode.stop();
                this._skidLoopNode.disconnect();
                if (this._skidLoopGain) this._skidLoopGain.disconnect();
            } catch (_e) {}
            this._skidLoopNode = null;
            this._skidLoopGain = null;
        }
    }

    _updateHeliLoop(now, heliDist, heliDoppler = 1.0) {
        if (!this.ctx) return;
        if (heliDist !== undefined && heliDist < 940) {
            if (!this._heliLoopNode && !this.buffers.heli_rotor_loop) {
                this._decodeKey("heli_rotor_loop");
            }
            if (!this._heliLoopNode && this.buffers.heli_rotor_loop) {
                try {
                    const src = this.ctx.createBufferSource();
                    src.buffer = this.buffers.heli_rotor_loop;
                    src.loop = true;
                    const g = this.ctx.createGain();
                    g.gain.setValueAtTime(0.005, now);
                    src.connect(g);
                    g.connect(this.sfxOut());
                    src.start(now);
                    this._heliLoopNode = src;
                    this._heliLoopGain = g;
                } catch (_e) {}
            }
            if (this._heliLoopNode && this._heliLoopGain) {
                const prox = Math.pow(Math.max(0, 1 - heliDist / 940), 1.32);
                const targetGain = prox * (this.inVehicle ? 0.105 : 0.140);
                const rate = Math.max(0.86, Math.min(1.16, heliDoppler || 1.0));
                this._setParamSmooth(this._heliLoopGain.gain, targetGain, 0.25);
                this._setParamSmooth(this._heliLoopNode.playbackRate, rate, 0.25);
            }
        } else if (this._heliLoopNode) {
            try {
                this._heliLoopNode.stop();
                this._heliLoopNode.disconnect();
                if (this._heliLoopGain) this._heliLoopGain.disconnect();
            } catch (_e) {}
            this._heliLoopNode = null;
            this._heliLoopGain = null;
        }
    }

    _tickMusicScheduler() {
        // Synthesized WebAudio music disabled: game uses the YouTube soundtrack only
    }

    cycleStation() {
        this.currentStationIdx = (this.currentStationIdx + 1) % this.stations.length;
        this.playBeep(880, 0.06, "square", 0.08);
        return this.stations[this.currentStationIdx];
    }

    getCurrentStation() {
        return this.stations[this.currentStationIdx];
    }

    getStation() {
        return this.stations[this.currentStationIdx];
    }

    update(dt, state) {
        if (!this.initialized || !this.ctx || !state) return;
        if (this.muted) {
            if (!this._wasMuted) {
                this._wasMuted = true;
                this.resetLoops();
                if (this.sfxMasterGain && this.sfxMasterGain.gain) {
                    this.sfxMasterGain.gain.value = 0.0;
                }
            }
            return;
        }
        if (this._wasMuted) {
            this._wasMuted = false;
            if (this.sfxMasterGain && this.sfxMasterGain.gain) {
                this.sfxMasterGain.gain.value = 4.2;
            }
        }

        const now = this.ctx.currentTime;
        this.inVehicle = Boolean(state.inVehicle);
        this._activeVehicleSpecKey = this.inVehicle ? (state.vehicleSpecKey || null) : null;
        if (this._shiftCooldown > 0) this._shiftCooldown = Math.max(0, this._shiftCooldown - dt);
        if (this._shiftDipTimer > 0) this._shiftDipTimer = Math.max(0, this._shiftDipTimer - dt);
        if (this._bovCooldown > 0) this._bovCooldown = Math.max(0, this._bovCooldown - dt);
        if (this._airBrakeCooldown > 0) this._airBrakeCooldown = Math.max(0, this._airBrakeCooldown - dt);

        // 1. Multi-Layer Sampled Vehicle Engine + 5-Speed Automatic Gearbox + Turbo BOV & Backfires
        if (this.inVehicle && state.vehicleSpeed !== undefined) {
            const specKey = state.vehicleSpecKey || "REGAL_SEDAN";
            const vehClass = this.getVehicleAudioClass(specKey);
            const rawSpeed = state.vehicleSpeed || 0;
            const absSpeed = Math.abs(rawSpeed);
            const maxSpd = Math.max(180, state.vehicleMaxSpeed || 410);
            const speedNorm = Math.min(1.0, absSpeed / maxSpd);
            const throttle = state.vehicleThrottle !== undefined ? state.vehicleThrottle : (absSpeed > this._prevAbsSpeed + 0.5 ? 1 : 0);

            // BICYCLE: Zero engine loop! Subtle, realistic pedal chain stroke cadence & crisp freewheel hub ratchet clicks!
            if (vehClass === "BICYCLE") {
                this._updateSkidLoop(now, false, 0);
                if (this._engineLayers.length > 0) {
                    this._stopEngineLayers();
                }
                if (this.engineMasterGain) {
                    this._setParamSmooth(this.engineMasterGain.gain, 0.0, 0.35);
                }
                if (absSpeed > 12) {
                    this._bikeTickTimer = (this._bikeTickTimer || 0) - dt;
                    if (throttle !== 0) {
                        // Pedaling cadence: soft chain-link & crank stroke ~2.2 to 3.8 half-strokes/sec
                        const strokeInterval = Math.max(0.25, 0.46 - speedNorm * 0.20);
                        if (this._bikeTickTimer <= 0) {
                            this._bikeTickTimer = strokeInterval;
                            this.playBicyclePedalStroke(speedNorm);
                        }
                    } else if (absSpeed > 22) {
                        // Coasting freewheel pawl ratchet: delicate, high-pitched metallic "clic-clic-clic"
                        const pawlInterval = Math.max(0.044, 0.135 - speedNorm * 0.088);
                        if (this._bikeTickTimer <= 0 || this._bikeTickTimer > pawlInterval) {
                            this._bikeTickTimer = pawlInterval;
                            this.playBicycleFreewheelClick(speedNorm);
                        }
                    }
                } else {
                    this._bikeTickTimer = 0.04;
                }
                this._prevThrottle = throttle;
                this._prevAbsSpeed = absSpeed;
            } else if (vehClass === "ESCOOTER") {
                this._updateSkidLoop(now, false, 0);
                if (this._ensureEngineLayers(vehClass)) {
                    if (this.engineMasterFilter && this.engineMasterGain) {
                        const filterHz = 1450 + speedNorm * 1650;
                        this._setParamSmooth(this.engineMasterFilter.frequency, filterHz, 0.30);
                        const masterVol = absSpeed > 8 ? (0.34 + speedNorm * 0.14) : 0.0;
                        this._setParamSmooth(this.engineMasterGain.gain, masterVol, 0.28);
                    }
                    for (const layer of this._engineLayers) {
                        const s = layer.spec;
                        const w = absSpeed > 8
                            ? Math.min(1.0, absSpeed / 105) * (throttle > 0 ? 1.0 : 0.65)
                            : 0.0;
                        const rate = s.baseRate + speedNorm * s.rateSpan + (throttle > 0 ? 0.08 : 0);
                        this._setParamSmooth(layer.gainNode.gain, w * s.gain, 0.28);
                        this._setParamSmooth(layer.src.playbackRate, Math.max(0.58, Math.min(1.75, rate)), 0.28);
                    }
                } else {
                    if (this.engineMasterGain) {
                        this.engineMasterGain.gain.setValueAtTime(0.0, now);
                    }
                    if (absSpeed > 14) {
                        this._scooterHumTimer = (this._scooterHumTimer || 0) - dt;
                        if (this._scooterHumTimer <= 0) {
                            this._scooterHumTimer = 0.075;
                            const humFreq = 310 + speedNorm * 440 + (throttle > 0 ? 45 : 0);
                            this.playBeep(humFreq, 0.085, "sine", 0.0085 * Math.min(1.0, speedNorm * 1.3));
                        }
                    }
                }

                this._prevThrottle = throttle;
                this._prevAbsSpeed = absSpeed;
            } else {

            // 5-Speed Automatic Transmission Gear Selection with Hysteresis (continuous marine drive for boats!)
            const isWaterCraft = (specKey === "SPEEDBOAT" || specKey === "JETSKI" || specKey === "AIRBOAT" || specKey === "SWAMP_BOAT" || specKey === "YACHT");
            let targetGear = 1;
            if (speedNorm > 0.78) targetGear = 5;
            else if (speedNorm > 0.56) targetGear = 4;
            else if (speedNorm > 0.36) targetGear = 3;
            else if (speedNorm > 0.17) targetGear = 2;

            if (targetGear !== this._currentGear && this._shiftCooldown <= 0 && vehClass !== "TANK" && !isWaterCraft) {
                const isUpshift = targetGear > this._currentGear;
                this._currentGear = targetGear;
                this._shiftCooldown = 0.32;
                if (isUpshift && absSpeed > 55) {
                    this._shiftDipTimer = 0.13;
                    this.playSample("gear_shift_up", 0.085, 0.96 + Math.random() * 0.08);
                    if (vehClass === "SUPER" && absSpeed > 135 && this._bovCooldown <= 0) {
                        this._bovCooldown = 0.55;
                        this.playSample("turbo_bov", 0.095, 0.95 + Math.random() * 0.12);
                    }
                    if ((vehClass === "SUPER" || vehClass === "V8" || vehClass === "MOTO") && absSpeed > 170 && Math.random() < 0.6) {
                        const bfIdx = 1 + Math.floor(Math.random() * 3);
                        this.playSample(`backfire_${bfIdx}`, 0.095, 0.92 + Math.random() * 0.16);
                    }
                } else if (!isUpshift && absSpeed > 65) {
                    this.playSample("gear_shift_down", 0.07, 0.96 + Math.random() * 0.08);
                }
            }

            // Throttle lift-off at high RPM -> Turbo Blow-Off Valve or Exhaust Crackle/Backfire (land cars/bikes only!)
            if (!isWaterCraft && this._prevThrottle > 0.5 && throttle <= 0 && this._smoothedRpm > 0.68 && absSpeed > 140 && this._bovCooldown <= 0) {
                this._bovCooldown = 0.75;
                if (vehClass === "SUPER") {
                    this.playSample("turbo_bov", 0.09, 0.94 + Math.random() * 0.12);
                } else if (vehClass === "V8" || vehClass === "MOTO" || vehClass === "HARLEY") {
                    const bfIdx = 1 + Math.floor(Math.random() * 3);
                    this.playSample(`backfire_${bfIdx}`, 0.085, 0.90 + Math.random() * 0.18);
                }
            }

            // Heavy Truck / Bus / Panzer Tank Air-Hydraulic Brake Release & Reverse Warning Beep
            if (vehClass === "TRUCK" || vehClass === "TANK") {
                if (this._prevAbsSpeed > 55 && absSpeed < 18 && this._airBrakeCooldown <= 0) {
                    this._airBrakeCooldown = 2.4;
                    this.playSample("air_brake", 0.095, vehClass === "TANK" ? 0.84 : (0.96 + Math.random() * 0.08));
                }
                if (vehClass === "TRUCK" && rawSpeed < -14) {
                    this._reverseBeepTimer -= dt;
                    if (this._reverseBeepTimer <= 0) {
                        this._reverseBeepTimer = 0.92;
                        this.playSample("reverse_beep", 0.068, 1.0, 0.38);
                    }
                } else {
                    this._reverseBeepTimer = 0.1;
                }
            }

            // Compute within-gear RPM + overall engine load [0.0 .. 1.0] (continuous marine direct-drive for boats!)
            const gearBounds = [0.0, 0.20, 0.39, 0.59, 0.79, 1.04];
            const gLow = gearBounds[this._currentGear - 1] || 0;
            const gHigh = gearBounds[this._currentGear] || 1;
            const inGearNorm = Math.max(0, Math.min(1, (speedNorm - gLow) / Math.max(0.12, gHigh - gLow)));
            const throttleBoost = throttle > 0 ? 0.12 : (throttle < 0 ? -0.04 : -0.02);
            const targetRpm = isWaterCraft
                ? Math.max(0.0, Math.min(1.0, speedNorm * 0.76 + (throttle > 0 ? 0.18 : (throttle < 0 ? 0.08 : 0.0))))
                : Math.max(0.0, Math.min(1.0, speedNorm * 0.62 + inGearNorm * 0.34 + throttleBoost));
            this._smoothedRpm += (targetRpm - this._smoothedRpm) * Math.min(1.0, dt * (isWaterCraft ? 6.5 : 9.5));

            const shiftDip = this._shiftDipTimer > 0 ? 0.48 : 1.0;
            const loadFilterHz = isWaterCraft
                ? (1200 + this._smoothedRpm * 1950 + (throttle > 0 ? 450 : 0))
                : (1650 + this._smoothedRpm * 2800 + (throttle > 0 ? 750 : 0));
            if (this.engineMasterFilter && this.engineMasterGain) {
                this._setParamSmooth(this.engineMasterFilter.frequency, loadFilterHz, 0.28);
                this._setParamSmooth(this.engineMasterGain.gain, (0.40 + this._smoothedRpm * 0.18) * shiftDip, 0.28);
            }

            if (this._ensureEngineLayers(vehClass)) {
                const rpm = this._smoothedRpm;
                const turretSpin = Math.min(1.0, (state.turretSpinSpeed || 0) / 1.8);
                for (const layer of this._engineLayers) {
                    const s = layer.spec;
                    let w = 0;
                    let rate = s.baseRate + rpm * s.rateSpan * (this._shiftDipTimer > 0 ? 0.90 : 1.0);
                    if (s.key === "tank_tracks") {
                        w = Math.min(1.0, absSpeed / 85);
                        rate = s.baseRate + speedNorm * s.rateSpan;
                    } else if (s.key === "tank_turret_loop") {
                        w = turretSpin > 0.05 ? (0.35 + 0.65 * turretSpin) : 0.0;
                        rate = s.baseRate + turretSpin * s.rateSpan;
                    } else if (s.key === "boat_water_loop") {
                        w = Math.min(1.0, absSpeed / 120);
                    } else {
                        const dist = Math.abs(rpm - s.center);
                        w = Math.max(0, 1.0 - dist / s.width);
                        // Smooth cosine bell curve so adjacent RPM layers crossfade seamlessly
                        w = Math.sin(w * Math.PI * 0.5);
                    }
                    const layerGain = w * s.gain;
                    this._setParamSmooth(layer.gainNode.gain, layerGain, 0.30);
                    this._setParamSmooth(layer.src.playbackRate, Math.max(0.55, Math.min(1.65, rate)), 0.30);
                }
            }

            this._updateSkidLoop(now, Boolean(state.vehicleDrifting && !isWaterCraft), speedNorm);
            this._prevThrottle = throttle;
            this._prevAbsSpeed = absSpeed;
            }
        } else {
            if (this._engineLayers.length > 0) {
                this._stopEngineLayers();
            }
            if (this.engineMasterGain) {
                this.engineMasterGain.gain.value = 0.0;
            }
            this._updateSkidLoop(now, false, 0);
            this._currentGear = 1;
            this._smoothedRpm = 0;
            this._prevThrottle = 0;
            this._prevAbsSpeed = 0;
        }

        // 2. Real Emergency Sirens (Balanced sweet spot: clearly audible from afar, warm & comfortable up close!)
        const sirenDist = Number.isFinite(state.nearestSirenDist) ? state.nearestSirenDist : 9999;
        const playerSiren = Boolean(this.inVehicle && state.playerSirenActive);
        if (playerSiren || sirenDist < 920) {
            const fallbackPlayerType = this._activeVehicleSpecKey === "MEDIC_AMBULANCE"
                ? "MEDIC"
                : (this._activeVehicleSpecKey === "FIRE_TRUCK" ? "FIRE" : "POLICE");
            const sirenType = state.nearestSirenType || (playerSiren ? fallbackPlayerType : "POLICE");
            const sirenKey = sirenType === "MEDIC"
                ? "siren_medic"
                : (sirenType === "FIRE" ? "siren_firetruck" : "siren_police");
            const rawLin = playerSiren ? 0.88 : Math.max(0, 1 - sirenDist / 920);
            const prox = playerSiren ? 0.88 : Math.pow(rawLin, 1.15);
            const maxSirenGain = playerSiren ? 0.105 : (this.inVehicle ? 0.088 : 0.098);
            const dopplerSrc = state.sirenDoppler !== undefined ? state.sirenDoppler : (state.trafficDoppler || 1.0);
            const doppler = playerSiren ? 1.0 : Math.max(0.90, Math.min(1.10, Number.isFinite(dopplerSrc) ? dopplerSrc : 1.0));
            if (this._ensureSirenLoop(sirenKey) && this._sirenNode) {
                this._setParamSmooth(this.sirenGain.gain, prox * maxSirenGain, 0.25);
                if (this._sirenLP) this._setParamSmooth(this._sirenLP.frequency, 1450 + prox * 2150, 0.28);
                this._setParamSmooth(this._sirenNode.playbackRate, doppler, 0.25);
            } else {
                this._updateSynthSirenFallback(dt, sirenType, prox, doppler);
            }
        } else if (this.sirenGain) {
            if (this._sirenNode) {
                try {
                    this._sirenNode.stop();
                    this._sirenNode.disconnect();
                } catch (_e) {}
                this._sirenNode = null;
                this._activeSirenKey = null;
            }
            this._stopSynthSirenFallback();
            this.sirenGain.gain.value = 0.0;
        }

        // 2B. 6-Star VCPD Police Pursuit Helicopter Rotor & Turbine Loop
        this._updateHeliLoop(now, state.nearestHeliDist, state.heliDoppler || 1.0);

        // 3. Spatial AI Traffic Pass-By Sample Loop (with Doppler shift & motorcycle vs car engine!)
        if (this.trafficGain && this.trafficFilter) {
            this._ensureTrafficSampleLoops();
            const tDist = state.nearestTrafficDist !== undefined ? state.nearestTrafficDist : 9999;
            const tSpd = Math.abs(state.nearestTrafficSpeed || 0);
            if (tDist < 540 && tSpd > 8) {
                const prox = Math.pow(Math.max(0, 1 - tDist / 540), 1.45);
                const doppler = Math.max(0.78, Math.min(1.26, state.trafficDoppler || 1.0));
                const spdNorm = Math.min(1.0, tSpd / 320);
                const rate = (0.82 + spdNorm * 0.42) * doppler;
                if (this._trafficCarNode) {
                    this._setParamSmooth(this._trafficCarNode.gain.gain, state.trafficIsMoto ? 0.0 : 1.0, 0.28);
                    this._setParamSmooth(this._trafficCarNode.src.playbackRate, rate, 0.28);
                }
                if (this._trafficMotoNode) {
                    this._setParamSmooth(this._trafficMotoNode.gain.gain, state.trafficIsMoto ? 1.0 : 0.0, 0.28);
                    this._setParamSmooth(this._trafficMotoNode.src.playbackRate, rate, 0.28);
                }
                this._setParamSmooth(this.trafficFilter.frequency, state.trafficIsMoto ? 1800 : 1150, 0.25);
                const volScale = this.inVehicle ? 0.022 : 0.044;
                this._setParamSmooth(this.trafficGain.gain, prox * volScale, 0.25);
            } else {
                this._setParamSmooth(this.trafficGain.gain, 0.0, 0.20);
            }
        }

        // 4. Environmental Ambience: Ocean Waves Surf, Urban Hum, Daytime Seagulls & Night Crickets
        this.ambientTimer += dt;
        const waterProx = Math.max(0, Math.min(1, state.waterProximity || 0));
        if (this.oceanGain && this.oceanFilter) {
            const waveLfo = 0.55 + 0.45 * Math.sin(this.ambientTimer * 1.14);
            const surfVol = waterProx * (this.inVehicle ? 0.022 : 0.046) * waveLfo;
            this._setParamSmooth(this.oceanFilter.frequency, 220 + waveLfo * 340, 0.18);
            this._setParamSmooth(this.oceanGain.gain, surfVol, 0.18);
        }
        if (this.cityHumGain) {
            const urbanVol = (!this.inVehicle && waterProx < 0.7) ? 0.0075 : 0.0028;
            this._setParamSmooth(this.cityHumGain.gain, urbanVol, 0.15);
        }

        const nf = state.nightFactor || 0;
        if (!this.inVehicle && waterProx > 0.45 && nf < 0.45) {
            this.seagullCooldown -= dt;
            if (this.seagullCooldown <= 0) {
                this.seagullCooldown = 16.0 + Math.random() * 18.0;
                this.playSeagullCall(waterProx);
            }
        }
        // Harsh 3-second `night_crickets` evening/night loop intentionally disabled so nocturnal Vice City stays clean & atmospheric!
    }

    playBeep(freq = 520, duration = 0.08, type = "square", vol = 0.06) {
        if (!this.initialized || this.muted || !this.ctx) return;
        if (!Number.isFinite(freq) || freq <= 0 || !Number.isFinite(vol) || vol <= 0) return;
        const now = this.ctx.currentTime;
        const safeDur = Math.max(0.015, Math.min(0.6, Number.isFinite(duration) ? duration : 0.08));
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, Math.min(16000, freq)), now);
        g.gain.setValueAtTime(Math.min(0.35, vol), now);
        g.gain.linearRampToValueAtTime(0.0001, now + safeDur);
        osc.connect(g);
        g.connect(this.sfxOut());
        const stopAt = now + safeDur + 0.01;
        osc.start(now);
        osc.stop(stopAt);
        this._registerVoice(osc, [g], stopAt);
    }

    playShot(weaponType = "PISTOL", volScale = 1.0) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const vs = Number.isFinite(volScale) ? Math.max(0.18, Math.min(1.15, volScale)) : 1.0;

        // Per-weapon anti-stacking rate limiter so simultaneous AI cop/gang shots don't spike volume
        const now = this.ctx.currentTime;
        if (!this._lastShotByType) this._lastShotByType = {};
        const minGap = (weaponType === "UZI" || weaponType === "FLAMETHROWER" || weaponType === "ELECTRO") ? 0.065 : 0.085;
        if (this._lastShotByType[weaponType] && now - this._lastShotByType[weaponType] < minGap) {
            return;
        }
        this._lastShotByType[weaponType] = now;
        const busy = Array.isArray(this._activeVoices) && this._activeVoices.length >= 6;

        if (weaponType === "FIST") {
            if (!this.playSample("melee_swing", 0.095 * vs, 0.92 + Math.random() * 0.18, 0.28)) {
                this.playBandNoise(0.065, 420, 1.4, 0.025 * vs);
                this.playBeep(115, 0.045, "sine", 0.022 * vs);
            }
            return;
        }
        if (weaponType === "FLAMETHROWER") {
            const ok = this.playSample("gta_shot_flamethrower", 0.085 * vs, 0.92 + Math.random() * 0.16, 0.26);
            if (!ok) {
                this.playNoise(0.11, 600, 0.032 * vs);
            }
            return;
        }
        if (weaponType === "ELECTRO") {
            const ok = this.playSample("electro_zap", 0.085 * vs, 1.15 + Math.random() * 0.25, 0.22);
            if (!ok) {
                this.playBandNoise(0.09, 3200, 2.2, 0.035 * vs);
                this.playBeep(1180, 0.07, "sawtooth", 0.025 * vs);
            }
            return;
        }
        if (weaponType === "TANK_CANNON") {
            const ok = this.playSample("cannon_blast", 0.165 * vs, 0.95 + Math.random() * 0.08, 1.65);
            this.playSample("explosion_modern", 0.105 * vs, 0.78 + Math.random() * 0.08, 0.85);
            if (!ok) {
                this.playSample("gta_shot_rocket", 0.135 * vs, 0.82, 0.85);
                this.playNoise(0.38, 280, 0.095 * vs);
            }
            return;
        }
        if (weaponType === "ROCKET") {
            const ok = this.playSample("gta_shot_rocket", 0.115 * vs, 0.94 + Math.random() * 0.08, 0.72);
            if (!ok) {
                this.playNoise(0.28, 350, 0.065 * vs);
                this.playBeep(140, 0.25, "sawtooth", 0.055 * vs);
            }
            return;
        }
        if (weaponType === "SHOTGUN") {
            const ok = this.playSample("shot_shotgun_1", 0.105 * vs, 0.94 + Math.random() * 0.08, 0.58);
            if (!busy && vs > 0.45) {
                setTimeout(() => {
                    if (this.ctx && !this.muted) {
                        this.playSample("shotgun_reload", 0.045 * vs, 1.06 + Math.random() * 0.06, 0.36);
                    }
                }, 175);
            }
            if (!ok) {
                this.playNoise(0.16, 1200, 0.055 * vs);
            }
            return;
        }
        if (weaponType === "UZI") {
            this._uziCycle = ((this._uziCycle || 0) + 1) % 3;
            const uziKey = this._uziCycle === 0 ? "shot_uzi_1" : (this._uziCycle === 1 ? "shot_uzi_2" : "shot_uzi_3");
            const ok = this.playSample(uziKey, 0.082 * vs, 0.95 + Math.random() * 0.12, 0.24);
            if (!ok) {
                this.playNoise(0.055, 1200, 0.045 * vs);
            }
            return;
        }

        // Default: PISTOL (9mm Semi-Auto)
        const primaryKey = Math.random() < 0.72 ? "shot_pistol_1" : "shot_pistol_2";
        const ok = this.playSample(primaryKey, 0.092 * vs, 0.96 + Math.random() * 0.08, 0.40);
        if (!ok) {
            this.playNoise(0.085, 1200, 0.05 * vs);
        }
    }

    playPunchHit() {
        if (!this.initialized || this.muted || !this.ctx) return;
        const ok = this.playSample("gta_punch", 0.095, 0.94 + Math.random() * 0.12, 0.26);
        if (!ok) {
            this.playBandNoise(0.075, 680, 1.6, 0.055);
            this.playBeep(92, 0.07, "triangle", 0.065);
        }
    }

    playExplosion(volScale = 1.0) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const vs = Number.isFinite(volScale) ? Math.max(0.20, Math.min(1.15, volScale)) : 1.0;
        const now = this.ctx.currentTime;
        if (this._lastExplosionTime && now - this._lastExplosionTime < 0.24) return;
        this._lastExplosionTime = now;
        const ok = this.playSample("explosion_modern", 0.125 * vs, 0.90 + Math.random() * 0.14, 1.25);
        if (!ok && !this.playSample("gta_explosion", 0.115 * vs, 0.94 + Math.random() * 0.10, 1.25)) {
            this.playNoise(0.48, 280, 0.12 * vs);
        }
    }

    playTireScreech() {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastScreechTime && now - this._lastScreechTime < 0.48) return;
        this._lastScreechTime = now;
        if (!this.playSample("tire_squeal", 0.095, 0.92 + Math.random() * 0.18, 0.38)) {
            this.playNoise(0.07, 1900, 0.032);
        }
    }

    playCashSound() {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastCashTime && now - this._lastCashTime < 0.16) return;
        this._lastCashTime = now;
        const ok = this.playSample("gta_pickup", 0.12, 1.0 + Math.random() * 0.05, 0.65);
        if (!ok) {
            this.playBeep(987.77, 0.06, "square", 0.06);
            setTimeout(() => this.playBeep(1318.51, 0.12, "square", 0.06), 60);
        }
    }

    playPickup(kind = "SCORE") {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastPickupTime && now - this._lastPickupTime < 0.16) return;
        this._lastPickupTime = now;
        if (kind === "WEAPON") {
            const ok = this.playSample("pickup_weapon", 0.115, 0.98 + Math.random() * 0.06, 0.45);
            if (!ok) this.playCashSound();
        } else {
            this.playCashSound();
        }
    }

    playPayphoneRing() {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastPhoneRingTime && now - this._lastPhoneRingTime < 0.75) return;
        this._lastPhoneRingTime = now;
        if (!this.playSample("gta_phone_ring", 0.095, 1.0, 0.80)) {
            this.playBeep(1100, 0.05, "square", 0.035);
            setTimeout(() => this.playBeep(1380, 0.05, "square", 0.035), 55);
        }
    }

    playAnkleMonitorAlert() {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastAnkleAlertTime && now - this._lastAnkleAlertTime < 2.2) return;
        this._lastAnkleAlertTime = now;
        const ok = this.playSample("gta_pager", 0.048, 0.98, 0.45);
        if (!ok) {
            this.playBeep(980, 0.06, "sine", 0.028);
        }
    }

    playHorn(isEmergency = false, specKey = null) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastHornTime && now - this._lastHornTime < 0.42) return;
        this._lastHornTime = now;

        if (isEmergency) {
            if (!this.playSample("horn_airhorn", 0.048, 0.98, 0.38)) {
                this.playBeep(520, 0.15, "triangle", 0.042);
            }
            return;
        }

        const vehClass = this.getVehicleAudioClass(specKey);

        // Authentic Bicycle Handlebar Brass Rotary Bell ("BRRING-BRRING!") & Electric Scooter Dual Piezo Horn!
        if (vehClass === "BICYCLE" || specKey === "BMX_BIKE") {
            if (!this.playSample("bike_bell", 0.135, 0.97 + Math.random() * 0.06, 0.88)) {
                this.playBeep(2420, 0.11, "sine", 0.065);
                this.playBeep(3630, 0.08, "triangle", 0.032);
                setTimeout(() => {
                    if (this.ctx && !this.muted) {
                        this.playBeep(2680, 0.14, "sine", 0.070);
                        this.playBeep(4020, 0.10, "triangle", 0.035);
                    }
                }, 85);
            }
            return;
        }
        if (vehClass === "ESCOOTER" || specKey === "E_SCOOTER") {
            if (!this.playSample("scooter_horn", 0.120, 0.98 + Math.random() * 0.05, 0.44)) {
                this.playBeep(1580, 0.065, "triangle", 0.055);
                setTimeout(() => {
                    if (this.ctx && !this.muted) {
                        this.playBeep(1580, 0.075, "triangle", 0.055);
                    }
                }, 80);
            }
            return;
        }

        let hornKey = "horn_car";
        let rate = 0.97 + Math.random() * 0.06;
        let maxDur = 0.55;

        if (specKey === "SPEEDBOAT" || specKey === "AIRBOAT") {
            hornKey = "horn_boat";
            rate = specKey === "SPEEDBOAT" ? 0.96 : 1.08;
            maxDur = 0.85;
        } else if (specKey === "JETSKI") {
            hornKey = "horn_boat";
            rate = 1.38;
            maxDur = 0.45;
        } else if (specKey === "MONSTER_BUGGY" || specKey === "GATOR_4X4" || specKey === "HOTDOG_VAN") {
            hornKey = "horn_dixie";
            maxDur = 1.35;
        } else if (vehClass === "TRUCK" || vehClass === "TANK") {
            hornKey = (specKey === "TANKER_RIG" || specKey === "FLATBED_TRUCK" || specKey === "PANZER_TANK")
                ? "horn_airhorn"
                : "horn_truck";
            maxDur = 0.70;
        } else if (vehClass === "SUPER" || vehClass === "MOTO") {
            hornKey = "horn_sport";
            maxDur = 0.48;
        } else if (vehClass === "V8") {
            hornKey = "horn_car";
            rate = 0.88;
            maxDur = 0.58;
        }

        if (!this.playSample(hornKey, 0.115, rate, maxDur)) {
            this.playBeep(392.0, 0.22, "sawtooth", 0.085);
            this.playBeep(493.88, 0.22, "sawtooth", 0.075);
        }
    }

    playStuckHornPulse(specKey = null) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastStuckHornTime && now - this._lastStuckHornTime < 0.28) return;
        this._lastStuckHornTime = now;
        const vehClass = this.getVehicleAudioClass(specKey);
        const f1 = vehClass === "TRUCK" ? 233.08 : (vehClass === "SUPER" ? 440.0 : 349.23);
        const f2 = vehClass === "TRUCK" ? 293.66 : (vehClass === "SUPER" ? 554.37 : 436.0);
        this.playBeep(f1, 0.36, "sawtooth", 0.052);
        this.playBeep(f2, 0.36, "sawtooth", 0.046);
    }

    playCarAlarmPulse(_specKey = null) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastCarAlarmTime && now - this._lastCarAlarmTime < 0.34) return;
        this._lastCarAlarmTime = now;
        this._carAlarmAlt = !this._carAlarmAlt;
        const hi = this._carAlarmAlt ? 1180 : 880;
        this.playBeep(hi, 0.16, "square", 0.048);
        this.playBeep(hi * 0.5, 0.16, "sawtooth", 0.038);
    }

    playBurpOrFart(isFart = undefined) {
        const useFart = isFart !== undefined ? Boolean(isFart) : (Math.random() < 0.5);
        if (!this.initialized || this.muted || !this.ctx) return useFart ? "FART" : "BURP";
        const key = useFart ? "gta_fart" : "gta_burp";
        if (!this.playSample(key, 0.155, 0.92 + Math.random() * 0.16, 0.45)) {
            this.playBeep(useFart ? 85 : 105, 0.22, "sawtooth", 0.10);
        }
        return useFart ? "FART" : "BURP";
    }

    playFanfare(kind = "MISSION") {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastFanfareTime && now - this._lastFanfareTime < 0.45) return;
        this._lastFanfareTime = now;
        let vocalKey = "gta_vocal_mission_complete";
        if (kind === "FRENZY") {
            vocalKey = "gta_vocal_kill_frenzy";
        } else if (kind === "GOURANGA") {
            vocalKey = "gta_vocal_excellent";
        } else if (kind === "WASTED") {
            vocalKey = "gta_vocal_player_dies";
        } else if (kind === "BUSTED" || kind === "FAILED") {
            vocalKey = "gta_vocal_mission_failed";
        } else if (kind === "GTA") {
            vocalKey = "gta_vocal_grand_theft_auto";
        }
        const ok = this.playSample(vocalKey, 0.155, 1.0, 2.8);
        if (!ok) {
            const notes = [523.25, 659.25, 783.99, 1046.5];
            notes.forEach((n, idx) => {
                setTimeout(() => this.playBeep(n, 0.14, "square", 0.08), idx * 80);
            });
        }
    }

    playCrateSmash() {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastCrateSmashTime && now - this._lastCrateSmashTime < 0.28) return;
        this._lastCrateSmashTime = now;
        if (!this.playSample("gta_crate_break", 0.130, 0.94 + Math.random() * 0.12, 0.65)) {
            this.playNoise(0.14, 850, 0.10);
        }
    }

    playGlassSmash() {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastGlassSmashTime && now - this._lastGlassSmashTime < 0.16) return;
        this._lastGlassSmashTime = now;
        this.playSample("gta_crate_break", 0.085, 1.28 + Math.random() * 0.14, 0.42);
        this.playBandNoise(0.095, 4850, 2.6, 0.062);
        this.playBandNoise(0.055, 2650, 1.8, 0.045);
        setTimeout(() => {
            if (this.ctx && !this.muted) {
                this.playBandNoise(0.048, 6100, 4.2, 0.032);
            }
        }, 65);
    }

    updateInteriorAmbience(dt, theme = null) {
        if (!this.initialized || this.muted || !this.ctx || !theme) {
            this._intBeatTimer = 0;
            return;
        }
        this._intBeatTimer = (this._intBeatTimer || 0) + dt;
        const isClub = (theme === "NEON_CLUB" || theme === "STRIP_CLUB" || theme === "MALIBU_CLUB" || theme === "ONLYRAW_STUDIO");
        if (isClub) {
            if (this._intBeatTimer >= 0.49) {
                this._intBeatTimer %= 0.49;
                try {
                    const now = this.ctx.currentTime;
                    const osc = this.ctx.createOscillator();
                    const g = this.ctx.createGain();
                    osc.type = "sine";
                    osc.frequency.setValueAtTime(62, now);
                    osc.frequency.exponentialRampToValueAtTime(34, now + 0.13);
                    g.gain.setValueAtTime(0.022, now);
                    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
                    osc.connect(g);
                    g.connect(this.sfxOut());
                    osc.start(now);
                    osc.stop(now + 0.16);
                    this._registerVoice(osc, [g], now + 0.16);
                } catch (_e) {}
            }
        } else if (theme === "SHOP_RESTAURANT" || theme === "DINER_PAWN") {
            if (this._intBeatTimer >= 2.6) {
                this._intBeatTimer = 0;
                this.playBandNoise(0.075, 2900, 2.8, 0.007);
            }
        }
    }

    playFootstep(surface = "PAVEMENT", isLeft = false) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastFootstepTime && now - this._lastFootstepTime < 0.12) return;
        this._lastFootstepTime = now;
        const pitchJit = (isLeft ? 0.95 : 1.05) * (0.96 + Math.random() * 0.08);

        if (surface === "WATER") {
            this.playWaterSplash(0.68);
            return;
        }
        if (surface === "CARPET") {
            if (!this.playSample("step_soft", 0.048, 0.80 * pitchJit, 0.14)) {
                this.playBandNoise(0.045, 520 * pitchJit, 1.8, 0.022);
            }
            return;
        }
        if (surface === "WOOD") {
            const stepKeyW = isLeft ? "gta_step_1" : "gta_step_2";
            this.playSample(stepKeyW, 0.054, 0.86 * pitchJit, 0.13);
            this.playBeep(142 * pitchJit, 0.028, "triangle", 0.015);
            return;
        }
        if (surface === "MARBLE" || surface === "TILE") {
            const stepKeyM = isLeft ? "gta_step_1" : "gta_step_2";
            if (!this.playSample(stepKeyM, 0.062, 1.22 * pitchJit, 0.12)) {
                this.playBandNoise(0.032, 3200 * pitchJit, 3.8, 0.026);
            }
            return;
        }
        if (surface === "METAL") {
            const stepKeyMt = isLeft ? "gta_step_1" : "gta_step_2";
            this.playSample(stepKeyMt, 0.058, 1.30 * pitchJit, 0.12);
            this.playBeep(640 * pitchJit, 0.022, "triangle", 0.013);
            return;
        }
        if (surface === "SAND") {
            if (!this.playSample("step_soft", 0.076, 0.88 * pitchJit, 0.16)) {
                this.playBandNoise(0.068, 1650 * pitchJit, 1.4, 0.038);
            }
            return;
        }
        if (surface === "GRASS") {
            if (!this.playSample("step_grass", 0.076, 0.95 * pitchJit, 0.16)) {
                this.playBandNoise(0.058, 1100 * pitchJit, 1.2, 0.032);
            }
            return;
        }
        const stepKey = isLeft ? "gta_step_1" : "gta_step_2";
        if (!this.playSample(stepKey, 0.068, pitchJit, 0.14)) {
            this.playBandNoise(0.042, 1450 * pitchJit, 2.2, 0.036);
        }
    }

    playWaterSplash(scale = 1.0) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastWaterSplashTime && now - this._lastWaterSplashTime < 0.28) return;
        this._lastWaterSplashTime = now;
        const splashKey = Math.random() < 0.5 ? "water_splash_1" : "water_splash_2";
        const ok = this.playSample(splashKey, 0.10 * scale, 0.92 + Math.random() * 0.16, 0.58);
        if (!ok) {
            this.playBandNoise(0.15, 780, 0.9, 0.068 * scale);
        }
    }

    playCarEnter(isMotorcycle = false, specKey = null) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const vehClass = this.getVehicleAudioClass(specKey);

        if (vehClass === "BICYCLE" || specKey === "BMX_BIKE") {
            // Hop onto bicycle saddle + crisp chain click (NO engine starter!)
            this.playSample("step_soft", 0.075, 1.12, 0.14);
            this.playBandNoise(0.025, 3800, 3.5, 0.018);
            return;
        }
        if (vehClass === "ESCOOTER" || specKey === "E_SCOOTER") {
            // Step onto electric scooter deck + modern Miami e-scooter unlock chime (NO combustion engine starter!)
            this.playSample("step_soft", 0.065, 1.15, 0.12);
            this.playBeep(987.77, 0.055, "sine", 0.042);
            setTimeout(() => {
                if (this.ctx && !this.muted) {
                    this.playBeep(1318.51, 0.08, "sine", 0.048);
                }
            }, 65);
            return;
        }

        const isWaterCraft = (specKey === "SPEEDBOAT" || specKey === "JETSKI" || specKey === "AIRBOAT" || specKey === "SWAMP_BOAT" || specKey === "YACHT");
        if (isWaterCraft) {
            this.playWaterSplash(0.85);
            setTimeout(() => {
                if (!this.ctx || this.muted || !this.inVehicle) return;
                const boatStartKey = (specKey === "AIRBOAT" || specKey === "SWAMP_BOAT")
                    ? "airboat_idle"
                    : (specKey === "JETSKI" ? "jetski_idle" : "gta_boat_engine");
                this.playSample(boatStartKey, 0.125, 0.94 + Math.random() * 0.08, 0.85);
            }, 40);
            return;
        } else if (!isMotorcycle) {
            const doorKey = (vehClass === "TRUCK" || vehClass === "TANK") ? "truck_door" : "gta_car_door_open";
            this.playSample(doorKey, 0.115, 0.96 + Math.random() * 0.08, 0.55);
            setTimeout(() => {
                if (this.ctx && !this.muted && this.inVehicle) {
                    this.playSample("gta_car_door_close", 0.11, 0.96 + Math.random() * 0.08, 0.35);
                }
            }, 135);
        }

        // Play class-authentic ignition starter crank & initial engine roar!
        setTimeout(() => {
            if (!this.ctx || this.muted || !this.inVehicle) return;
            let startKey = "start_sedan";
            let startRate = 1.0;
            let maxDur = 1.15;
            if (vehClass === "SUPER") {
                startKey = "start_super";
            } else if (vehClass === "V8") {
                startKey = "start_v8";
            } else if (vehClass === "HARLEY") {
                startKey = "harley_start";
                maxDur = 1.35;
            } else if (vehClass === "MOTO") {
                startKey = "start_super";
                startRate = 1.22;
                maxDur = 0.95;
            } else if (vehClass === "TRUCK") {
                startKey = "truck_start";
                maxDur = 1.35;
            } else if (vehClass === "TANK") {
                startKey = "tank_start";
                maxDur = 1.45;
            }
            this.playSample(startKey, 0.125, startRate, maxDur);
        }, (isMotorcycle || isWaterCraft) ? 35 : 190);
    }

    playCarExit(isMotorcycle = false, specKey = null) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const isWaterCraft = (specKey === "SPEEDBOAT" || specKey === "JETSKI" || specKey === "AIRBOAT" || specKey === "SWAMP_BOAT" || specKey === "YACHT");
        if (isWaterCraft) {
            this.playWaterSplash(0.72);
            this.playSample("step_soft", 0.075, 0.98, 0.18);
            return;
        }
        if (isMotorcycle) {
            this.playSample("step_soft", 0.075, 0.95, 0.18);
            return;
        }
        const vehClass = this.getVehicleAudioClass(specKey);
        const doorKey = (vehClass === "TRUCK" || vehClass === "TANK") ? "truck_door" : "gta_car_door_close";
        if (!this.playSample(doorKey, 0.11, 0.94 + Math.random() * 0.08, 0.50)) {
            this.playSample("car_door", 0.105, 0.95, 0.55);
        }
        if (vehClass === "TRUCK") {
            this.playSample("air_brake", 0.075, 1.0, 0.65);
        }
    }

    playBicyclePedalStroke(speedNorm = 0.5) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const jit = 0.94 + Math.random() * 0.12;
        // Soft, realistic chain-on-sprocket roller engagement + subtle pedal crank brush (no engine buzz!)
        this.playBandNoise(0.036, (1850 + speedNorm * 450) * jit, 2.8, 0.0042 + speedNorm * 0.0032);
        this.playBandNoise(0.011, (4300 + speedNorm * 600) * jit, 6.0, 0.0030 + speedNorm * 0.0020);
    }

    playBicycleFreewheelClick(speedNorm = 0.5) {
        if (!this.initialized || this.muted || !this.ctx) return;
        // Crisp, ultra-short 9ms metallic pawl ratchet click ("clic-clic-clic") when coasting without pedaling
        const pawlHz = 5100 + speedNorm * 650 + (Math.random() - 0.5) * 280;
        this.playBandNoise(0.009, pawlHz, 7.2, 0.0038 + speedNorm * 0.0028);
    }

    playBicycleBump(intensity = 1.0, isScooter = false) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const k = Math.max(0.35, Math.min(1.35, intensity));
        try {
            // 1. Rubber tire & handlebar thud (pitch-dropping low sine/triangle thump, no car sheet-metal smash!)
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(isScooter ? 155 : 132, now);
            osc.frequency.exponentialRampToValueAtTime(isScooter ? 54 : 44, now + 0.075);
            g.gain.setValueAtTime(0.042 * k, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
            osc.connect(g);
            g.connect(this.sfxOut());
            osc.start(now);
            osc.stop(now + 0.085);
            this._registerVoice(osc, [g], now + 0.085);
        } catch (_e) {}
        // 2. Light aluminum bicycle frame / chain rattle clink (no shattering car glass!)
        this.playBandNoise(0.038, isScooter ? 1950 : 2750, 4.2, 0.014 * k);
        setTimeout(() => {
            if (this.ctx && !this.muted) {
                this.playBandNoise(0.022, isScooter ? 2450 : 3650, 5.5, 0.009 * k);
            }
        }, 42);
    }

    playCarCrash(intensity = 1.0, specKey = null) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastCrashTime && now - this._lastCrashTime < 0.32) return;
        this._lastCrashTime = now;
        const k = Math.max(0.35, Math.min(1.5, intensity));

        const effSpec = specKey || (this.inVehicle ? this._activeVehicleSpecKey : null);
        if (effSpec === "BMX_BIKE" || effSpec === "E_SCOOTER") {
            this.playBicycleBump(k, effSpec === "E_SCOOTER");
            return;
        }

        const primaryKey = k > 0.85 ? "crash_heavy" : "crash_metal";
        const rate = 0.88 + Math.random() * 0.22;
        if (!this.playSample(primaryKey, Math.min(0.16, 0.105 * k), rate, 0.78)) {
            this.playNoise(0.16 * k, 720, 0.11 * k);
        }
    }

    playMotorcycleWipeout(intensity = 1.0, isMicro = false, tier = 3) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const minGap = tier <= 1 ? 0.16 : 0.22;
        if (this._lastMotoCrashTime && now - this._lastMotoCrashTime < minGap) return;
        this._lastMotoCrashTime = now;
        const k = Math.max(0.35, Math.min(1.75, intensity));

        // Tier 1: Glancing Scrape / Handlebar Tank-Slapper Wobble (short metallic brush + tire chirp, no heavy crash)
        if (tier <= 1) {
            if (isMicro) {
                this.playBicycleBump(0.55 * k, false);
                return;
            }
            if (typeof this.playBandNoise === "function") {
                this.playBandNoise(0.11, 3650, 5.2, 0.018 * k);
                this.playBeep(195, 0.055, "triangle", 0.024 * k);
            }
            this.playSample("tire_squeal", Math.min(0.05, 0.036 * k), 1.34 + Math.random() * 0.14, 0.16);
            return;
        }

        // Tier 2: Lowside Spill (moderate tubular frame drop + short 260ms pavement slide)
        if (tier === 2) {
            const lowRate = (isMicro ? 1.42 : 1.24) + Math.random() * 0.14;
            if (!this.playSample("crash_metal", Math.min(0.11, 0.075 * k), lowRate, 0.36)) {
                this.playNoise(0.10 * k, 1280, 0.07 * k);
            }
            if (typeof this.playBandNoise === "function") {
                this.playBandNoise(0.18 * k, isMicro ? 2800 : 3150, 4.4, 0.020 * k);
                setTimeout(() => {
                    if (!this.muted && this.ctx) {
                        this.playBandNoise(0.16 * k, isMicro ? 2150 : 2350, 3.8, 0.013 * k);
                    }
                }, 85);
            }
            return;
        }

        // Tier 3 (Highside Catapult) & Tier 4 (Catastrophic Terminal Wreck)
        const metalRate = (isMicro ? 1.36 : (tier >= 4 ? 0.96 : 1.16)) + Math.random() * 0.14;
        if (tier >= 4 && !isMicro) {
            this.playSample("crash_heavy", Math.min(0.17, 0.135 * k), 0.92 + Math.random() * 0.10, 0.82);
            if (typeof this.playGlassSmash === "function") this.playGlassSmash();
        }
        if (!this.playSample("crash_metal", Math.min(0.165, 0.115 * k), metalRate, tier >= 4 ? 0.72 : 0.56)) {
            this.playNoise(0.15 * k, 1350, 0.11 * k);
        }
        if (!isMicro) {
            this.playSample("tire_squeal", Math.min(0.095, 0.060 * k), 1.22 + Math.random() * 0.14, 0.36);
        }

        // Multi-stage steel-and-chrome grinding scrape across asphalt (450ms in Tier 3, ~820ms in Tier 4!)
        if (typeof this.playBandNoise === "function") {
            this.playBandNoise(0.26 * k, isMicro ? 2900 : 3450, 4.2, 0.028 * k);
            setTimeout(() => {
                if (!this.muted && this.ctx) {
                    this.playBandNoise(0.28 * k, isMicro ? 2200 : 2480, 3.6, 0.022 * k);
                }
            }, 95);
            if (!isMicro) {
                setTimeout(() => {
                    if (!this.muted && this.ctx) {
                        this.playBandNoise(0.26 * k, 1780, 3.0, 0.016 * k);
                    }
                }, 235);
                if (tier >= 4) {
                    setTimeout(() => {
                        if (!this.muted && this.ctx) {
                            this.playBandNoise(0.30 * k, 1380, 2.6, 0.014 * k);
                        }
                    }, 420);
                }
            }
        }
    }

    playRicochet() {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastRicoTime && now - this._lastRicoTime < 0.14) return;
        this._lastRicoTime = now;
        const keys = ["ricochet_1", "ricochet_2", "ricochet_3", "gta_ricochet"];
        const rKey = keys[Math.floor(Math.random() * keys.length)];
        if (!this.playSample(rKey, 0.068, 0.92 + Math.random() * 0.18, 0.28)) {
            this.playBeep(1950, 0.06, "triangle", 0.032);
        }
    }

    playPedScream() {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (this._lastScreamTime && now - this._lastScreamTime < 0.65) return;
        this._lastScreamTime = now;
        const screamKeys = [
            "gta_scream_scared_1",
            "gta_scream_scared_2",
            "gta_scream_scared_3",
            "pain_1",
            "pain_2",
            "pain_3"
        ];
        const sKey = screamKeys[Math.floor(Math.random() * screamKeys.length)];
        if (!this.playSample(sKey, 0.115, 0.94 + Math.random() * 0.14, 0.85)) {
            this.playBeep(680, 0.18, "sawtooth", 0.05);
        }
    }

    playPedDeath(deathKind = null, isRoadkill = false) {
        if (!this.initialized || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        if (isRoadkill && (!this._lastRoadkillTime || now - this._lastRoadkillTime >= 0.24)) {
            this._lastRoadkillTime = now;
            this.playSample("gta_squashed", 0.125, 0.94 + Math.random() * 0.12, 0.35);
        }
        if (this._lastDeathScreamTime && now - this._lastDeathScreamTime < 0.42) return;
        this._lastDeathScreamTime = now;
        if (deathKind === "ELECTRO") {
            this.playSample("gta_scream_electro", 0.125, 0.96 + Math.random() * 0.08, 0.70);
            return;
        }
        if (deathKind === "BURNT") {
            this.playSample("gta_scream_die_1", 0.12, 0.95 + Math.random() * 0.10, 0.95);
            return;
        }
        const dieKeys = ["gta_scream_die_1", "gta_scream_die_2", "gta_scream_die_3", "die_1", "die_2"];
        const dKey = dieKeys[Math.floor(Math.random() * dieKeys.length)];
        this.playSample(dKey, 0.115, 0.94 + Math.random() * 0.12, 1.05);
    }

    playSeagullCall(prox = 0.7) {
        if (!this.initialized || this.muted || !this.ctx) return;
        this.playSample("bird_call", 0.032 * prox, 0.94 + Math.random() * 0.12, 0.75);
    }

    playCricketChirp() {
        // Disabled harsh nocturnal cricket sample loop
    }

    playBandNoise(duration = 0.06, centerFreq = 1200, q = 1.5, vol = 0.03) {
        if (!this.initialized || this.muted || !this.ctx || !this._sharedNoiseBuffer) return;
        if (!Number.isFinite(centerFreq) || centerFreq <= 0 || !Number.isFinite(vol) || vol <= 0) return;
        const safeDur = Math.max(0.012, Math.min(0.85, Number.isFinite(duration) ? duration : 0.06));
        const noise = this.ctx.createBufferSource();
        noise.buffer = this._sharedNoiseBuffer;
        noise.loop = false;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = Math.max(40, Math.min(16000, centerFreq));
        filter.Q.value = Number.isFinite(q) ? Math.max(0.1, Math.min(20, q)) : 1.5;
        const g = this.ctx.createGain();
        const now = this.ctx.currentTime;
        g.gain.setValueAtTime(Math.min(0.35, vol), now);
        g.gain.linearRampToValueAtTime(0.0001, now + safeDur);
        noise.connect(filter);
        filter.connect(g);
        g.connect(this.sfxOut());
        const stopAt = now + safeDur + 0.01;
        noise.start(now, Math.random() * Math.max(0, 0.9 - safeDur), safeDur + 0.01);
        noise.stop(stopAt);
        this._registerVoice(noise, [filter, g], stopAt);
    }

    playNoise(duration = 0.1, filterFreq = 1000, vol = 0.06) {
        if (!this.initialized || this.muted || !this.ctx || !this._sharedNoiseBuffer) return;
        if (!Number.isFinite(filterFreq) || filterFreq <= 0 || !Number.isFinite(vol) || vol <= 0) return;
        const safeDur = Math.max(0.015, Math.min(0.85, Number.isFinite(duration) ? duration : 0.1));
        const noise = this.ctx.createBufferSource();
        noise.buffer = this._sharedNoiseBuffer;
        noise.loop = false;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = Math.max(40, Math.min(16000, filterFreq));
        const g = this.ctx.createGain();
        const now = this.ctx.currentTime;
        g.gain.setValueAtTime(Math.min(0.35, vol), now);
        g.gain.linearRampToValueAtTime(0.0001, now + safeDur);
        noise.connect(filter);
        filter.connect(g);
        g.connect(this.sfxOut());
        const stopAt = now + safeDur + 0.01;
        noise.start(now, Math.random() * Math.max(0, 0.9 - safeDur), safeDur + 0.01);
        noise.stop(stopAt);
        this._registerVoice(noise, [filter, g], stopAt);
    }
}

window.RetroAudioEngine = RetroAudioEngine;
