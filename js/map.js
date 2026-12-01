/* ============================================================================
   GRAND THEFT AUTO: VICE CITY '97 — AUTHENTIC GTA 1 (.CMP) 256x256x6 3D MAP
   1997 2.5D Voxel City Map Architecture:
   - Ground types, block faces, lid rotations, directional road arrows
   - Compressed 256x256x6 voxel column reader & slope/elevation resolver
   - Perspective mesh face builder & 2D raycast segment tracer
   ============================================================================ */

const MAP_BLOCK_TEXTURE_DIMS = 64;
const PIXELS_PER_MAP_UNIT = 64.0;
const METERS_PER_MAP_UNIT = 4.0;
const PIXELS_PER_METER = PIXELS_PER_MAP_UNIT / METERS_PER_MAP_UNIT; // 16.0 px/m

const TILE_SIZE = MAP_BLOCK_TEXTURE_DIMS;
const MAP_DIMENSIONS = 512;
const MAP_COLS = MAP_DIMENSIONS;
const MAP_ROWS = MAP_DIMENSIONS;
const MAP_LAYERS_COUNT = 6;
const MAP_LAYERS = MAP_LAYERS_COUNT;
const WORLD_W = MAP_COLS * TILE_SIZE;
const WORLD_H = MAP_ROWS * TILE_SIZE;

// Canonical 256 -> 512 coordinate lookup tables (preserves exact block-internal offsets across the 4x expanded 512x512 world)
const MAP_X_256 = [0, 1, 2, 3, 4, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 283, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 309, 310, 311, 312, 329, 330, 331, 332, 333, 334, 335, 336, 337, 338, 339, 340, 341, 342, 343, 344, 345, 346, 347, 348, 349, 350, 351, 352, 353, 354, 355, 356, 357, 358, 359, 380, 381, 382, 383, 384, 385, 386, 387, 388, 389, 390, 391, 392, 393, 394, 433, 434, 435, 436, 437, 438, 439, 440, 441, 442, 443, 444, 445, 446, 447, 448, 449, 450, 453, 454, 455, 456, 473, 474, 475, 476, 477, 478, 479, 480, 481, 482, 483, 484, 485, 486, 487, 488, 489, 490, 491, 492, 493, 494, 495, 496, 497, 498, 499, 508, 509, 510, 511];
const MAP_Y_256 = [0, 1, 2, 3, 4, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327, 362, 363, 364, 365, 366, 367, 368, 369, 370, 371, 372, 373, 374, 375, 376, 445, 446, 447, 448, 449, 450, 451, 452, 453, 454, 455, 456, 457, 458, 459, 460, 461, 462, 463, 464, 465, 466, 467, 468, 469, 470, 471, 472, 473, 474, 475, 476, 477, 478, 479, 480, 481, 482, 483, 484, 485, 486, 487, 488, 489, 490, 491, 492, 493, 507, 508, 509, 510, 511];
const mx256 = (x) => {
    const ix = Math.max(0, Math.min(255, Math.floor(x)));
    return MAP_X_256[ix] + (x - Math.floor(x));
};
const my256 = (y) => {
    const iy = Math.max(0, Math.min(255, Math.floor(y)));
    return MAP_Y_256[iy] + (y - Math.floor(y));
};

// Unit conversion helpers (blocks <-> meters <-> pixels)
const Convert = {
    metersToMapUnits: (meters) => meters / METERS_PER_MAP_UNIT,
    mapUnitsToMeters: (units) => units * METERS_PER_MAP_UNIT,
    pixelsToMapUnits: (pixels) => pixels / PIXELS_PER_MAP_UNIT,
    mapUnitsToPixels: (units) => units * PIXELS_PER_MAP_UNIT,
    pixelsToMeters: (pixels) => pixels / PIXELS_PER_METER,
    metersToPixels: (meters) => meters * PIXELS_PER_METER
};

const TILE = {
    WATER_DEEP: 0,
    WATER_SHALLOW: 1,
    SAND: 2,
    GRASS: 3,
    SWAMP_WATER: 4,
    SWAMP_MUD: 5,
    SIDEWALK: 6,
    ROAD_H: 7,
    ROAD_V: 8,
    ROAD_CROSS: 9,
    BRIDGE_H: 10,
    BRIDGE_V: 11,
    PRISON_YARD: 12,
    BOARDWALK: 13,
    PARKING: 14,
    BUILDING: 15
};

// Ground types from GameDefs.h (eGroundType)
const GROUND_TYPE = {
    AIR: 0,
    WATER: 1,
    ROAD: 2,
    PAWEMENT: 3,
    FIELD: 4,
    BUILDING: 5
};

// Block face directions from GameDefs.h (eBlockFace)
const BLOCK_FACE = {
    W: 0,
    E: 1,
    N: 2,
    S: 3,
    LID: 4,
    COUNT: 5
};

// Traffic hint enum from GameDefs.h (eTrafficHint)
const TRAFFIC_HINT = {
    NONE: 0,
    TRAFFIC_LIGHTS: 1,
    TRAIN_TURN_START: 2,
    TRAIN_TURN_END: 3,
    TRAIN_STATION_START: 4,
    TRAIN_STATION_END: 5
};

const EMPTY_BLOCK = Object.freeze({
    up: false,
    down: false,
    left: false,
    right: false,
    groundType: GROUND_TYPE.AIR,
    isFlat: false,
    slopeType: 0,
    lidRotation: 0,
    trafficHint: TRAFFIC_HINT.NONE,
    remap: 0,
    flipTB: false,
    flipLR: false,
    isRailway: false,
    w: 0,
    e: 0,
    n: 0,
    s: 0,
    lid: 0,
    faces: [0, 0, 0, 0, 0]
});

class LeonidaMap {
    constructor() {
        this.cols = MAP_COLS;
        this.rows = MAP_ROWS;
        this.layers = MAP_LAYERS;
        this.tileSize = TILE_SIZE;
        this.width = WORLD_W;
        this.height = WORLD_H;

        this.cmpLoaded = false;
        this.blocksData = [EMPTY_BLOCK];
        // Flat Uint16Array of size 6 * 256 * 256 storing block index in this.blocksData (mMapTiles[layer][y][x])
        this.voxelGrid = new Uint16Array(MAP_LAYERS * MAP_ROWS * MAP_COLS);
        // Surface elevation (in block units 0..5) and surface groundType cache per (r, c)
        this.surfaceLayer = new Uint8Array(MAP_ROWS * MAP_COLS);
        this.surfaceGround = new Uint8Array(MAP_ROWS * MAP_COLS);
        this.coastalSandMask = new Uint8Array(MAP_ROWS * MAP_COLS);

        this.buildings = [];
        this.districts = [];
        this.payNSprays = [];
        this.bombShops = [];
        this.cranes = [];
        this.killFrenzies = [];
        this.landmarks = [];
        this.pickups = [];
        this.trees = [];
        this.vicePalms = [];
        this.floraGrid = new Map();
        this.beachUmbrellas = [];
        this.beachProps = [];
        this.crates = [];
        this.infoSigns = [];
        this.streetFires = [];

        this.surfaceLayer.fill(2);
        this.surfaceGround.fill(GROUND_TYPE.PAWEMENT);
        this.initWorldFeatures();
    }

    /* ========================================================================
       EXACT NYC.CMP DECOMPRESSION (GameMapManager::ReadCompressedMapData)
       ======================================================================== */
    loadCmpBinary(arrayBuffer, districtsMeta = null) {
        const dv = new DataView(arrayBuffer);
        const numCols = dv.getUint32(0, true);
        const numBlocks = dv.getUint32(4, true);

        const is512Map = arrayBuffer.byteLength >= 600000;
        const binDim = is512Map ? 512 : 256;
        const numBaseTiles = binDim * binDim;

        let pos = 8;
        const baseTiles = new Uint32Array(numBaseTiles);
        for (let i = 0; i < numBaseTiles; i++) {
            baseTiles[i] = dv.getUint32(pos, true);
            pos += 4;
        }

        const colData = new Uint16Array(numCols);
        for (let i = 0; i < numCols; i++) {
            colData[i] = dv.getUint16(pos, true);
            pos += 2;
        }

        this.blocksData = new Array(numBlocks);
        for (let i = 0; i < numBlocks; i++) {
            const typeMap = dv.getUint16(pos, true);
            const typeMapExt = dv.getUint8(pos + 2);
            const fw = dv.getUint8(pos + 3);
            const fe = dv.getUint8(pos + 4);
            const fn = dv.getUint8(pos + 5);
            const fs = dv.getUint8(pos + 6);
            const rawLid = dv.getUint8(pos + 7);
            const flid = (rawLid >= 99 && rawLid <= 101) ? 98 : rawLid;
            pos += 8;

            this.blocksData[i] = {
                up: (typeMap & 0x01) > 0,
                down: (typeMap & 0x02) > 0,
                left: (typeMap & 0x04) > 0,
                right: (typeMap & 0x08) > 0,
                groundType: (typeMap >> 4) & 0x07,
                isFlat: (typeMap & 0x80) > 0,
                slopeType: (typeMap >> 8) & 0x3F,
                lidRotation: (typeMap >> 14) & 0x03,
                trafficHint: typeMapExt & 0x07,
                remap: (typeMapExt >> 3) & 0x03,
                flipTB: (typeMapExt & 0x20) > 0,
                flipLR: (typeMapExt & 0x40) > 0,
                isRailway: (typeMapExt & 0x80) > 0,
                w: fw,
                e: fe,
                n: fn,
                s: fs,
                lid: flid,
                faces: [fw, fe, fn, fs, flid]
            };
        }

        // Decompress 512x512 columns (with 256->512 fallback if loading a 256x256 .CMP)
        this.voxelGrid.fill(0);
        for (let tiley = 0; tiley < MAP_ROWS; tiley++) {
            const srcY = is512Map ? tiley : Math.min(255, tiley >> 1);
            for (let tilex = 0; tilex < MAP_COLS; tilex++) {
                const srcX = is512Map ? tilex : Math.min(255, tilex >> 1);
                const columnElement = baseTiles[srcY * binDim + srcX] >> 1;
                const columnHeight = MAP_LAYERS - colData[columnElement];
                for (let tilez = 0; tilez < columnHeight && tilez < MAP_LAYERS; tilez++) {
                    const srcBlock = colData[columnElement + columnHeight - tilez];
                    this.voxelGrid[(tilez * MAP_ROWS + tiley) * MAP_COLS + tilex] = srcBlock;
                }
            }
        }

        // Clean up VCIA North Perimeter Highway (y = 295..298) where internal airport runway strips (x = 76..77, 110..111, 148..149)
        // touched the highway from the south without any city street to the north: restore continuous East/West highway lanes (from x = 74)
        // so city traffic cruises smoothly past the airport fence and never treats airport runway gates as public street intersections!
        for (const falseJuncX of [76, 77, 110, 111, 148, 149]) {
            for (let y = 295; y <= 298; y++) {
                for (let z = 0; z < MAP_LAYERS; z++) {
                    this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + falseJuncX] =
                        this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + 74];
                }
            }
        }

        // Clear old cubic GTA 1 voxel stadium walls (x = 179..197, y = 164..180) so the entire Vice City Mambas Stadium
        // is built 100% in 3D octagonal geometry by WorldObjectEngine over a seamless 13x11 emerald turf pitch & coral concourse plaza!
        {
            const turfVoxels = [];
            const plazaVoxels = [];
            const tunnelVoxels = [];
            for (let z = 0; z < MAP_LAYERS; z++) {
                turfVoxels[z]   = this.voxelGrid[(z * MAP_ROWS + 172) * MAP_COLS + 187]; // lid 10 emerald turf
                plazaVoxels[z]  = this.voxelGrid[(z * MAP_ROWS + 163) * MAP_COLS + 180]; // lid 9 coral plaza paver
                tunnelVoxels[z] = this.voxelGrid[(z * MAP_ROWS + 170) * MAP_COLS + 178]; // lid 8 stone tunnel paver
            }
            for (let y = 164; y <= 180; y++) {
                for (let x = 179; x <= 197; x++) {
                    const isPitch = (x >= 182 && x <= 194 && y >= 167 && y <= 177);
                    const isTunnel = (!isPitch && y >= 171 && y <= 173 && (x <= 181 || x >= 195));
                    const srcCol = isPitch ? turfVoxels : (isTunnel ? tunnelVoxels : plazaVoxels);
                    for (let z = 0; z < MAP_LAYERS; z++) {
                        this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + x] = srcCol[z];
                    }
                }
            }
            // Restructure West Port Gellhorn (x = 22..90, y = 146..202) for the Colossal 2.4x Enlarged
            // Port Gellhorn International Super-Speedway (62 x 52 tiles = 3,968 x 3,328 px at x = 26..87, y = 149..200):
            // 1) Save original road templates & rows y = 189..190 before sculpting
            const sandVoxels = [];
            const roadWestVoxels = [];
            const roadEastVoxels = [];
            const roadSouthVoxels = [];
            const roadNorthVoxels = [];
            const junc88_189 = [];
            const junc89_189 = [];
            const junc88_190 = [];
            const junc89_190 = [];
            for (let z = 0; z < MAP_LAYERS; z++) {
                sandVoxels[z]      = this.voxelGrid[(z * MAP_ROWS + 155) * MAP_COLS + 35];  // lid 98 golden beach sand
                roadWestVoxels[z]  = this.voxelGrid[(z * MAP_ROWS + 147) * MAP_COLS + 60];  // lid 74 Westbound (L)
                roadEastVoxels[z]  = this.voxelGrid[(z * MAP_ROWS + 148) * MAP_COLS + 60];  // lid 74 Eastbound (R)
                roadSouthVoxels[z] = this.voxelGrid[(z * MAP_ROWS + 165) * MAP_COLS + 88];  // lid 74 Southbound (D)
                roadNorthVoxels[z] = this.voxelGrid[(z * MAP_ROWS + 165) * MAP_COLS + 89];  // lid 74 Northbound (U)
                junc88_189[z]      = this.voxelGrid[(z * MAP_ROWS + 189) * MAP_COLS + 88];  // lid 25 (DL)
                junc89_189[z]      = this.voxelGrid[(z * MAP_ROWS + 189) * MAP_COLS + 89];  // lid 25 (UL)
                junc88_190[z]      = this.voxelGrid[(z * MAP_ROWS + 190) * MAP_COLS + 88];  // lid 25 (DR)
                junc89_190[z]      = this.voxelGrid[(z * MAP_ROWS + 162) * MAP_COLS + 89];  // lid 25 (UR)
            }
            const savedRow189 = {};
            const savedRow190 = {};
            for (let x = 52; x <= 89; x++) {
                savedRow189[x] = [];
                savedRow190[x] = [];
                for (let z = 0; z < MAP_LAYERS; z++) {
                    savedRow189[x][z] = this.voxelGrid[(z * MAP_ROWS + 189) * MAP_COLS + x];
                    savedRow190[x][z] = this.voxelGrid[(z * MAP_ROWS + 190) * MAP_COLS + x];
                }
            }
            // 2) Route South Perimeter Highway along y = 201..202 (x = 52..89) with full intersections at x = 52..55, 62..63 & 88..89
            for (let x = 52; x <= 89; x++) {
                for (let z = 0; z < MAP_LAYERS; z++) {
                    this.voxelGrid[(z * MAP_ROWS + 201) * MAP_COLS + x] = savedRow189[x][z];
                    this.voxelGrid[(z * MAP_ROWS + 202) * MAP_COLS + x] = (x === 89) ? junc89_190[z] : savedRow190[x][z];
                }
            }
            // 3) Extend North Perimeter Highway (y = 147..148, x = 71..89) & East Perimeter Highway (x = 88..89, y = 147..162)
            for (let x = 71; x <= 90; x++) {
                for (let z = 0; z < MAP_LAYERS; z++) {
                    this.voxelGrid[(z * MAP_ROWS + 146) * MAP_COLS + x] = tunnelVoxels[z];
                }
            }
            for (let x = 71; x <= 87; x++) {
                for (let z = 0; z < MAP_LAYERS; z++) {
                    this.voxelGrid[(z * MAP_ROWS + 147) * MAP_COLS + x] = roadWestVoxels[z];
                    this.voxelGrid[(z * MAP_ROWS + 148) * MAP_COLS + x] = roadEastVoxels[z];
                }
            }
            for (let z = 0; z < MAP_LAYERS; z++) {
                this.voxelGrid[(z * MAP_ROWS + 147) * MAP_COLS + 88] = junc88_189[z];
                this.voxelGrid[(z * MAP_ROWS + 147) * MAP_COLS + 89] = junc89_189[z];
                this.voxelGrid[(z * MAP_ROWS + 148) * MAP_COLS + 88] = junc88_190[z];
                this.voxelGrid[(z * MAP_ROWS + 148) * MAP_COLS + 89] = savedRow190[89][z];
                this.voxelGrid[(z * MAP_ROWS + 147) * MAP_COLS + 90] = tunnelVoxels[z];
                this.voxelGrid[(z * MAP_ROWS + 148) * MAP_COLS + 90] = tunnelVoxels[z];
                // Ensure Lake Leonida Causeway Bridge T-junction at (89, 161) allows turning North as well as South
                this.voxelGrid[(z * MAP_ROWS + 161) * MAP_COLS + 89] = junc89_189[z];
            }
            for (let y = 149; y <= 160; y++) {
                for (let z = 0; z < MAP_LAYERS; z++) {
                    this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + 88] = roadSouthVoxels[z];
                    this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + 89] = roadNorthVoxels[z];
                    this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + 90] = tunnelVoxels[z];
                }
            }
            // 4) Sculpt Golden Gulf Beach Shoreline (x = 22..25, y = 149..200, preserving wooden ocean pier at y = 179..181)
            for (let y = 149; y <= 200; y++) {
                if (y >= 179 && y <= 181) continue;
                for (let x = 22; x <= 25; x++) {
                    for (let z = 0; z < MAP_LAYERS; z++) {
                        this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + x] = sandVoxels[z];
                    }
                }
            }
            // 5) Pave Colossal Port Gellhorn International Super-Speedway Complex (x = 26..87, y = 149..200)
            //    with stone paddock concourse (lid 8), emerald turf infield (lid 10) & 6-bay pit lane apron (lid 8)!
            for (let y = 149; y <= 200; y++) {
                for (let x = 26; x <= 87; x++) {
                    const nd = Math.hypot((x + 0.5 - 57.0) / 22.2, (y + 0.5 - 174.5) / 15.2);
                    const isPitApron = (x >= 44 && x <= 70 && y >= 169 && y <= 183);
                    const srcCol = (nd <= 1.0 && !isPitApron) ? turfVoxels : tunnelVoxels;
                    for (let z = 0; z < MAP_LAYERS; z++) {
                        this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + x] = srcCol[z];
                    }
                }
            }
        }

        // Convert generic 1997 brick office blocks on Star Island & Venetian Isles into lush emerald waterfront estate lawns:
        // - East Star Island (x=347..355, y=164..170 & y=178..185)
        // - Southwest Star Island (x=335..342, y=178..183)
        // - Venetian Isles North (x=398..403, y=125..129)
        // - Venetian Isles South (x=389..403, y=205..209)
        const islandLawnBoxes = [
            [347, 355, 164, 170],
            [347, 355, 178, 185],
            [335, 342, 178, 183],
            [398, 403, 125, 129],
            [389, 403, 205, 209]
        ];
        for (const [x0, x1, y0, y1] of islandLawnBoxes) {
            for (let x = x0; x <= x1; x++) {
                for (let y = y0; y <= y1; y++) {
                    for (let z = 0; z < MAP_LAYERS; z++) {
                        this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + x] =
                            this.voxelGrid[(z * MAP_ROWS + 165) * MAP_COLS + 339];
                    }
                }
            }
        }

        // Clear stray cubic 5-story voxel blocks on the Cape Leonida shoreline (x=481..482, y=21..44) to golden beach sand (lid 98),
        // then pave the entire SERA Space Center high-security complex tarmac (x=458..480, y=22..44),
        // Cape Leonida Lighthouse headland plaza (x=457..466, y=132..136), and Key West Lighthouse plaza (x=197..201, y=475..478)
        // with native GTA 1 stone/concrete pavers (lid 8), and Vice Beach Pier boardwalk (x=455..467, y=193..196) with wooden planks (lid 77)!
        for (let x = 481; x <= 482; x++) {
            for (let y = 21; y <= 44; y++) {
                for (let z = 0; z < MAP_LAYERS; z++) {
                    this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + x] =
                        this.voxelGrid[(z * MAP_ROWS + 26) * MAP_COLS + 460];
                }
            }
        }
        const stonePaverBoxes = [
            [458, 480, 22, 44],
            [448, 466, 132, 136],
            [197, 201, 475, 478],
            // Port of Vice City ("VICE PORT") heavy-duty concrete intermodal dockyard blocks (clearing generic apartment buildings & coral/grass patches while preserving all port roads!)
            [331, 342, 299, 313],
            [331, 342, 316, 333],
            [345, 358, 299, 318],
            [345, 360, 321, 336]
        ];
        for (const [x0, x1, y0, y1] of stonePaverBoxes) {
            for (let x = x0; x <= x1; x++) {
                for (let y = y0; y <= y1; y++) {
                    for (let z = 0; z < MAP_LAYERS; z++) {
                        this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + x] =
                            this.voxelGrid[(z * MAP_ROWS + 41) * MAP_COLS + 462];
                    }
                }
            }
        }
        for (let x = 449; x <= 476; x++) {
            for (let y = 193; y <= 196; y++) {
                for (let z = 0; z < MAP_LAYERS; z++) {
                    this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + x] =
                        this.voxelGrid[(z * MAP_ROWS + 321) * MAP_COLS + 358];
                }
            }
        }

        // =========================================================================
        // AUTHENTIC MIAMI UNIFORM 2-LANE BOULEVARD ESPLANADE & RECESSED PARKING PASS
        // 1) Converts the 5 vertical 4-lane avenues (Port Gellhorn Blvd 52..55, Downtown/Calle Ocho
        //    Blvd 284..287, Washington Ave 424..427, Collins Ave 434..437, Ocean Drive 444..447)
        //    100% uniformly from top to bottom into straight 2-lane avenues (c0+1 Southbound lid 74,
        //    c0+2 Northbound lid 74) with clean 2x2 intersections and unbroken straight curbs!
        // 2) Turns the outer columns (c0 West, c0+3 East) on all non-cross-street rows into wide
        //    boulevard esplanades (boulevardParkingEsplanadeMask) that host dedicated Recessed
        //    Asphalt Curbside Parking Bays (completely outside the 2 active travel lanes!).
        // =========================================================================
        const preservedStopLines = [];
        this.boulevardParkingEsplanadeMask = new Uint8Array(MAP_ROWS * MAP_COLS);
        {
            const roadParkingNavIdx = this.blocksData.length;
            this.blocksData.push({
                up: false,
                down: false,
                left: false,
                right: false,
                groundType: GROUND_TYPE.ROAD,
                isParkingBay: true,
                isFlat: false,
                slopeType: 0,
                lidRotation: 0,
                trafficHint: 0,
                remap: 0,
                flipTB: false,
                flipLR: false,
                isRailway: false,
                w: 0,
                e: 0,
                n: 0,
                s: 0,
                lid: 0,
                faces: [0, 0, 0, 0, 0]
            });
            this.roadParkingNavIdx = roadParkingNavIdx;

            const getColHeight = (cx, cy) => {
                for (let z = MAP_LAYERS - 1; z >= 0; z--) {
                    const b = this.blocksData[this.voxelGrid[(z * MAP_ROWS + cy) * MAP_COLS + cx]];
                    if (b && b.groundType !== GROUND_TYPE.AIR) return z + 1;
                }
                return 1;
            };
            const getColGt = (cx, cy) => {
                const ch = getColHeight(cx, cy);
                if (ch >= 4) return GROUND_TYPE.BUILDING;
                const b = this.blocksData[this.voxelGrid[((ch >= 3 ? 2 : 1) * MAP_ROWS + cy) * MAP_COLS + cx]];
                return b ? b.groundType : GROUND_TYPE.WATER;
            };
            const getColLid1 = (cx, cy) => {
                const b = this.blocksData[this.voxelGrid[(1 * MAP_ROWS + cy) * MAP_COLS + cx]];
                return b ? b.lid : 0;
            };
            const copyColVoxels = (srcX, srcY, dstX, dstY) => {
                for (let z = 0; z < MAP_LAYERS; z++) {
                    this.voxelGrid[(z * MAP_ROWS + dstY) * MAP_COLS + dstX] =
                        this.voxelGrid[(z * MAP_ROWS + srcY) * MAP_COLS + srcX];
                }
            };
            const setColVoxels = (dstX, dstY, colArr) => {
                for (let z = 0; z < MAP_LAYERS; z++) {
                    this.voxelGrid[(z * MAP_ROWS + dstY) * MAP_COLS + dstX] = colArr[z];
                }
            };

            const roadSouthVoxels = [];
            const roadNorthVoxels = [];
            const stonePaveCol = [];
            const grassColVoxels = [];
            const sandColVoxels = [];
            for (let z = 0; z < MAP_LAYERS; z++) {
                roadSouthVoxels[z] = this.voxelGrid[(z * MAP_ROWS + 165) * MAP_COLS + 88];
                roadNorthVoxels[z] = this.voxelGrid[(z * MAP_ROWS + 165) * MAP_COLS + 89];
                stonePaveCol[z]    = this.voxelGrid[(z * MAP_ROWS + 170) * MAP_COLS + 178];
                grassColVoxels[z]  = this.voxelGrid[(z * MAP_ROWS + 165) * MAP_COLS + 339];
                sandColVoxels[z]   = this.voxelGrid[(z * MAP_ROWS + 286) * MAP_COLS + 468];
            }

            const verticalBoulevards = [
                [52,  72, 372],
                [284, 52, 308],
                [424, 72, 362],
                [434, 72, 362],
                [444, 72, 368]
            ];

            for (const [c0, yMin, yMax] of verticalBoulevards) {
                const paveCol = stonePaveCol;
                for (let y = yMin; y <= yMax; y++) {
                    if (getColHeight(c0, y) > 3 || getColHeight(c0 + 3, y) > 3) continue;
                    const l0 = getColLid1(c0, y);
                    const l1 = getColLid1(c0 + 1, y);
                    const l2 = getColLid1(c0 + 2, y);
                    const l3 = getColLid1(c0 + 3, y);
                    const isBridgeSpan = (getColLid1(c0 - 1, y) === 41 || getColLid1(c0 + 4, y) === 41);

                    if (
                        (l0 === 1 && l1 === 80 && l2 === 80 && l3 === 1) ||
                        (l0 === 74 && l1 === 74 && l2 === 74 && l3 === 74) ||
                        (l0 === 9 && l1 === 74 && l2 === 74 && l3 === 9)
                    ) {
                        setColVoxels(c0,     y, paveCol);
                        setColVoxels(c0 + 1, y, roadSouthVoxels);
                        setColVoxels(c0 + 2, y, roadNorthVoxels);
                        setColVoxels(c0 + 3, y, paveCol);
                        if (!isBridgeSpan) {
                            this.boulevardParkingEsplanadeMask[y * MAP_COLS + c0]       = 1; // West esplanade (dc = +1)
                            this.boulevardParkingEsplanadeMask[y * MAP_COLS + (c0 + 3)] = 2; // East esplanade (dc = -1)
                        }
                    } else if (
                        (l0 === 24 && l1 === 24 && l2 === 24 && l3 === 24) ||
                        (l0 === 9 && l1 === 24 && l2 === 24 && l3 === 9)
                    ) {
                        setColVoxels(c0,     y, paveCol);
                        setColVoxels(c0 + 1, y, roadSouthVoxels);
                        setColVoxels(c0 + 2, y, roadNorthVoxels);
                        setColVoxels(c0 + 3, y, paveCol);
                        preservedStopLines.push([c0 + 1, y], [c0 + 2, y]);
                    } else if (l1 === 25 && l2 === 25) {
                        // West approach (c0): extend horizontal cross-street if present on West, else straight boulevard sidewalk
                        if (getColGt(c0 - 1, y) === GROUND_TYPE.ROAD) {
                            const westWasStop = (getColLid1(c0 - 1, y) === 24);
                            copyColVoxels(c0 - 1, y, c0, y);
                            if (westWasStop) preservedStopLines.push([c0, y]);
                            if (getColGt(c0 - 2, y) === GROUND_TYPE.ROAD) {
                                copyColVoxels(c0 - 2, y, c0 - 1, y);
                            }
                        } else {
                            setColVoxels(c0, y, paveCol);
                        }
                        // East approach (c0 + 3): on Ocean Drive (c0 === 444, y >= 76), always terminate cross-streets in a clean T-junction!
                        if (!(c0 === 444 && y >= 76) && getColGt(c0 + 4, y) === GROUND_TYPE.ROAD) {
                            const eastWasStop = (getColLid1(c0 + 4, y) === 24);
                            copyColVoxels(c0 + 4, y, c0 + 3, y);
                            if (eastWasStop) preservedStopLines.push([c0 + 3, y]);
                            if (getColGt(c0 + 5, y) === GROUND_TYPE.ROAD) {
                                copyColVoxels(c0 + 5, y, c0 + 4, y);
                            }
                        } else {
                            setColVoxels(c0 + 3, y, paveCol);
                        }
                    }
                }
            }

            // Harmonize South Beach city blocks (x = 423..447, y = 72..368) so leftover pink coral (lid 9) or sand patches (lid 98)
            // between Washington Ave, Collins Ave & Ocean Drive become clean concrete/stone sidewalks & hotel courtyards (lid 8)
            for (let y = 72; y <= 368; y++) {
                for (let x = 423; x <= 447; x++) {
                    if (getColHeight(x, y) > 3) continue;
                    const l1 = getColLid1(x, y);
                    if (l1 === 9 || l1 === 98) {
                        setColVoxels(x, y, stonePaveCol);
                    }
                }
            }

            // Authentic GTA 6 / Leonida State 3D East Coast Beachfront Structure:
            // 1) North Beach Coastal Dunes East of the North Beach Road (x = 458..476, y = 46..71):
            //    - x = 458: Stone sidewalk along the North Beach avenue (x = 456..457)
            //    - x = 459..463: Lush coastal sand dune greenery belt (grassColVoxels, lid 10)
            //    - x = 464..476: Open golden Atlantic beach sand (sandColVoxels, lid 98)
            for (let y = 46; y <= 71; y++) {
                setColVoxels(458, y, stonePaveCol);
                const isNorthWalkover = (y === 54 || y === 55);
                for (let x = 459; x <= 463; x++) {
                    setColVoxels(x, y, isNorthWalkover ? sandColVoxels : grassColVoxels);
                }
                for (let x = 464; x <= 478; x++) {
                    if (getColLid1(x, y) !== 41) {
                        setColVoxels(x, y, sandColVoxels);
                    }
                }
            }

            // 2) Ocean Drive Promenade + Wide Lummus Park + Winding Sand Trail + Vegetated Coastal Dune Belt + Open Vice Beach (y = 76..362):
            //    Matches the official GTA 6 / Leonida State 3D South Beach layout:
            //    - x = 448: Clean stone/concrete Ocean Drive East Promenade sidewalk
            //    - x = 449 .. (trailW - 1): Wide Lummus Park green tropical lawn (~5-6 tiles wide, lid 10)
            //    - x = trailW .. (trailW + 1): Winding 2-tile-wide sandy beach trail meandering North-South (lid 98)
            //    - x = (trailW + 2) .. duneE: Second wide green belt — Vegetated Coastal Sand Dune Ridge (~5-7 tiles wide, lid 10)
            //    - x = (duneE + 1) .. (waterX - 1): Wide open golden Vice Beach sand (lid 98) down to the Atlantic surf!
            for (let y = 76; y <= 362; y++) {
                // Preserve Cape Leonida Lighthouse Plaza (y = 132..136) and Vice Beach Pier Boardwalk (y = 193..196)
                if ((y >= 132 && y <= 136) || (y >= 193 && y <= 196)) {
                    setColVoxels(448, y, stonePaveCol);
                    continue;
                }
                let waterX = 500;
                for (let wx = 448; wx < 505; wx++) {
                    if (getColLid1(wx, y) === 41 || getColGt(wx, y) === GROUND_TYPE.WATER) {
                        waterX = wx;
                        break;
                    }
                }
                setColVoxels(448, y, stonePaveCol);

                const rawTrailW = Math.round(454.5 + Math.sin(y * 0.075) * 1.15 + Math.cos(y * 0.038 + 0.8) * 0.65);
                const rawDuneE  = Math.round(462.4 + Math.sin(y * 0.065 + 1.4) * 1.25 + Math.cos(y * 0.11) * 0.65);
                const duneE     = Math.min(rawDuneE, waterX - 9);
                const trailW    = Math.min(rawTrailW, duneE - 4);
                const trailE    = trailW + 1;
                // Sparse 2-tile-wide sandy beach walkovers connecting Ocean Drive through Lummus Park & the Dunes to Vice Beach
                const isWalkover = (
                    y === 96 || y === 97 ||
                    y === 162 || y === 163 ||
                    y === 232 || y === 233 ||
                    y === 276 || y === 277 ||
                    y === 318 || y === 319
                );

                if (duneE >= 457) {
                    for (let x = 449; x < waterX; x++) {
                        if (x < trailW) {
                            setColVoxels(x, y, isWalkover ? sandColVoxels : grassColVoxels);
                        } else if (x <= trailE) {
                            setColVoxels(x, y, sandColVoxels);
                        } else if (x <= duneE) {
                            setColVoxels(x, y, isWalkover ? sandColVoxels : grassColVoxels);
                        } else {
                            setColVoxels(x, y, sandColVoxels);
                        }
                    }
                } else {
                    // South Pointe tip taper (y = 346..362) where the Atlantic shoreline curves West
                    const southParkE = Math.max(450, Math.min(453, waterX - 6));
                    for (let x = 449; x < waterX; x++) {
                        if (x <= southParkE) {
                            setColVoxels(x, y, isWalkover ? sandColVoxels : grassColVoxels);
                        } else {
                            setColVoxels(x, y, sandColVoxels);
                        }
                    }
                }
            }
        }

        // Global 1-Tile Pinched Grass Sliver / Spur Cleanup Pass:
        // Because the curved-lawn SDF shader (animType 30.0) rounds grass edges by ~0.45 tiles inward from each bordering
        // pavement/sand side, any 1-tile-thick grass strip (sandwiched between N&S or W&E non-grass ground) gets pinched into
        // a razor-thin green line. Clean up any 1-tile-thick ground grass spurs so all lawns are at least 2 tiles wide.
        const isGroundPaveOrSand = (x, y) => {
            if (this.voxelGrid[(2 * MAP_ROWS + y) * MAP_COLS + x] !== 0) return false;
            const blk = this.blocksData[this.voxelGrid[(1 * MAP_ROWS + y) * MAP_COLS + x]];
            return Boolean(blk && (blk.lid === 8 || blk.lid === 9 || blk.lid === 69 || (blk.lid >= 98 && blk.lid <= 101)));
        };
        for (let pass = 0; pass < 4; pass++) {
            const toClean = [];
            for (let y = 2; y < MAP_ROWS - 2; y++) {
                for (let x = 2; x < MAP_COLS - 2; x++) {
                    if (this.voxelGrid[(2 * MAP_ROWS + y) * MAP_COLS + x] !== 0) continue;
                    const blk = this.blocksData[this.voxelGrid[(1 * MAP_ROWS + y) * MAP_COLS + x]];
                    if (!blk || blk.lid !== 10) continue;
                    const pW = isGroundPaveOrSand(x - 1, y);
                    const pE = isGroundPaveOrSand(x + 1, y);
                    const pN = isGroundPaveOrSand(x, y - 1);
                    const pS = isGroundPaveOrSand(x, y + 1);
                    if ((pW && pE) || (pN && pS)) {
                        const srcX = pW ? (x - 1) : (pE ? (x + 1) : x);
                        const srcY = pW || pE ? y : (pN ? (y - 1) : (y + 1));
                        toClean.push([x, y, srcX, srcY]);
                    }
                }
            }
            if (toClean.length === 0) break;
            for (const [x, y, srcX, srcY] of toClean) {
                const srcBlk = this.blocksData[this.voxelGrid[(1 * MAP_ROWS + srcY) * MAP_COLS + srcX]];
                const useCoralFallback = srcBlk && srcBlk.lid === 69;
                for (let z = 0; z < MAP_LAYERS; z++) {
                    this.voxelGrid[(z * MAP_ROWS + y) * MAP_COLS + x] = useCoralFallback
                        ? this.voxelGrid[(z * MAP_ROWS + 286) * MAP_COLS + 448]
                        : this.voxelGrid[(z * MAP_ROWS + srcY) * MAP_COLS + srcX];
                }
            }
        }

        // Seamless GTA 2 Road Continuity Pass: record original intersection stop-line blocks (lid 24)
        // in stopLineMask, then replace disruptive barcode crosswalk blocks with their adjacent continuous lane block (lid 1, 80, or 74)
        // so curbs, yellow edge lines & lane dividers run unbroken to every junction while Traffic AI still knows every stop line!
        this.stopLineMask = new Uint8Array(MAP_ROWS * MAP_COLS);
        for (let tilez = 0; tilez < MAP_LAYERS; tilez++) {
            const zOff = tilez * MAP_ROWS;
            for (let tiley = 2; tiley < MAP_ROWS - 2; tiley++) {
                for (let tilex = 2; tilex < MAP_COLS - 2; tilex++) {
                    const gIdx = (zOff + tiley) * MAP_COLS + tilex;
                    const blkIdx = this.voxelGrid[gIdx];
                    const blk = this.blocksData[blkIdx];
                    if (!blk || blk.lid !== 24) continue;
                    if (tilez === 1) {
                        this.stopLineMask[tiley * MAP_COLS + tilex] = 1;
                    }
                    const candidates = (blk.lidRotation === 1 || blk.lidRotation === 3)
                        ? [[tilex - 1, tiley], [tilex + 1, tiley], [tilex - 2, tiley], [tilex + 2, tiley]]
                        : [[tilex, tiley - 1], [tilex, tiley + 1], [tilex, tiley - 2], [tilex, tiley + 2]];
                    for (const [nx, ny] of candidates) {
                        const nIdx = this.voxelGrid[(zOff + ny) * MAP_COLS + nx];
                        const nBlk = this.blocksData[nIdx];
                        if (nBlk && (nBlk.lid === 1 || nBlk.lid === 80 || nBlk.lid === 74)) {
                            this.voxelGrid[gIdx] = nIdx;
                            break;
                        }
                    }
                }
            }
        }
        for (let si = 0; si < preservedStopLines.length; si++) {
            const [sx, sy] = preservedStopLines[si];
            this.stopLineMask[sy * MAP_COLS + sx] = 1;
        }

        // Miami Art Deco Rooftop Pool & Glass Skylight Atrium Pass:
        // Enriches penthouse & hotel roof tiles (lid 46, 48, 51) with centerpiece Turquoise Rooftop Pools (lid 35)
        // and 3ds Max Glass Skylight Atriums (lid 31) while preserving 100% of their 3D side walls (w, e, n, s)!
        const roofVariantCache = new Map();
        const getRoofVariantIdx = (origIdx, newLid, newRemap = 0) => {
            const key = `${origIdx}_${newLid}_${newRemap}`;
            if (roofVariantCache.has(key)) return roofVariantCache.get(key);
            const src = this.blocksData[origIdx];
            const clone = {
                ...src,
                lid: newLid,
                remap: newRemap,
                faces: [src.w, src.e, src.n, src.s, newLid]
            };
            const nextIdx = this.blocksData.length;
            this.blocksData.push(clone);
            roofVariantCache.set(key, nextIdx);
            return nextIdx;
        };

        const dixonY0 = MAP_Y_256[144];
        const dixonX0 = MAP_X_256[210];
        const oceanPentMinX = MAP_X_256[198];
        const oceanPentMaxX = MAP_X_256[212];

        this.rooftopParties = [];
        for (let tilez = 2; tilez < MAP_LAYERS; tilez++) {
            const zOff = tilez * MAP_ROWS;
            for (let tiley = 3; tiley < MAP_ROWS - 3; tiley++) {
                for (let tilex = 3; tilex < MAP_COLS - 3; tilex++) {
                    const gIdx = (zOff + tiley) * MAP_COLS + tilex;
                    const blkIdx = this.voxelGrid[gIdx];
                    const blk = this.blocksData[blkIdx];
                    if (!blk || blk.groundType !== GROUND_TYPE.BUILDING || (blk.lid !== 46 && blk.lid !== 48 && blk.lid !== 51)) {
                        continue;
                    }
                    // Ensure this is the top roof surface of this column
                    if (tilez + 1 < MAP_LAYERS) {
                        const aboveBlk = this.blocksData[this.voxelGrid[((tilez + 1) * MAP_ROWS + tiley) * MAP_COLS + tilex]];
                        if (aboveBlk && aboveBlk.groundType !== GROUND_TYPE.AIR) continue;
                    }
                    const nBlk = this.blocksData[this.voxelGrid[(zOff + tiley - 1) * MAP_COLS + tilex]];
                    const sBlk = this.blocksData[this.voxelGrid[(zOff + tiley + 1) * MAP_COLS + tilex]];
                    const wBlk = this.blocksData[this.voxelGrid[(zOff + tiley) * MAP_COLS + (tilex - 1)]];
                    const eBlk = this.blocksData[this.voxelGrid[(zOff + tiley) * MAP_COLS + (tilex + 1)]];
                    const hasNSRoof = nBlk && nBlk.lid > 0 && nBlk.lid !== 22 && sBlk && sBlk.lid > 0 && sBlk.lid !== 22;
                    const hasEWRoof = wBlk && wBlk.lid > 0 && wBlk.lid !== 22 && eBlk && eBlk.lid > 0 && eBlk.lid !== 22;
                    if (!hasNSRoof || !hasEWRoof) continue;
                    // Keep Leonida Penitentiary rooftop helipad deck (c=60..64, r=88..93) and Vice City Mambas Stadium grandstands (c=179..197, r=164..180) clear of pools/skylights
                    if (tilex >= 60 && tilex <= 64 && tiley >= 88 && tiley <= 93) continue;
                    if (tilex >= 179 && tilex <= 197 && tiley >= 164 && tiley <= 180) continue;

                    const isHotelDixonCenter = (tiley === dixonY0 && tilex === dixonX0);
                    const isOceanDrivePenthouse = (tilex >= oceanPentMinX && tilex <= oceanPentMaxX && tilez >= 4);
                    // Enforce at least 18 tiles minimum spacing between any two rooftop pools so a building never has multiple pools!
                    const tooCloseToExistingPool = this.rooftopParties.some(
                        (rp) => Math.hypot(rp.x / TILE_SIZE - (tilex + 0.5), rp.y / TILE_SIZE - (tiley + 0.5)) < 18.0
                    );

                    if (isHotelDixonCenter && !tooCloseToExistingPool) {
                        this.voxelGrid[gIdx] = getRoofVariantIdx(blkIdx, 35, blk.remap);
                        this.rooftopParties.push({
                            x: (tilex + 0.5) * TILE_SIZE,
                            y: (tiley + 0.5) * TILE_SIZE,
                            z: tilez + 1.0,
                            isHotelDixon: true,
                            seed: tilex * 13 + tiley * 7
                        });
                    } else if (!tooCloseToExistingPool && (isOceanDrivePenthouse ? ((tilex * 7 + tiley * 13) % 11 === 0) : ((tilex * 11 + tiley * 17) % 29 === 0))) {
                        this.voxelGrid[gIdx] = getRoofVariantIdx(blkIdx, 35, blk.remap);
                        this.rooftopParties.push({
                            x: (tilex + 0.5) * TILE_SIZE,
                            y: (tiley + 0.5) * TILE_SIZE,
                            z: tilez + 1.0,
                            isHotelDixon: false,
                            seed: tilex * 13 + tiley * 7
                        });
                    } else if ((tilex * 5 + tiley * 9) % 19 === 0) {
                        // Occasional glass skylight atrium (lid 31) without any pool or float
                        this.voxelGrid[gIdx] = getRoofVariantIdx(blkIdx, 31, blk.remap);
                    }
                }
            }
        }

        this.cmpLoaded = true;

        // Build 2D surface lookup table & tree planter list (Lid 69)
        this.mapStyle = this.mapStyle || "VICE";
        this.coastalSandMask = new Uint8Array(MAP_ROWS * MAP_COLS);
        this.trees = [];
        this.vicePalms = [];
        this.beachUmbrellas = [];

        for (let r = 0; r < MAP_ROWS; r++) {
            for (let c = 0; c < MAP_COLS; c++) {
                let surfZ = 1;
                let surfGt = GROUND_TYPE.WATER;
                for (let z = MAP_LAYERS - 1; z >= 0; z--) {
                    const blk = this.getBlockInfo(c, r, z);
                    if (blk.groundType !== GROUND_TYPE.AIR) {
                        surfZ = z;
                        surfGt = blk.groundType;
                        break;
                    }
                }
                this.surfaceLayer[r * MAP_COLS + c] = surfZ;
                this.surfaceGround[r * MAP_COLS + c] = surfGt;

                // Open ground tiles store their visible lid at z = 1 and their navigation groundType at z = 2 (with lid = 0)
                const isInsidePrisonOrAirport = (c >= 55 && c <= 69 && r >= 75 && r <= 147) || (c >= 64 && c <= 166 && r >= 299 && r <= 369) || (c >= 179 && c <= 197 && r >= 164 && r <= 180) || (c >= 458 && c <= 481 && r >= 21 && r <= 45) || (c >= 26 && c <= 87 && r >= 149 && r <= 200) || (c >= 328 && c <= 362 && r >= 299 && r <= 337) || (c >= 55 && c <= 85 && r >= 202 && r <= 262);
                const blkZ1 = this.getBlockInfo(c, r, 1);
                const blkZ2 = this.getBlockInfo(c, r, 2);
                if (blkZ1 && blkZ1.lid === 69) {
                    // Always replace NYC.CMP flat 2D circular sidewalk planter tile (lid 69) with clean sidewalk stone paver (lid 8 or lid 9)
                    // so no orphan flat green circle is ever baked into a sidewalk tile when trees are filtered around houses/parking!
                    const gIdx1 = (1 * MAP_ROWS + r) * MAP_COLS + c;
                    const origIdx1 = this.voxelGrid[gIdx1];
                    let targetPaverLid = 8;
                    const nCoords = [[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]];
                    for (let ni = 0; ni < nCoords.length; ni++) {
                        const nb = this.getBlockInfo(nCoords[ni][0], nCoords[ni][1], 1);
                        if (nb && (nb.lid === 8 || nb.lid === 9)) {
                            targetPaverLid = nb.lid;
                            break;
                        }
                    }
                    this.voxelGrid[gIdx1] = getRoofVariantIdx(origIdx1, targetPaverLid, blkZ1.remap || 0);

                    const planterHash = (((c * 92837111) ^ (r * 689287499) ^ ((c * r) * 283927)) >>> 0) % 100;
                    const planterX = (c + 0.5) * TILE_SIZE;
                    const planterY = (r + 0.5) * TILE_SIZE;
                    const tooCloseTree = this.trees.some(tr => Math.hypot(tr.x - planterX, tr.y - planterY) < 96.0);
                    const keepPlanter = !isInsidePrisonOrAirport && !tooCloseTree && surfZ <= 2 && (!blkZ2 || blkZ2.lid === 0) && surfGt === GROUND_TYPE.PAWEMENT && (planterHash < 28);
                    if (keepPlanter) {
                        this.trees.push({ x: planterX, y: planterY, z: 2.0, scale: 1.0 });
                    }
                }
            }
        }

        // --- 3D ELEVATED OVERWATER BRIDGES & SMOOTH APPROACH RAMPS ---
        // Detect all overwater road/sidewalk bridge spans (`bridgeMask`: 1 = E-W bridge over N-S water, 2 = N-S bridge over E-W water)
        // and 2-tile sloped approach ramps (`bridgeRampMask`) at each land abutment, with per-tile corner heights (`+0.36` blocks = 2.36z).
        const totalMapCells = MAP_ROWS * MAP_COLS;
        this.bridgeMask = new Uint8Array(totalMapCells);
        this.bridgeRampMask = new Uint8Array(totalMapCells);
        this.bridgeCornerNW = new Float32Array(totalMapCells);
        this.bridgeCornerNE = new Float32Array(totalMapCells);
        this.bridgeCornerSW = new Float32Array(totalMapCells);
        this.bridgeCornerSE = new Float32Array(totalMapCells);
        const BRIDGE_ELEV = 0.36;

        const isWaterTileRC = (cc, rr) => {
            if (cc < 0 || cc >= MAP_COLS || rr < 0 || rr >= MAP_ROWS) return false;
            return this.surfaceGround[rr * MAP_COLS + cc] === GROUND_TYPE.WATER;
        };
        const isRoadTileRC = (cc, rr) => {
            if (cc < 0 || cc >= MAP_COLS || rr < 0 || rr >= MAP_ROWS) return false;
            const ii = rr * MAP_COLS + cc;
            return this.surfaceLayer[ii] <= 2 && this.surfaceGround[ii] === GROUND_TYPE.ROAD;
        };
        const isDeckCandidateRC = (cc, rr) => isRoadTileRC(cc, rr);

        // 1A) E-W bridges spanning over N-S water channels (water above AND below within 1..5 road tiles)
        for (let r = 2; r < MAP_ROWS - 2; r++) {
            for (let c = 2; c < MAP_COLS - 2; c++) {
                if (!isRoadTileRC(c, r)) continue;
                let topWater = false;
                let topCrossRoad = false;
                for (let dr = 1; dr <= 5; dr++) {
                    const rr = r - dr;
                    if (rr < 0) break;
                    if (isWaterTileRC(c, rr)) { topWater = true; break; }
                    if (!isRoadTileRC(c, rr)) break;
                    if (dr === 5) topCrossRoad = true;
                }
                if (!topWater || topCrossRoad) continue;
                let botWater = false;
                let botCrossRoad = false;
                for (let dr = 1; dr <= 5; dr++) {
                    const rr = r + dr;
                    if (rr >= MAP_ROWS) break;
                    if (isWaterTileRC(c, rr)) { botWater = true; break; }
                    if (!isRoadTileRC(c, rr)) break;
                    if (dr === 5) botCrossRoad = true;
                }
                if (topWater && botWater && !botCrossRoad) {
                    this.bridgeMask[r * MAP_COLS + c] = 1;
                }
            }
        }

        // 1B) N-S bridges spanning over E-W water channels (water left AND right within 1..5 road tiles)
        for (let r = 2; r < MAP_ROWS - 2; r++) {
            for (let c = 2; c < MAP_COLS - 2; c++) {
                const idx = r * MAP_COLS + c;
                if (this.bridgeMask[idx] !== 0 || !isRoadTileRC(c, r)) continue;
                let leftWater = false;
                let leftCrossRoad = false;
                for (let dc = 1; dc <= 5; dc++) {
                    const cc = c - dc;
                    if (cc < 0) break;
                    if (isWaterTileRC(cc, r)) { leftWater = true; break; }
                    if (!isRoadTileRC(cc, r)) break;
                    if (dc === 5) leftCrossRoad = true;
                }
                if (!leftWater || leftCrossRoad) continue;
                let rightWater = false;
                let rightCrossRoad = false;
                for (let dc = 1; dc <= 5; dc++) {
                    const cc = c + dc;
                    if (cc >= MAP_COLS) break;
                    if (isWaterTileRC(cc, r)) { rightWater = true; break; }
                    if (!isRoadTileRC(cc, r)) break;
                    if (dc === 5) rightCrossRoad = true;
                }
                if (leftWater && rightWater && !rightCrossRoad) {
                    this.bridgeMask[idx] = 2;
                }
            }
        }

        // Prune isolated 1-tile false positives AND ensure cross-street T-junctions/intersections stay at ground level (bridgeMask = 0)
        for (let pass = 0; pass < 2; pass++) {
            for (let r = 2; r < MAP_ROWS - 2; r++) {
                for (let c = 2; c < MAP_COLS - 2; c++) {
                    const idx = r * MAP_COLS + c;
                    const bm = this.bridgeMask[idx];
                    if (bm === 1) {
                        const hasEW = this.bridgeMask[idx - 1] === 1 || this.bridgeMask[idx + 1] === 1;
                        if (!hasEW) this.bridgeMask[idx] = 0;
                    } else if (bm === 2) {
                        const hasNS = this.bridgeMask[(r - 1) * MAP_COLS + c] === 2 || this.bridgeMask[(r + 1) * MAP_COLS + c] === 2;
                        if (!hasNS) this.bridgeMask[idx] = 0;
                    }
                }
            }
        }

        // Helper: check if an E-W road column `cc` at row `rr` is part of a N-S cross-street intersection
        // (i.e. has ROAD tiles extending North or South beyond the E-W highway band)
        const isEWCrossStreetJunction = (cc, rr) => {
            let rTop = rr;
            while (rTop > 1 && isRoadTileRC(cc, rTop - 1) && (rr - (rTop - 1)) <= 4) rTop--;
            let rBot = rr;
            while (rBot < MAP_ROWS - 2 && isRoadTileRC(cc, rBot + 1) && ((rBot + 1) - rr) <= 4) rBot++;
            return isRoadTileRC(cc, rTop - 1) || isRoadTileRC(cc, rBot + 1) || (rBot - rTop + 1) > 4;
        };
        // Helper: check if a N-S road row `rr` at col `cc` is part of an E-W cross-street intersection
        const isNSCrossStreetJunction = (cc, rr) => {
            let cLeft = cc;
            while (cLeft > 1 && isRoadTileRC(cLeft - 1, rr) && (cc - (cLeft - 1)) <= 4) cLeft--;
            let cRight = cc;
            while (cRight < MAP_COLS - 2 && isRoadTileRC(cRight + 1, rr) && ((cRight + 1) - cc) <= 4) cRight++;
            return isRoadTileRC(cLeft - 1, rr) || isRoadTileRC(cRight + 1, rr) || (cRight - cLeft + 1) > 4;
        };

        // Pre-pass: If the land abutment immediately adjacent to a bridge end is a perpendicular cross-street
        // (e.g. MacArthur Causeway c=328 meeting West Port Road c=329..330), convert the last 2 bridge tiles
        // BEFORE the cross-street into the sloped approach ramp so the cross-street intersection stays 100% flat!
        const ewRetreatCols = [];
        for (let r = 2; r < MAP_ROWS - 2; r++) {
            for (let c = 2; c < MAP_COLS - 2; c++) {
                const idx = r * MAP_COLS + c;
                if (this.bridgeMask[idx] !== 1) continue;
                // West end of E-W bridge meeting a N-S cross-street at c-1
                if (this.bridgeMask[idx - 1] === 0 && isRoadTileRC(c - 1, r) && isEWCrossStreetJunction(c - 1, r)) {
                    ewRetreatCols.push({ c, r, dir: -1 });
                }
                // East end of E-W bridge meeting a N-S cross-street at c+1
                if (this.bridgeMask[idx + 1] === 0 && isRoadTileRC(c + 1, r) && isEWCrossStreetJunction(c + 1, r)) {
                    ewRetreatCols.push({ c, r, dir: 1 });
                }
            }
        }
        for (const rt of ewRetreatCols) {
            const idxEdge = rt.r * MAP_COLS + rt.c;
            const idxInner = rt.r * MAP_COLS + (rt.c - rt.dir);
            this.bridgeMask[idxEdge] = 0;
            if (this.bridgeMask[idxInner] === 1) this.bridgeMask[idxInner] = 0;
        }
        const nsRetreatRows = [];
        for (let r = 2; r < MAP_ROWS - 2; r++) {
            for (let c = 2; c < MAP_COLS - 2; c++) {
                const idx = r * MAP_COLS + c;
                if (this.bridgeMask[idx] !== 2) continue;
                if (this.bridgeMask[(r - 1) * MAP_COLS + c] === 0 && isRoadTileRC(c, r - 1) && isNSCrossStreetJunction(c, r - 1)) {
                    nsRetreatRows.push({ c, r, dir: -1 });
                }
                if (this.bridgeMask[(r + 1) * MAP_COLS + c] === 0 && isRoadTileRC(c, r + 1) && isNSCrossStreetJunction(c, r + 1)) {
                    nsRetreatRows.push({ c, r, dir: 1 });
                }
            }
        }
        for (const rt of nsRetreatRows) {
            const idxEdge = rt.r * MAP_COLS + rt.c;
            const idxInner = (rt.r - rt.dir) * MAP_COLS + rt.c;
            this.bridgeMask[idxEdge] = 0;
            if (this.bridgeMask[idxInner] === 2) this.bridgeMask[idxInner] = 0;
        }

        // Set full bridge elevation (+0.36) on all overwater bridge deck tiles
        for (let i = 0; i < totalMapCells; i++) {
            if (this.bridgeMask[i] > 0) {
                this.bridgeCornerNW[i] = BRIDGE_ELEV;
                this.bridgeCornerNE[i] = BRIDGE_ELEV;
                this.bridgeCornerSW[i] = BRIDGE_ELEV;
                this.bridgeCornerSE[i] = BRIDGE_ELEV;
            }
        }

        // 2A) Build smooth 1-to-2-tile E-W approach ramps at the West & East ends of every E-W bridge
        //     (Never placing ramp tiles inside a perpendicular N-S cross-street intersection!)
        for (let r = 2; r < MAP_ROWS - 2; r++) {
            for (let c = 2; c < MAP_COLS - 2; c++) {
                const idx = r * MAP_COLS + c;
                if (this.bridgeMask[idx] !== 1) continue;
                // West abutment (c-1 is non-junction road deck candidate)
                if (this.bridgeMask[idx - 1] === 0 && isDeckCandidateRC(c - 1, r) && !isEWCrossStreetJunction(c - 1, r)) {
                    const idx1 = idx - 1;
                    const idx2 = idx - 2;
                    const canTwoTile = c >= 3 && this.bridgeMask[idx2] === 0 && isDeckCandidateRC(c - 2, r) && !isEWCrossStreetJunction(c - 2, r);
                    this.bridgeRampMask[idx1] = 1;
                    if (canTwoTile) {
                        this.bridgeRampMask[idx2] = 1;
                        this.bridgeCornerNW[idx2] = Math.max(this.bridgeCornerNW[idx2], 0.0);
                        this.bridgeCornerSW[idx2] = Math.max(this.bridgeCornerSW[idx2], 0.0);
                        this.bridgeCornerNE[idx2] = Math.max(this.bridgeCornerNE[idx2], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerSE[idx2] = Math.max(this.bridgeCornerSE[idx2], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerNW[idx1] = Math.max(this.bridgeCornerNW[idx1], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerSW[idx1] = Math.max(this.bridgeCornerSW[idx1], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerNE[idx1] = Math.max(this.bridgeCornerNE[idx1], BRIDGE_ELEV);
                        this.bridgeCornerSE[idx1] = Math.max(this.bridgeCornerSE[idx1], BRIDGE_ELEV);
                    } else {
                        this.bridgeCornerNW[idx1] = Math.max(this.bridgeCornerNW[idx1], 0.0);
                        this.bridgeCornerSW[idx1] = Math.max(this.bridgeCornerSW[idx1], 0.0);
                        this.bridgeCornerNE[idx1] = Math.max(this.bridgeCornerNE[idx1], BRIDGE_ELEV);
                        this.bridgeCornerSE[idx1] = Math.max(this.bridgeCornerSE[idx1], BRIDGE_ELEV);
                    }
                }
                // East abutment (c+1 is non-junction road deck candidate)
                if (this.bridgeMask[idx + 1] === 0 && isDeckCandidateRC(c + 1, r) && !isEWCrossStreetJunction(c + 1, r)) {
                    const idx1 = idx + 1;
                    const idx2 = idx + 2;
                    const canTwoTile = c <= MAP_COLS - 4 && this.bridgeMask[idx2] === 0 && isDeckCandidateRC(c + 2, r) && !isEWCrossStreetJunction(c + 2, r);
                    this.bridgeRampMask[idx1] = 1;
                    if (canTwoTile) {
                        this.bridgeRampMask[idx2] = 1;
                        this.bridgeCornerNW[idx1] = Math.max(this.bridgeCornerNW[idx1], BRIDGE_ELEV);
                        this.bridgeCornerSW[idx1] = Math.max(this.bridgeCornerSW[idx1], BRIDGE_ELEV);
                        this.bridgeCornerNE[idx1] = Math.max(this.bridgeCornerNE[idx1], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerSE[idx1] = Math.max(this.bridgeCornerSE[idx1], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerNW[idx2] = Math.max(this.bridgeCornerNW[idx2], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerSW[idx2] = Math.max(this.bridgeCornerSW[idx2], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerNE[idx2] = Math.max(this.bridgeCornerNE[idx2], 0.0);
                        this.bridgeCornerSE[idx2] = Math.max(this.bridgeCornerSE[idx2], 0.0);
                    } else {
                        this.bridgeCornerNW[idx1] = Math.max(this.bridgeCornerNW[idx1], BRIDGE_ELEV);
                        this.bridgeCornerSW[idx1] = Math.max(this.bridgeCornerSW[idx1], BRIDGE_ELEV);
                        this.bridgeCornerNE[idx1] = Math.max(this.bridgeCornerNE[idx1], 0.0);
                        this.bridgeCornerSE[idx1] = Math.max(this.bridgeCornerSE[idx1], 0.0);
                    }
                }
            }
        }

        // 2B) Build smooth 1-to-2-tile N-S approach ramps at the North & South ends of every N-S bridge
        //     (Never placing ramp tiles inside a perpendicular E-W cross-street intersection!)
        for (let r = 2; r < MAP_ROWS - 2; r++) {
            for (let c = 2; c < MAP_COLS - 2; c++) {
                const idx = r * MAP_COLS + c;
                if (this.bridgeMask[idx] !== 2) continue;
                // North abutment (r-1 is non-junction road deck candidate)
                const idxN1 = (r - 1) * MAP_COLS + c;
                if (this.bridgeMask[idxN1] === 0 && isDeckCandidateRC(c, r - 1) && !isNSCrossStreetJunction(c, r - 1)) {
                    const idxN2 = (r - 2) * MAP_COLS + c;
                    const canTwoTile = r >= 3 && this.bridgeMask[idxN2] === 0 && isDeckCandidateRC(c, r - 2) && !isNSCrossStreetJunction(c, r - 2);
                    this.bridgeRampMask[idxN1] = 2;
                    if (canTwoTile) {
                        this.bridgeRampMask[idxN2] = 2;
                        this.bridgeCornerNW[idxN2] = Math.max(this.bridgeCornerNW[idxN2], 0.0);
                        this.bridgeCornerNE[idxN2] = Math.max(this.bridgeCornerNE[idxN2], 0.0);
                        this.bridgeCornerSW[idxN2] = Math.max(this.bridgeCornerSW[idxN2], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerSE[idxN2] = Math.max(this.bridgeCornerSE[idxN2], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerNW[idxN1] = Math.max(this.bridgeCornerNW[idxN1], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerNE[idxN1] = Math.max(this.bridgeCornerNE[idxN1], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerSW[idxN1] = Math.max(this.bridgeCornerSW[idxN1], BRIDGE_ELEV);
                        this.bridgeCornerSE[idxN1] = Math.max(this.bridgeCornerSE[idxN1], BRIDGE_ELEV);
                    } else {
                        this.bridgeCornerNW[idxN1] = Math.max(this.bridgeCornerNW[idxN1], 0.0);
                        this.bridgeCornerNE[idxN1] = Math.max(this.bridgeCornerNE[idxN1], 0.0);
                        this.bridgeCornerSW[idxN1] = Math.max(this.bridgeCornerSW[idxN1], BRIDGE_ELEV);
                        this.bridgeCornerSE[idxN1] = Math.max(this.bridgeCornerSE[idxN1], BRIDGE_ELEV);
                    }
                }
                // South abutment (r+1 is non-junction road deck candidate)
                const idxS1 = (r + 1) * MAP_COLS + c;
                if (this.bridgeMask[idxS1] === 0 && isDeckCandidateRC(c, r + 1) && !isNSCrossStreetJunction(c, r + 1)) {
                    const idxS2 = (r + 2) * MAP_COLS + c;
                    const canTwoTile = r <= MAP_ROWS - 4 && this.bridgeMask[idxS2] === 0 && isDeckCandidateRC(c, r + 2) && !isNSCrossStreetJunction(c, r + 2);
                    this.bridgeRampMask[idxS1] = 2;
                    if (canTwoTile) {
                        this.bridgeRampMask[idxS2] = 2;
                        this.bridgeCornerNW[idxS1] = Math.max(this.bridgeCornerNW[idxS1], BRIDGE_ELEV);
                        this.bridgeCornerNE[idxS1] = Math.max(this.bridgeCornerNE[idxS1], BRIDGE_ELEV);
                        this.bridgeCornerSW[idxS1] = Math.max(this.bridgeCornerSW[idxS1], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerSE[idxS1] = Math.max(this.bridgeCornerSE[idxS1], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerNW[idxS2] = Math.max(this.bridgeCornerNW[idxS2], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerNE[idxS2] = Math.max(this.bridgeCornerNE[idxS2], BRIDGE_ELEV * 0.5);
                        this.bridgeCornerSW[idxS2] = Math.max(this.bridgeCornerSW[idxS2], 0.0);
                        this.bridgeCornerSE[idxS2] = Math.max(this.bridgeCornerSE[idxS2], 0.0);
                    } else {
                        this.bridgeCornerNW[idxS1] = Math.max(this.bridgeCornerNW[idxS1], BRIDGE_ELEV);
                        this.bridgeCornerNE[idxS1] = Math.max(this.bridgeCornerNE[idxS1], BRIDGE_ELEV);
                        this.bridgeCornerSW[idxS1] = Math.max(this.bridgeCornerSW[idxS1], 0.0);
                        this.bridgeCornerSE[idxS1] = Math.max(this.bridgeCornerSE[idxS1], 0.0);
                    }
                }
            }
        }

        // Remove any first-pass planter trees that landed on a bridge or bridge ramp
        this.trees = this.trees.filter((tr) => {
            const tc = Math.floor(tr.x / TILE_SIZE);
            const trw = Math.floor(tr.y / TILE_SIZE);
            if (tc < 0 || tc >= MAP_COLS || trw < 0 || trw >= MAP_ROWS) return true;
            const tidx = trw * MAP_COLS + tc;
            return this.bridgeMask[tidx] === 0 && this.bridgeRampMask[tidx] === 0;
        });

        // Second pass: Identify true sand tiles (lid 98..101) & place Vice City / GTA 6 Leonida diverse flora
        // (20 cohesive natural-green species: palm_tree, coconut_palm_cluster, sabal_palmetto, areca_palm_clump,
        //  fan_palm, subtropical_mahogany, banyan_tree, live_oak, weeping_willow_moss, swamp_cypress, slash_pine,
        //  mangrove, banana_tree, monstera_fern, coastal_palmetto_bush, dune_panicgrass, sea_grape,
        //  tropical_shrub, sawgrass_clump, cattail_reeds) coherently distributed across the map's biomes.
        const isSolidTrunkFloraKind = (k) => (
            k === "palm_tree" ||
            k === "coconut_palm_cluster" ||
            k === "sabal_palmetto" ||
            k === "subtropical_mahogany" ||
            k === "banyan_tree" ||
            k === "live_oak" ||
            k === "weeping_willow_moss" ||
            k === "swamp_cypress" ||
            k === "slash_pine"
        );
        this.isSolidTrunkFloraKind = isSolidTrunkFloraKind;

        for (let r = 2; r < MAP_ROWS - 2; r++) {
            for (let c = 2; c < MAP_COLS - 2; c++) {
                const idx = r * MAP_COLS + c;
                const surfGt = this.surfaceGround[idx];
                const surfZ = this.surfaceLayer[idx];
                if (surfZ > 2) continue;
                if (surfGt !== GROUND_TYPE.PAWEMENT && surfGt !== GROUND_TYPE.FIELD && surfGt !== GROUND_TYPE.WATER) continue;

                const blkZ1 = this.getBlockInfo(c, r, 1);
                const blkZ2 = this.getBlockInfo(c, r, 2);
                if (!blkZ1 || (blkZ2 && blkZ2.lid !== 0)) continue;

                const isSandTile = (blkZ1.lid >= 98 && blkZ1.lid <= 101);
                if (isSandTile) {
                    this.coastalSandMask[idx] = 1;
                }

                // Never plant flora inside Leonida State Penitentiary, VCIA Airport active runways/tarmac, Vice City Mambas Stadium, SERA Space Center, Port Gellhorn Super-Speedway, or Vice Port / Port Gellhorn Industrial Docks
                if ((c >= 55 && c <= 69 && r >= 75 && r <= 147) || (c >= 64 && c <= 166 && r >= 299 && r <= 369) || (c >= 179 && c <= 197 && r >= 164 && r <= 180) || (c >= 458 && c <= 481 && r >= 21 && r <= 45) || (c >= 26 && c <= 87 && r >= 149 && r <= 200) || (c >= 328 && c <= 362 && r >= 299 && r <= 337) || (c >= 55 && c <= 85 && r >= 202 && r <= 262)) {
                    continue;
                }

                let adjRoad = false;
                let nearLand = false;
                let nearWater = false;
                let nearSand = false;
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const ngt = this.surfaceGround[(r + dr) * MAP_COLS + (c + dc)];
                        if (ngt === GROUND_TYPE.ROAD) adjRoad = true;
                        if (ngt === GROUND_TYPE.PAWEMENT || ngt === GROUND_TYPE.FIELD) nearLand = true;
                        if (ngt === GROUND_TYPE.WATER) nearWater = true;
                        const nb1 = this.getBlockInfo(c + dc, r + dr, 1);
                        if (nb1 && nb1.lid >= 98 && nb1.lid <= 101) nearSand = true;
                    }
                }

                const hs1 = (((c * 73856093) ^ (r * 19349663)) >>> 0) % 10000 / 10000;
                const hs2 = (((c * 83492791) ^ (r * 2654435761)) >>> 0) % 10000 / 10000;
                const seed = Math.floor(hs1 * 10000);

                let chosenKind = null;
                let scaleMul = 1.0;
                let heightMul = 1.0;
                let posX = (c + 0.5 + (hs1 - 0.5) * 0.28) * TILE_SIZE;
                let posY = (r + 0.5 + (hs2 - 0.5) * 0.28) * TILE_SIZE;
                let plantZ = (surfGt === GROUND_TYPE.WATER) ? 1.0 : 2.0;

                // 1) Ocean Drive Iconic Palm Boulevard, Wide Lummus Park & Vegetated Coastal Dune Belt (c=443..464, r=46..365)
                // 100% RESTORED ORIGINAL BEACH FLORA (from v101_136):
                if (c >= 443 && c <= 464 && r >= 46 && r <= 365) {
                    const isWestSidewalk = (c === 443 && r >= 72);
                    const isEastCurbside = (c === 448 && r >= 76) || (c === 458 && r < 72);
                    const isParkOrDuneGrass = (c >= 449 && c <= 464) && (blkZ1.lid === 10);
                    const isDuneBelt = (c >= 456);
                    const isWindingTrailEdge = (c >= 453 && c <= 457) && (blkZ1.lid === 98) && ((r + c * 5) % 19 === 0);

                    if (isWestSidewalk && (r % 8 === 0)) {
                        chosenKind = "palm_tree";
                        posX = (c + 0.22 + (hs1 - 0.5) * 0.10) * TILE_SIZE;
                        scaleMul = 0.95 + hs1 * 0.30;
                        heightMul = 0.90 + hs2 * 0.55;
                    } else if (isEastCurbside && ((r + 4) % 8 === 0)) {
                        chosenKind = "palm_tree";
                        posX = (c + 0.78 + (hs1 - 0.5) * 0.10) * TILE_SIZE;
                        scaleMul = 1.02 + hs1 * 0.35;
                        heightMul = 0.95 + hs2 * 0.60;
                    } else if (isParkOrDuneGrass) {
                        // Organic palm clusters & coastal dune vegetation across both Lummus Park and the Coastal Dune Ridge
                        const clusterRoll = ((c * 19 + r * 31 + seed) % 10);
                        if (clusterRoll <= 3) {
                            chosenKind = "palm_tree";
                            posX = (c + 0.50 + (hs1 - 0.5) * 0.44) * TILE_SIZE;
                            posY = (r + 0.50 + (hs2 - 0.5) * 0.44) * TILE_SIZE;
                            scaleMul = 0.92 + hs1 * 0.40;
                            heightMul = 0.88 + hs2 * 0.65;
                        } else if (clusterRoll === 4) {
                            chosenKind = "fan_palm";
                            posX = (c + 0.50 + (hs1 - 0.5) * 0.42) * TILE_SIZE;
                            posY = (r + 0.50 + (hs2 - 0.5) * 0.42) * TILE_SIZE;
                            scaleMul = 0.90 + hs1 * 0.32;
                        } else if (clusterRoll === 5) {
                            chosenKind = isDuneBelt ? "sea_grape" : ((seed % 2 === 0) ? "tropical_shrub" : "bougainvillea_bush");
                            posX = (c + 0.50 + (hs1 - 0.5) * 0.40) * TILE_SIZE;
                            posY = (r + 0.50 + (hs2 - 0.5) * 0.40) * TILE_SIZE;
                            scaleMul = 0.90 + hs1 * 0.30;
                        }
                    } else if (isWindingTrailEdge) {
                        chosenKind = "palm_tree";
                        posX = (c + 0.50 + (hs1 - 0.5) * 0.35) * TILE_SIZE;
                        scaleMul = 0.90 + hs1 * 0.32;
                        heightMul = 0.88 + hs2 * 0.52;
                    }
                }
                // 2) Sidewalks & Tree Planters across Vice City (lid 69, or lid 8/9 adjacent to road — never inside boulevard parking bays or on bridges!)
                else if (
                    (blkZ1.lid === 69 || (blkZ1.lid === 8 && adjRoad)) &&
                    (surfGt === GROUND_TYPE.PAWEMENT || surfGt === GROUND_TYPE.FIELD) &&
                    c < 443 &&
                    (!this.boulevardParkingEsplanadeMask || !this.boulevardParkingEsplanadeMask[idx]) &&
                    (!this.bridgeMask || this.bridgeMask[idx] === 0) &&
                    (!this.bridgeRampMask || this.bridgeRampMask[idx] === 0)
                ) {
                    if (seed % 28 === 0) {
                        chosenKind = "palm_tree";
                        scaleMul = 0.88 + hs1 * 0.35;
                        heightMul = 0.80 + hs2 * 0.55;
                    } else if (seed % 28 === 1) {
                        chosenKind = "fan_palm";
                        scaleMul = 0.82 + hs1 * 0.30;
                    } else if (seed % 28 === 2) {
                        chosenKind = "bougainvillea_bush";
                        scaleMul = 0.85 + hs1 * 0.28;
                    }
                }
                // 3) Vice Beach Open Atlantic Sand (East of the Coastal Dune Ridge, c >= 465)
                // STRICT RULE: ZERO flora on open sunbathing sand (c >= 465)! Clean golden sand for beachgoers, volleyball & lifeguard towers!
                else if ((blkZ1.lid >= 98 && blkZ1.lid <= 101) || (blkZ1.lid >= 488 && blkZ1.lid <= 495) || (c >= 465 && c <= 500 && r <= 390)) {
                    // 100% pristine open golden sand for towels, beach umbrellas, volleyball & lifeguard towers!
                }
                // 4) Star Island Waterfront Mansions (c=330..360, r=162..184)
                else if (c >= 330 && c <= 360 && r >= 162 && r <= 184 && surfGt === GROUND_TYPE.FIELD && !adjRoad) {
                    if (seed % 8 === 0) { chosenKind = "banyan_tree"; scaleMul = 1.05 + hs1 * 0.45; heightMul = 1.1 + hs2 * 0.5; }
                    else if (seed % 8 === 1) { chosenKind = "bougainvillea_bush"; scaleMul = 0.95 + hs1 * 0.35; }
                    else if (seed % 8 === 2) { chosenKind = (seed % 16 === 2) ? "areca_palm_clump" : "tropical_shrub"; scaleMul = 0.90 + hs1 * 0.30; }
                    else if (seed % 8 === 3) { chosenKind = (seed % 24 === 3) ? "coconut_palm_cluster" : "palm_tree"; scaleMul = 0.90 + hs1 * 0.45; heightMul = 0.9 + hs2 * 0.7; }
                }
                // 5) Grassrivers / Everglades / Thrillbilly Mud Park (c=60..230, r=370..495)
                else if (c >= 60 && c <= 230 && r >= 370 && r <= 495) {
                    if (surfGt === GROUND_TYPE.WATER && nearLand) {
                        if (seed % 16 === 0) { chosenKind = (seed % 48 === 0) ? "cattail_reeds" : "sawgrass_clump"; scaleMul = 0.85 + hs1 * 0.35; }
                        else if (seed % 22 === 0) { chosenKind = "swamp_cypress"; scaleMul = 0.90 + hs1 * 0.45; heightMul = 1.0 + hs2 * 0.6; }
                        else if (seed % 22 === 1) { chosenKind = "mangrove"; scaleMul = 0.85 + hs1 * 0.40; }
                    } else if (surfGt === GROUND_TYPE.FIELD && !adjRoad) {
                        if (seed % 14 === 0) { chosenKind = "sawgrass_clump"; scaleMul = 0.90 + hs1 * 0.35; }
                        else if (seed % 16 === 0) { chosenKind = "swamp_cypress"; scaleMul = 0.95 + hs1 * 0.45; heightMul = 1.0 + hs2 * 0.6; }
                        else if (seed % 16 === 1) { chosenKind = "mangrove"; scaleMul = 0.90 + hs1 * 0.40; }
                        else if (seed % 20 === 0) { chosenKind = (seed % 60 === 0) ? "weeping_willow_moss" : "live_oak"; scaleMul = 1.05 + hs1 * 0.45; heightMul = 1.1 + hs2 * 0.5; }
                    }
                }
                // 6) Lake Leonida & Gator Island (c=75..175, r=180..260)
                else if (c >= 75 && c <= 175 && r >= 180 && r <= 260) {
                    if (surfGt === GROUND_TYPE.WATER && nearLand) {
                        if (seed % 16 === 0) { chosenKind = "swamp_cypress"; scaleMul = 0.95 + hs1 * 0.45; heightMul = 1.0 + hs2 * 0.6; }
                        else if (seed % 20 === 0) { chosenKind = (seed % 60 === 0) ? "cattail_reeds" : "sawgrass_clump"; scaleMul = 0.85 + hs1 * 0.35; }
                    } else if (surfGt === GROUND_TYPE.FIELD && !adjRoad) {
                        if (seed % 10 === 0) { chosenKind = "slash_pine"; scaleMul = 1.05 + hs1 * 0.45; heightMul = 1.1 + hs2 * 0.6; }
                        else if (seed % 14 === 0) { chosenKind = "swamp_cypress"; scaleMul = 0.92 + hs1 * 0.40; heightMul = 1.0 + hs2 * 0.6; }
                        else if (seed % 18 === 0) { chosenKind = (seed % 54 === 0) ? "weeping_willow_moss" : "live_oak"; scaleMul = 0.95 + hs1 * 0.40; heightMul = 1.0 + hs2 * 0.5; }
                        else if (seed % 22 === 0) { chosenKind = "fan_palm"; scaleMul = 0.85 + hs1 * 0.35; }
                    }
                }
                // 7) Leonida Keys (c=180..460, r=410..495)
                else if (c >= 180 && c <= 460 && r >= 410 && r <= 495) {
                    if (surfGt === GROUND_TYPE.WATER && nearLand && (seed % 18 === 0)) {
                        chosenKind = "mangrove"; scaleMul = 0.90 + hs1 * 0.40;
                    } else if (surfGt === GROUND_TYPE.FIELD && !adjRoad) {
                        if (seed % 12 === 0) { chosenKind = "fan_palm"; scaleMul = 0.90 + hs1 * 0.40; }
                        else if (seed % 14 === 0) { chosenKind = (seed % 56 === 0) ? "coconut_palm_cluster" : "palm_tree"; scaleMul = 0.90 + hs1 * 0.45; heightMul = 0.85 + hs2 * 0.75; }
                        else if (seed % 16 === 0) { chosenKind = "mangrove"; scaleMul = 0.85 + hs1 * 0.40; }
                        else if (seed % 18 === 0) { chosenKind = "sea_grape"; scaleMul = 0.85 + hs1 * 0.35; }
                        else if (seed % 20 === 0) { chosenKind = "bougainvillea_bush"; scaleMul = 0.90 + hs1 * 0.35; }
                    }
                }
                // 8) Bayfront Park & Downtown Urban Parks (c=210..245, r=40..85, gt==FIELD)
                else if (c >= 210 && c <= 245 && r >= 40 && r <= 85 && surfGt === GROUND_TYPE.FIELD && !adjRoad) {
                    if (seed % 10 === 0) { chosenKind = "banyan_tree"; scaleMul = 1.10 + hs1 * 0.45; heightMul = 1.15 + hs2 * 0.5; }
                    else if (seed % 10 === 1) { chosenKind = "bougainvillea_bush"; scaleMul = 0.95 + hs1 * 0.35; }
                    else if (seed % 10 === 2) { chosenKind = "live_oak"; scaleMul = 1.05 + hs1 * 0.45; heightMul = 1.1 + hs2 * 0.5; }
                    else if (seed % 10 === 3) { chosenKind = "fan_palm"; scaleMul = 0.90 + hs1 * 0.35; }
                    else if (seed % 10 === 4) { chosenKind = "tropical_shrub"; scaleMul = 0.90 + hs1 * 0.30; }
                }
                // 9) General mainland fields / countryside / North Vice Shores (NEVER beach sand!)
                else if (surfGt === GROUND_TYPE.FIELD && !adjRoad && c < 443 && blkZ1.lid !== 98 && blkZ1.lid !== 99 && blkZ1.lid !== 100 && blkZ1.lid !== 101) {
                    if (seed % 22 === 0) { chosenKind = "live_oak"; scaleMul = 1.05 + hs1 * 0.45; heightMul = 1.1 + hs2 * 0.5; }
                    else if (seed % 24 === 0) { chosenKind = (seed % 96 === 0) ? "sabal_palmetto" : "fan_palm"; scaleMul = 0.90 + hs1 * 0.35; }
                    else if (seed % 26 === 0) { chosenKind = (seed % 104 === 0) ? "coconut_palm_cluster" : "palm_tree"; scaleMul = 0.90 + hs1 * 0.45; heightMul = 0.85 + hs2 * 0.75; }
                    else if (seed % 30 === 0) { chosenKind = (c >= 165 && c <= 325 && r >= 90 && r <= 295 && (seed % 120 === 0)) ? "banana_tree" : "banyan_tree"; scaleMul = 1.10 + hs1 * 0.45; heightMul = 1.15 + hs2 * 0.5; }
                }

                if (chosenKind) {
                    const minPalmDist = (c >= 449 && c <= 464 && r >= 46 && r <= 365) ? 34.0 : 54.0;
                    const tooCloseFlora =
                        (Array.isArray(this.trees) && this.trees.some(tr => Math.hypot(tr.x - posX, tr.y - posY) < 58.0)) ||
                        (Array.isArray(this.vicePalms) && this.vicePalms.some(pm => Math.hypot(pm.x - posX, pm.y - posY) < minPalmDist));
                    if (!tooCloseFlora) {
                        this.vicePalms.push({
                            kind: chosenKind,
                            x: posX,
                            y: posY,
                            z: plantZ,
                            scale: scaleMul,
                            height: heightMul,
                            angle: ((c * 23 + r * 41) % 628) * 0.01
                        });
                    }
                }
            }
        }

        // Build O(1) Spatial Hash Grid for Solid-Trunk Leonida Trees Only (Ferns/Bushes/Shrubs allow 100% pass-through!)
        this.floraGrid = new Map();
        for (let pi = 0; pi < this.vicePalms.length; pi++) {
            const pm = this.vicePalms[pi];
            if (!isSolidTrunkFloraKind(pm.kind)) {
                continue;
            }
            const fbx = Math.floor(pm.x / TILE_SIZE);
            const fby = Math.floor(pm.y / TILE_SIZE);
            const fkey = (fby << 16) | (fbx & 0xffff);
            let cell = this.floraGrid.get(fkey);
            if (!cell) {
                cell = [];
                this.floraGrid.set(fkey, cell);
            }
            cell.push(pm);
        }

        // Populate Official GTA 6 S-Curving Vice Beach Lifeguard Towers, Volleyball Courts, Star Island Pool & Neon Marquees!
        // Placed on the open golden Atlantic beach East of the Coastal Dune Ridge (x = 469.5..475.5 * TILE_SIZE)
        this.beachProps = [
            // 1. Vice Beach Lifeguard Stands along the Atlantic Shoreline East of the Coastal Dunes
            { spr: "lifeguard_neon",   x: 473.5 * TILE_SIZE,        y: 66.5 * TILE_SIZE,         z: 2.0, scale: 1.12, angle: 0 },
            { spr: "lifeguard_tower",  x: 472.5 * TILE_SIZE,        y: 96.5 * TILE_SIZE,         z: 2.0, scale: 1.12, angle: 0 },
            { spr: "lifeguard_neon",   x: 469.5 * TILE_SIZE,        y: 124.5 * TILE_SIZE,        z: 2.0, scale: 1.12, angle: 0 },
            { spr: "lifeguard_tower",  x: 472.5 * TILE_SIZE,        y: 158.5 * TILE_SIZE,        z: 2.0, scale: 1.12, angle: 0 },
            { spr: "lifeguard_neon",   x: 474.5 * TILE_SIZE,        y: 184.5 * TILE_SIZE,        z: 2.0, scale: 1.12, angle: 0 },
            { spr: "lifeguard_tower",  x: 475.5 * TILE_SIZE,        y: 212.5 * TILE_SIZE,        z: 2.0, scale: 1.12, angle: 0 },
            { spr: "lifeguard_neon",   x: 476.5 * TILE_SIZE,        y: 242.5 * TILE_SIZE,        z: 2.0, scale: 1.12, angle: 0 },
            { spr: "lifeguard_tower",  x: 474.5 * TILE_SIZE,        y: 272.5 * TILE_SIZE,        z: 2.0, scale: 1.12, angle: 0 },
            { spr: "lifeguard_neon",   x: 473.5 * TILE_SIZE,        y: 302.5 * TILE_SIZE,        z: 2.0, scale: 1.12, angle: 0 },
            { spr: "lifeguard_tower",  x: 471.5 * TILE_SIZE,        y: 332.5 * TILE_SIZE,        z: 2.0, scale: 1.12, angle: 0 },
            // West Coast Golden Beach & Southern Keys Lifeguard Towers
            { spr: "lifeguard_neon",   x: mx256(16.5) * TILE_SIZE,  y: my256(36.5) * TILE_SIZE,  z: 2.0, scale: 1.12, angle: Math.PI },
            { spr: "lifeguard_tower",  x: mx256(16.5) * TILE_SIZE,  y: my256(72.5) * TILE_SIZE,  z: 2.0, scale: 1.12, angle: Math.PI },
            { spr: "lifeguard_neon",   x: mx256(14.5) * TILE_SIZE,  y: my256(108.5) * TILE_SIZE, z: 2.0, scale: 1.12, angle: Math.PI },
            { spr: "lifeguard_tower",  x: mx256(14.5) * TILE_SIZE,  y: my256(156.5) * TILE_SIZE, z: 2.0, scale: 1.12, angle: Math.PI },
            { spr: "lifeguard_neon",   x: mx256(18.5) * TILE_SIZE,  y: my256(180.5) * TILE_SIZE, z: 2.0, scale: 1.12, angle: Math.PI },
            { spr: "lifeguard_tower",  x: mx256(60.5) * TILE_SIZE,  y: my256(207.5) * TILE_SIZE, z: 2.0, scale: 1.12, angle: 0 },
            { spr: "lifeguard_neon",   x: mx256(116.5) * TILE_SIZE, y: my256(234.5) * TILE_SIZE, z: 2.0, scale: 1.12, angle: 0 },
            // 2. Star Island Mansion Central Lagoon Pool (on the mansion lawn at 173.0, 112.0)
            { spr: "vercetti_pool",    x: mx256(173.0) * TILE_SIZE, y: my256(112.0) * TILE_SIZE, z: 2.0, scale: 1.15, angle: 0 }
        ];

        // 3A. Live Animated 3D Beach Volleyball Courts (placed on the open beach sand East of the Coastal Dunes, x = 467.5..470.5)
        this.beachVolleyballCourts = [
            { x: 468.0 * TILE_SIZE,        y: 88.5 * TILE_SIZE,         z: 2.0, p0: "bikini_pink",   p1: "bikini_yellow", p2: "bikini_cyan",  p3: "surfer_guy" },
            { x: 467.5 * TILE_SIZE,        y: 152.5 * TILE_SIZE,        z: 2.0, p0: "bikini_red",    p1: "bikini_white",  p2: "bikini_pink",  p3: "beach_guy_red" },
            { x: 468.5 * TILE_SIZE,        y: 206.5 * TILE_SIZE,        z: 2.0, p0: "bikini_cyan",   p1: "bikini_pink",   p2: "bikini_yellow",p3: "beach_guy_yellow" },
            { x: 470.5 * TILE_SIZE,        y: 234.5 * TILE_SIZE,        z: 2.0, p0: "bikini_pink",   p1: "bikini_yellow", p2: "surfer_guy",   p3: "bikini_cyan" },
            { x: 469.5 * TILE_SIZE,        y: 264.5 * TILE_SIZE,        z: 2.0, p0: "bikini_cyan",   p1: "bikini_red",    p2: "bikini_white", p3: "beach_guy_lime" },
            { x: 468.5 * TILE_SIZE,        y: 294.5 * TILE_SIZE,        z: 2.0, p0: "bikini_yellow", p1: "bikini_pink",   p2: "bikini_cyan",  p3: "beach_guy_red" },
            { x: 467.5 * TILE_SIZE,        y: 324.5 * TILE_SIZE,        z: 2.0, p0: "bikini_red",    p1: "bikini_white",  p2: "surfer_guy",   p3: "bikini_pink" },
            // West Coast Beach & Southern Keys Volleyball Courts
            { x: mx256(18.5) * TILE_SIZE,  y: my256(48.5) * TILE_SIZE,  z: 2.0, p0: "bikini_pink",   p1: "bikini_cyan",   p2: "bikini_yellow",p3: "surfer_guy" },
            { x: mx256(15.5) * TILE_SIZE,  y: my256(96.5) * TILE_SIZE,  z: 2.0, p0: "bikini_red",    p1: "bikini_white",  p2: "bikini_pink",  p3: "beach_guy_red" },
            { x: mx256(16.5) * TILE_SIZE,  y: my256(168.5) * TILE_SIZE, z: 2.0, p0: "bikini_cyan",   p1: "bikini_yellow", p2: "bikini_red",   p3: "beach_guy_yellow" },
            { x: mx256(74.5) * TILE_SIZE,  y: my256(217.5) * TILE_SIZE, z: 2.0, p0: "bikini_pink",   p1: "bikini_white",  p2: "bikini_cyan",  p3: "beach_guy_lime" }
        ];

        // 3B. Beach Aerobics & Retro Boombox Dance Parties on the Open Sand East of the Coastal Dunes
        this.beachParties = [
            { x: 468.5 * TILE_SIZE,        y: 108.5 * TILE_SIZE,        z: 2.0 },
            { x: 469.5 * TILE_SIZE,        y: 172.5 * TILE_SIZE,        z: 2.0 },
            { x: 471.5 * TILE_SIZE,        y: 222.5 * TILE_SIZE,        z: 2.0 },
            { x: 473.5 * TILE_SIZE,        y: 252.5 * TILE_SIZE,        z: 2.0 },
            { x: 470.5 * TILE_SIZE,        y: 282.5 * TILE_SIZE,        z: 2.0 },
            { x: 469.5 * TILE_SIZE,        y: 312.5 * TILE_SIZE,        z: 2.0 },
            { x: mx256(192.4) * TILE_SIZE, y: my256(112.5) * TILE_SIZE, z: 2.0 },
            // West Coast Beach & Southern Keys Tiki Boombox Parties
            { x: mx256(16.5) * TILE_SIZE,  y: my256(60.5) * TILE_SIZE,  z: 2.0 },
            { x: mx256(21.5) * TILE_SIZE,  y: my256(120.5) * TILE_SIZE, z: 2.0 },
            { x: mx256(46.5) * TILE_SIZE,  y: my256(212.5) * TILE_SIZE, z: 2.0 },
            { x: mx256(88.5) * TILE_SIZE,  y: my256(211.5) * TILE_SIZE, z: 2.0 },
            { x: mx256(116.5) * TILE_SIZE, y: my256(234.5) * TILE_SIZE, z: 2.0 }
        ];

        // 3C. Sunbathing Bikini Women on Striped Towels & Resort Sun Loungers shaded by 3D Umbrellas + Side Beach Props
        // Placed exclusively on the open golden Atlantic beach East of the Coastal Dune Ridge (x = 467.8..478.0),
        // with natural spacing so the golden sand beach looks realistic and uncluttered!
        this.beachSunbathers = [];
        const bikiniPool = ["bikini_pink", "bikini_cyan", "bikini_yellow", "bikini_red", "bikini_white"];
        const surferPool = ["surfer_guy", "beach_guy_red", "beach_guy_yellow", "beach_guy_lime"];
        const standFriendPool = ["surfer_guy", "bikini_pink", "beach_guy_red", "bikini_cyan", "vc_bodybuilder", "bikini_yellow", "beach_guy_yellow", "bikini_red", "beach_guy_lime", "bikini_white"];
        const towelPool = ["beach_towel_pink", "beach_towel_cyan", "beach_towel_yellow", "beach_towel_coral", "beach_lounger"];
        const umbPool = ["umbrella_pink", "umbrella_cyan", "umbrella_yellow"];
        const sidePropPool = ["surfboard_pink", "surfboard_cyan", "surfboard_yellow", "beach_ball", "sandcastle", "beach_cooler"];

        const sunbatherRows512 = [
            58.5, 70.5, 82.5, 94.5, 106.5, 118.5, 144.5, 156.5, 168.5, 180.5,
            202.5, 214.5, 226.5, 238.5, 250.5, 262.5, 274.5, 286.5, 298.5, 310.5, 322.5, 334.5
        ];
        for (let i = 0; i < sunbatherRows512.length; i++) {
            const by = sunbatherRows512[i];
            // Band A: Mid-Beach Golden Sand Band East of the Coastal Dunes (x = 467.8..471.2)
            const centerEastCol = 467.8 + ((i + 1) % 3) * 1.4;
            this.beachSunbathers.push({
                x: centerEastCol * TILE_SIZE,
                y: by * TILE_SIZE,
                z: 2.0,
                angle: ((i % 2) === 0 ? -0.10 : 0.14),
                pedType: bikiniPool[(i + 2) % bikiniPool.length],
                towelSpr: towelPool[(i + 4) % towelPool.length],
                friendPedType: (i % 2 === 1) ? surferPool[i % surferPool.length] : bikiniPool[(i + 3) % bikiniPool.length],
                friendTowelSpr: towelPool[(i + 1) % towelPool.length],
                standingFriendType: (i % 2 === 0) ? standFriendPool[(i + 4) % standFriendPool.length] : null,
                umbSpr: umbPool[(i + 2) % umbPool.length],
                umbDx: -23,
                umbDy: -13,
                propSpr: sidePropPool[(i + 1) % sidePropPool.length],
                propDx: 26,
                propDy: -10,
                propAngle: -0.22,
                extraPropSpr: (i % 2 === 0) ? "beach_ball" : "beach_cooler",
                extraPropDx: 24,
                extraPropDy: 18
            });

            // Band B: Shoreline Golden Sand Band near the Atlantic surf (x = 473.6..477.4)
            const outerEastCol = 473.6 + ((i + 2) % 3) * 1.5;
            this.beachSunbathers.push({
                x: outerEastCol * TILE_SIZE,
                y: (by + 4.5) * TILE_SIZE,
                z: 2.0,
                angle: ((i % 2) === 1 ? 0.12 : -0.08),
                pedType: bikiniPool[(i + 3) % bikiniPool.length],
                towelSpr: towelPool[(i + 2) % towelPool.length],
                friendPedType: bikiniPool[(i + 4) % bikiniPool.length],
                friendTowelSpr: towelPool[(i + 3) % towelPool.length],
                standingFriendType: (i % 3 !== 0) ? standFriendPool[(i + 6) % standFriendPool.length] : null,
                umbSpr: umbPool[i % umbPool.length],
                umbDx: -23,
                umbDy: -13,
                propSpr: sidePropPool[(i + 5) % sidePropPool.length],
                propDx: 26,
                propDy: -10,
                propAngle: 0.28,
                extraPropSpr: (i % 3 === 0) ? "sandcastle" : "beach_ball",
                extraPropDx: 24,
                extraPropDy: 18
            });
        }

        // Biscayne Bay West Beach & Star Island Celebrity Beach
        const bayRowsY = [101.5, 105.0, 108.5, 115.5, 119.5, 123.5];
        for (let bi = 0; bi < bayRowsY.length; bi++) {
            this.beachSunbathers.push({
                x: mx256(191.8 + (bi % 2) * 1.1) * TILE_SIZE,
                y: my256(bayRowsY[bi]) * TILE_SIZE,
                z: 2.0,
                angle: Math.PI,
                pedType: bikiniPool[bi % bikiniPool.length],
                towelSpr: towelPool[bi % towelPool.length],
                friendPedType: bikiniPool[(bi + 1) % bikiniPool.length],
                friendTowelSpr: towelPool[(bi + 2) % towelPool.length],
                standingFriendType: standFriendPool[bi % standFriendPool.length],
                umbSpr: umbPool[bi % umbPool.length],
                umbDx: 15,
                umbDy: -10,
                propSpr: sidePropPool[bi % sidePropPool.length],
                propDx: -16,
                propDy: 12
            });
        }
        this.beachSunbathers.push(
            {
                x: mx256(184.4) * TILE_SIZE,
                y: my256(111.5) * TILE_SIZE,
                z: 2.0,
                angle: 0,
                pedType: "bikini_pink",
                towelSpr: "beach_lounger",
                friendPedType: "bikini_white",
                friendTowelSpr: "beach_lounger",
                standingFriendType: "vc_tourist",
                umbSpr: "umbrella_pink",
                propSpr: "beach_cooler"
            },
            {
                x: mx256(184.4) * TILE_SIZE,
                y: my256(114.2) * TILE_SIZE,
                z: 2.0,
                angle: 0,
                pedType: "bikini_yellow",
                towelSpr: "beach_lounger",
                friendPedType: "bikini_cyan",
                friendTowelSpr: "beach_lounger",
                standingFriendType: "surfer_guy",
                umbSpr: "umbrella_cyan",
                propSpr: "beach_ball"
            }
        );

        // 3D. Atlantic & Biscayne Bay Wave Surfers & Shallow-Water Bikini Swimmers (GTA 6 Trailer 1 dense surfline!)
        this.beachSwimmers = [];
        const surfRowsY256 = [
            44.5, 51.0, 64.0, 78.0, 90.0, 105.0, 122.0,
            138.5, 141.0, 143.2, 145.5, 147.8, 150.2, 152.5, 155.0, 157.5, 160.5, 168.0, 178.0
        ];
        const surfRows512 = [
            ...surfRowsY256.map(y => my256(y)),
            58.0, 74.0, 92.0, 108.0, 122.0, 138.0, 154.0, 170.0, 184.0,
            198.0, 204.0, 210.0, 215.0, 220.0, 226.0, 232.0, 238.0, 244.0, 248.0, 254.0,
            262.0, 270.0, 278.0, 286.0, 294.0, 302.0, 310.0, 318.0, 326.0, 334.0, 340.0, 348.0, 356.0
        ];
        const boardPool = ["surfboard_pink", "surfboard_cyan", "surfboard_yellow"];
        for (let si = 0; si < surfRows512.length; si++) {
            const sy = surfRows512[si];
            // Shallow-water bikini swimmer wading/chatting at the shoreline (with a friend wader or flamingo float ring!)
            this.beachSwimmers.push({
                x: mx256(241.7 + (si % 2) * 0.6) * TILE_SIZE,
                y: sy * TILE_SIZE,
                z: 2.0,
                angle: Math.PI,
                isSurfer: false,
                pedType: bikiniPool[si % bikiniPool.length],
                friendWaderType: (si % 2 === 0) ? standFriendPool[(si + 1) % standFriendPool.length] : null,
                hasFloatRing: (si % 3 === 1)
            });
            // Atlantic wave surfer riding/paddling on surfboard
            this.beachSwimmers.push({
                x: mx256(243.3 + (si % 2) * 0.9) * TILE_SIZE,
                y: (sy + 1.1) * TILE_SIZE,
                z: 2.0,
                angle: Math.PI,
                isSurfer: true,
                pedType: (si % 2 === 0) ? "surfer_guy" : bikiniPool[(si + 2) % bikiniPool.length],
                boardSpr: boardPool[si % boardPool.length]
            });
        }
        // Biscayne Bay swimmers & surfers along West Beach shoreline + Gulf of Mexico West Coast & Southern Keys!
        for (const by of [103.5, 114.5, 120.5]) {
            this.beachSwimmers.push({
                x: mx256(190.2) * TILE_SIZE,
                y: my256(by) * TILE_SIZE,
                z: 2.0,
                angle: 0,
                isSurfer: (by > 112),
                pedType: (by > 112) ? "bikini_pink" : "bikini_cyan",
                boardSpr: "surfboard_cyan"
            });
        }
        // West Coast Golden Beach Sunbathers & Gulf Swimmers/Surfers + Southern Keys Island Sunbathers
        const westSpots = [
            [16.5, 24.5], [18.5, 36.5], [19.5, 48.5], [16.5, 60.5], [16.5, 72.5], [14.5, 84.5],
            [14.5, 96.5], [14.5, 108.5], [21.5, 120.5], [14.5, 156.5], [16.5, 168.5], [18.5, 180.5],
            [46.5, 212.5], [60.5, 207.5], [74.5, 217.5], [88.5, 211.5], [116.5, 234.5]
        ];
        for (let wi = 0; wi < westSpots.length; wi++) {
            const [wc, wr] = westSpots[wi];
            this.beachSunbathers.push({
                x: mx256(wc) * TILE_SIZE,
                y: my256(wr) * TILE_SIZE,
                z: 2.0,
                angle: Math.PI,
                pedType: bikiniPool[wi % bikiniPool.length],
                towelSpr: towelPool[wi % towelPool.length],
                friendPedType: (wi % 2 === 0) ? "surfer_guy" : bikiniPool[(wi + 1) % bikiniPool.length],
                friendTowelSpr: towelPool[(wi + 2) % towelPool.length],
                umbSpr: umbPool[wi % umbPool.length],
                umbDx: 16,
                umbDy: -10,
                propSpr: sidePropPool[wi % sidePropPool.length],
                propDx: -16,
                propDy: 12
            });
            this.beachSwimmers.push({
                x: (mx256(wc) - 3.5) * TILE_SIZE,
                y: my256(wr) * TILE_SIZE,
                z: 2.0,
                angle: 0,
                isSurfer: (wi % 2 === 0),
                pedType: (wi % 2 === 0) ? "surfer_guy" : bikiniPool[wi % bikiniPool.length],
                boardSpr: boardPool[wi % boardPool.length]
            });
        }

        // Strict Ground-Truth Validation & Snap Pass for all Beach Props, Sunbathers, Courts, Parties & Swimmers:
        // Guarantees no towel, umbrella, sunbather, surfboard, volleyball court, lifeguard tower, or swimmer ever
        // lands on or adjacent to a ROAD, bridge, causeway, building, stone sidewalk, or wooden pier!
        const starLawnMinX = MAP_X_256[183], starLawnMaxX = MAP_X_256[185];
        const starLawnMinY = MAP_Y_256[111], starLawnMaxY = MAP_Y_256[115];
        const isCleanSandTile = (c, r, allowStarIsland = false) => {
            if (c < 2 || c >= MAP_COLS - 2 || r < 2 || r >= MAP_ROWS - 2) return false;
            if (r <= 46 && c >= 455) return false; // Exclude SERA Spaceport security perimeter
            if (r >= 131 && r <= 137 && c >= 456 && c <= 467) return false; // Exclude Cape Leonida Lighthouse Plaza
            if (r >= 192 && r <= 197 && c >= 453 && c <= 478) return false; // Exclude Vice Beach Pier Boardwalk
            if (r >= 474 && r <= 479 && c >= 196 && c <= 202) return false; // Exclude Key West Lighthouse Plaza
            if (r >= 148 && r <= 202 && c >= 25 && c <= 88) return false;   // Exclude Port Gellhorn Super-Speedway Complex
            const idx = r * MAP_COLS + c;
            const isStarLawn = allowStarIsland && c >= starLawnMinX && c <= starLawnMaxX && r >= starLawnMinY && r <= starLawnMaxY && this.surfaceGround[idx] === GROUND_TYPE.FIELD;
            if (!this.coastalSandMask[idx] && !isStarLawn) return false;
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const nr = r + dr;
                    const nc = c + dc;
                    const nIdx = nr * MAP_COLS + nc;
                    const gt = this.surfaceGround[nIdx];
                    const lid = this.getBlockInfo(nc, nr, 1)?.lid || 0;
                    if (gt === GROUND_TYPE.ROAD || gt === GROUND_TYPE.WATER || gt === GROUND_TYPE.BUILDING || lid === 77) {
                        return false;
                    }
                    if (!isStarLawn && (dr === 0 || dc === 0) && !this.coastalSandMask[nIdx]) {
                        return false;
                    }
                }
            }
            return true;
        };

        const snapPxToCleanSand = (px, py, allowStarIsland = false) => {
            const cxF = px / TILE_SIZE;
            const ryF = py / TILE_SIZE;
            const c0 = Math.floor(cxF);
            const r0 = Math.floor(ryF);
            const fracX = cxF - c0;
            if (isCleanSandTile(c0, r0, allowStarIsland)) return { x: px, y: py };
            const offsets = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6];
            for (const dc of offsets) {
                if (isCleanSandTile(c0 + dc, r0, allowStarIsland)) {
                    return { x: (c0 + dc + fracX) * TILE_SIZE, y: py };
                }
            }
            return null;
        };

        const isCleanWaterTile = (c, r) => {
            if (c < 2 || c >= MAP_COLS - 2 || r < 2 || r >= MAP_ROWS - 2) return false;
            if (this.surfaceGround[r * MAP_COLS + c] !== GROUND_TYPE.WATER) return false;
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const nr = r + dr;
                    const nc = c + dc;
                    const gt = this.surfaceGround[nr * MAP_COLS + nc];
                    const lid = this.getBlockInfo(nc, nr, 1)?.lid || 0;
                    if (gt === GROUND_TYPE.ROAD || gt === GROUND_TYPE.BUILDING || lid === 77) {
                        return false;
                    }
                }
            }
            return true;
        };

        const snapPxToCleanWater = (px, py, maxSteps = 20) => {
            const cxF = px / TILE_SIZE;
            const ryF = py / TILE_SIZE;
            const c0 = Math.floor(cxF);
            const r0 = Math.floor(ryF);
            const fracX = cxF - c0;
            if (isCleanWaterTile(c0, r0)) return { x: px, y: py };
            const preferEast = c0 > MAP_X_256[210];
            for (let step = 1; step <= maxSteps; step++) {
                const firstDc = preferEast ? step : -step;
                const secondDc = preferEast ? -step : step;
                if (isCleanWaterTile(c0 + firstDc, r0)) {
                    return { x: (c0 + firstDc + fracX) * TILE_SIZE, y: py };
                }
                if (step <= 6 && isCleanWaterTile(c0 + secondDc, r0)) {
                    return { x: (c0 + secondDc + fracX) * TILE_SIZE, y: py };
                }
            }
            for (let rad = 1; rad <= maxSteps; rad++) {
                for (let dr = -rad; dr <= rad; dr++) {
                    for (let dc = -rad; dc <= rad; dc++) {
                        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
                        if (isCleanWaterTile(c0 + dc, r0 + dr)) {
                            return { x: (c0 + dc + 0.5) * TILE_SIZE, y: (r0 + dr + 0.5) * TILE_SIZE };
                        }
                    }
                }
            }
            return null;
        };

        this.isCleanSandTile = isCleanSandTile;
        this.snapPxToCleanSand = snapPxToCleanSand;
        this.isCleanWaterTile = isCleanWaterTile;
        this.snapPxToCleanWater = snapPxToCleanWater;

        this.beachUmbrellas = this.beachUmbrellas.filter(u => isCleanSandTile(Math.floor(u.x / TILE_SIZE), Math.floor(u.y / TILE_SIZE), false));

        this.beachVolleyballCourts = this.beachVolleyballCourts.filter(vc => {
            const snapped = snapPxToCleanSand(vc.x, vc.y, false);
            if (!snapped) return false;
            vc.x = snapped.x;
            vc.y = snapped.y;
            return true;
        });

        this.beachParties = this.beachParties.filter(bp => {
            const snapped = snapPxToCleanSand(bp.x, bp.y, false);
            if (!snapped) return false;
            if (this.beachVolleyballCourts.some(vc => Math.hypot(vc.x - snapped.x, vc.y - snapped.y) < 58)) return false;
            bp.x = snapped.x;
            bp.y = snapped.y;
            return true;
        });

        this.beachProps = this.beachProps.filter(pr => {
            if (!pr.spr || !pr.spr.startsWith("lifeguard_")) return true;
            const snapped = snapPxToCleanSand(pr.x, pr.y, false);
            if (!snapped) return false;
            pr.x = snapped.x;
            pr.y = snapped.y;
            return true;
        });

        const acceptedSunbathers = [];
        this.beachSunbathers = this.beachSunbathers.filter(sb => {
            const snapped = snapPxToCleanSand(sb.x, sb.y, sb.towelSpr === "beach_lounger");
            if (!snapped) return false;
            sb.x = snapped.x;
            sb.y = snapped.y;
            // Smart positioning: never overlap volleyball courts, beach dance parties, lifeguard towers, or other sunbathers!
            if (this.beachVolleyballCourts.some(vc => Math.hypot(vc.x - sb.x, vc.y - sb.y) < 54)) return false;
            if (this.beachParties.some(bp => Math.hypot(bp.x - sb.x, bp.y - sb.y) < 50)) return false;
            if (this.beachProps.some(pr => Math.hypot(pr.x - sb.x, pr.y - sb.y) < 46)) return false;
            if (acceptedSunbathers.some(other => Math.hypot(other.x - sb.x, other.y - sb.y) < 42)) return false;
            acceptedSunbathers.push(sb);
            return true;
        });

        const acceptedSwimmers = [];
        this.beachSwimmers = this.beachSwimmers.filter(sw => {
            const snapped = snapPxToCleanWater(sw.x, sw.y);
            if (!snapped) return false;
            sw.x = snapped.x;
            sw.y = snapped.y;
            if (acceptedSwimmers.some(other => Math.hypot(other.x - sw.x, other.y - sw.y) < 28)) return false;
            acceptedSwimmers.push(sw);
            return true;
        });

        // Snap any sidewalk/park props (crates, infoSigns, streetFires, pickups, killFrenzies) off ROAD/BUILDING/WATER tiles
        const snapPxToPedSurface = (px, py) => {
            const c0 = Math.floor(px / TILE_SIZE);
            const r0 = Math.floor(py / TILE_SIZE);
            if (c0 < 2 || c0 >= MAP_COLS - 2 || r0 < 2 || r0 >= MAP_ROWS - 2) return { x: px, y: py };
            const gt0 = this.surfaceGround[r0 * MAP_COLS + c0];
            if (gt0 === GROUND_TYPE.PAWEMENT || gt0 === GROUND_TYPE.FIELD) return { x: px, y: py };
            for (let rad = 1; rad <= 4; rad++) {
                for (let dr = -rad; dr <= rad; dr++) {
                    for (let dc = -rad; dc <= rad; dc++) {
                        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
                        const nr = r0 + dr;
                        const nc = c0 + dc;
                        const gt = this.surfaceGround[nr * MAP_COLS + nc];
                        if (gt === GROUND_TYPE.PAWEMENT || gt === GROUND_TYPE.FIELD) {
                            return { x: (nc + 0.5) * TILE_SIZE, y: (nr + 0.5) * TILE_SIZE };
                        }
                    }
                }
            }
            return { x: px, y: py };
        };
        for (const list of [this.crates, this.infoSigns, this.streetFires, this.pickups, this.killFrenzies]) {
            if (!Array.isArray(list)) continue;
            for (const item of list) {
                const s = snapPxToPedSurface(item.x, item.y);
                item.x = s.x;
                item.y = s.y;
            }
        }

        // =========================================================================
        // 3F. GTA 6 LEONIDA & VICE CITY LIVING WORLD ECOSYSTEMS (Ground-Truth Snapped)
        // =========================================================================
        const isSafePedTile = (c, r, requirePavement = false) => {
            if (c < 3 || c >= MAP_COLS - 3 || r < 3 || r >= MAP_ROWS - 3) return false;
            // Exclude restricted complexes (VCIA tarmac, Port Gellhorn Speedway, SERA Spaceport, Mambas Stadium bowl, Prison fence)
            if (c >= 64 && c <= 165 && r >= 299 && r <= 368) return false;
            if (c >= 26 && c <= 87 && r >= 149 && r <= 200) return false;
            if (c >= 458 && c <= 481 && r >= 21 && r <= 45) return false;
            if (c >= 179 && c <= 197 && r >= 164 && r <= 180) return false;
            if (c >= 56 && c <= 68 && r >= 76 && r <= 146) return false;
            const gt = this.surfaceGround[r * MAP_COLS + c];
            if (requirePavement) {
                if (gt !== GROUND_TYPE.PAWEMENT) return false;
            } else {
                if (gt !== GROUND_TYPE.PAWEMENT && gt !== GROUND_TYPE.FIELD) return false;
            }
            const col = this.getColumn ? this.getColumn(c, r) : null;
            if (col && col.length > 1) return false;
            const lid = this.getBlockInfo(c, r, 1)?.lid || 0;
            if (lid === 69 || lid === 77) return false; // never on planter boxes or wooden docks
            if (c >= 449 && c <= 464 && lid === 10) return false; // never on Lummus Park or Coastal Dune palm grass
            // Keep stationary street crowds at least 46px clear of building entrance doors
            const px = (c + 0.5) * TILE_SIZE;
            const py = (r + 0.5) * TILE_SIZE;
            if (Array.isArray(this.interiors)) {
                for (let ii = 0; ii < this.interiors.length; ii++) {
                    const intr = this.interiors[ii];
                    if (Math.hypot((intr.doorX || 0) - px, (intr.doorY || 0) - py) < 46) return false;
                }
            }
            return (this.surfaceLayer[r * MAP_COLS + c] || 2) <= 2;
        };
        const snapToVerifiedPed = (px, py, maxRad = 5, requirePavement = false) => {
            const c0 = Math.floor(px / TILE_SIZE);
            const r0 = Math.floor(py / TILE_SIZE);
            if (isSafePedTile(c0, r0, requirePavement)) return { x: px, y: py, z: 2.0 };
            for (let rad = 1; rad <= maxRad; rad++) {
                for (let dr = -rad; dr <= rad; dr++) {
                    for (let dc = -rad; dc <= rad; dc++) {
                        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
                        const nc = c0 + dc, nr = r0 + dr;
                        if (isSafePedTile(nc, nr, requirePavement)) {
                            return { x: (nc + 0.5) * TILE_SIZE, y: (nr + 0.5) * TILE_SIZE, z: 2.0 };
                        }
                    }
                }
            }
            return null;
        };
        const isDeepWaterNeighborhood = (c, r, rad = 1) => {
            for (let dr = -rad; dr <= rad; dr++) {
                for (let dc = -rad; dc <= rad; dc++) {
                    if (!isCleanWaterTile(c + dc, r + dr)) return false;
                }
            }
            return true;
        };

        // 1) Muscle Beach Outdoor Weightlifting & Calisthenics Gyms (placed on open South Beach sand East of the Coastal Dunes at x=466.5)
        this.muscleBeachGyms = [];
        for (const rGym512 of [162, 212, 248, 284, 326]) {
            const snapped = snapPxToCleanSand(466.5 * TILE_SIZE, (rGym512 + 0.5) * TILE_SIZE, false);
            if (snapped) {
                this.muscleBeachGyms.push({ x: snapped.x, y: snapped.y, z: 2.0, seed: rGym512 });
            }
        }

        // 2) Leonida Alligators ("gator_3d"): Swimming in Lake Leonida / Grassrivers / Kalaga + Basking on Natural Swamp Banks!
        this.leonidaGators = [];
        const rawGators = [
            // Lake Leonida & Gator Island swimming & basking gators
            { c: mx256(69.5), r: my256(62.5), inWater: true, angle: 0.4 },
            { c: mx256(76.5), r: my256(68.5), inWater: true, angle: 2.1 },
            { c: mx256(84.5), r: my256(74.5), inWater: true, angle: -0.8 },
            { c: mx256(72.5), r: my256(81.5), inWater: true, angle: 1.2 },
            { c: mx256(86.5), r: my256(82.5), inWater: true, angle: -2.4 },
            { c: 105.5,       r: 132.5,       inWater: true, angle: 0.9 },
            { c: 140.5,       r: 136.5,       inWater: true, angle: -1.4 },
            { c: mx256(64.5), r: my256(64.5), inWater: false, angle: 0.2 }, // Basking on NW Lake Leonida bank
            { c: mx256(78.5), r: my256(74.5), inWater: false, angle: -0.5 }, // Gator Island basking
            // South Lake Leonida Lagoon
            { c: mx256(68.0), r: my256(101.5), inWater: true, angle: 1.5 },
            { c: 140.5,       r: 220.5,        inWater: true, angle: -0.6 },
            { c: mx256(63.5), r: my256(123.5), inWater: true, angle: -1.2 },
            // Mount Kalaga National Park Mountain Lake
            { c: mx256(55.5), r: my256(15.5), inWater: true, angle: 0.6 },
            { c: mx256(58.5), r: my256(17.0), inWater: true, angle: -2.2 },
            // Grassrivers Everglades & Southern Wetlands
            { c: mx256(48.5),  r: my256(218.5), inWater: true, angle: 0.3 },
            { c: mx256(64.5),  r: my256(222.5), inWater: true, angle: 2.6 },
            { c: mx256(82.5),  r: my256(216.5), inWater: true, angle: -0.7 },
            { c: mx256(98.5),  r: my256(224.5), inWater: true, angle: 1.1 },
            { c: mx256(116.5), r: my256(219.5), inWater: true, angle: -1.9 },
            { c: mx256(134.5), r: my256(225.5), inWater: true, angle: 0.8 }
        ];
        for (let gi = 0; gi < rawGators.length; gi++) {
            const g = rawGators[gi];
            const px = g.c * TILE_SIZE;
            const py = g.r * TILE_SIZE;
            if (g.inWater) {
                const sw = snapPxToCleanWater(px, py);
                if (sw) this.leonidaGators.push({ x: sw.x, y: sw.y, z: 2.0, inWater: true, angle: g.angle, seed: gi * 1.7 });
            } else {
                const sp = snapToVerifiedPed(px, py, 4);
                if (sp) this.leonidaGators.push({ x: sp.x, y: sp.y, z: 2.0, inWater: false, angle: g.angle, seed: gi * 1.7 });
            }
        }

        // 3) Leonida Pink Flamingo Flocks ("flamingo_pink" + "lilypad_green") in Park Lagoons, Lake Leonida & Grassrivers
        this.flamingoFlocks = [];
        const rawFlocks = [
            { c: mx256(67.5),  r: my256(60.5),  count: 6 }, // Lake Leonida North Cove
            { c: mx256(88.5),  r: my256(78.5),  count: 6 }, // Lake Leonida East Cove
            { c: mx256(68.0),  r: my256(99.5),  count: 5 }, // South Lake Leonida Park Lagoon
            { c: 138.0,        r: 215.0,        count: 6 }, // Expanded South Lake Leonida Lagoon
            { c: mx256(147.5), r: my256(55.5),  count: 6 }, // Vice City Golf Club Water Hazard
            { c: mx256(98.5),  r: my256(65.0),  count: 5 }, // Little Haiti Basin
            { c: mx256(110.5), r: my256(66.0),  count: 5 }, // Wynwood West Basin
            { c: mx256(134.5), r: my256(67.0),  count: 6 }, // Wynwood East Park Basin
            { c: mx256(135.5), r: my256(120.5), count: 5 }, // Downtown Reflecting Basin
            { c: mx256(213.5), r: my256(26.5),  count: 7 }, // SERA Spaceport / North Beach Lagoon
            { c: mx256(53.5),  r: my256(14.5),  count: 6 }, // North Vice Shores West Lagoon
            { c: mx256(81.0),  r: my256(15.5),  count: 6 }, // North Vice Shores Central Lagoon
            { c: mx256(128.0), r: my256(15.5),  count: 6 }, // Golden Glades East Lagoon
            { c: mx256(76.5),  r: my256(218.5), count: 7 }, // Grassrivers Flamingo Sanctuary West
            { c: mx256(112.5), r: my256(221.5), count: 7 }  // Grassrivers Flamingo Sanctuary East
        ];
        for (let fi = 0; fi < rawFlocks.length; fi++) {
            const fl = rawFlocks[fi];
            const sw = snapPxToCleanWater(fl.c * TILE_SIZE, fl.r * TILE_SIZE);
            if (sw) {
                this.flamingoFlocks.push({ x: sw.x, y: sw.y, z: 2.0, count: fl.count, seed: fi * 2.3 });
            }
        }

        // 4) Biscayne Bay, Star Island, Vice Port & Atlantic Luxury Superyacht Parties ("luxury_yacht") & Neon Jet-Skiers ("jetski_neon")
        this.yachtParties = [];
        const rawYachts = [
            { c: Math.round(mx256(162)), r: Math.round(my256(92)),  angle: -Math.PI * 0.5 },   // Biscayne Bay North (Star Island Yacht Basin)
            { c: Math.round(mx256(164)), r: Math.round(my256(116)), angle: Math.PI * 0.5 },    // Star Island South Channel
            { c: 320,                    r: 225,                    angle: Math.PI * 0.5 },    // Central Biscayne Bay Superyacht
            { c: Math.round(mx256(162)), r: Math.round(my256(142)), angle: -Math.PI * 0.35 },  // Vice Port / Biscayne Bay South
            { c: Math.round(mx256(243)), r: Math.round(my256(78)),  angle: Math.PI * 0.5 },    // North Beach Atlantic Offshore Superyacht
            { c: Math.round(mx256(244)), r: 215,                    angle: -Math.PI * 0.5 },   // Mid-Beach Atlantic Offshore Superyacht
            { c: Math.round(mx256(244)), r: Math.round(my256(118)), angle: -Math.PI * 0.5 },   // Flamingo / Mid-Beach Offshore Superyacht
            { c: Math.round(mx256(243)), r: Math.round(my256(156)), angle: Math.PI * 0.45 },   // South Beach / Ocean Drive Offshore Superyacht
            { c: Math.round(mx256(205)), r: Math.round(my256(218)), angle: 0.0 },              // Leonida Keys / Vice Point Marina Offshore
            { c: Math.round(mx256(148)), r: Math.round(my256(222)), angle: 0.15 },             // Central Leonida Keys Lagoon Superyacht
            { c: Math.round(mx256(9)),   r: Math.round(my256(76)),  angle: Math.PI * 0.5 },    // West Coast Gulf Offshore Superyacht
            { c: Math.round(mx256(9)),   r: Math.round(my256(136)), angle: -Math.PI * 0.5 },   // Port Gellhorn / West Beach Offshore Superyacht
            { c: Math.round(mx256(78)),  r: Math.round(my256(72)),  angle: 0.35 }              // Lake Leonida VIP Party Cruiser
        ];
        for (let yi = 0; yi < rawYachts.length; yi++) {
            const ry = rawYachts[yi];
            let placed = false;
            for (let rad = 0; rad <= 6 && !placed; rad++) {
                for (let dr = -rad; dr <= rad && !placed; dr++) {
                    for (let dc = -rad; dc <= rad && !placed; dc++) {
                        if (rad > 0 && Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
                        const nc = ry.c + dc, nr = ry.r + dr;
                        if (isDeepWaterNeighborhood(nc, nr, 1)) {
                            this.yachtParties.push({
                                x: (nc + 0.5) * TILE_SIZE,
                                y: (nr + 0.5) * TILE_SIZE,
                                z: 2.0,
                                angle: ry.angle,
                                seed: yi * 3.1
                            });
                            placed = true;
                        }
                    }
                }
            }
        }

        this.jetSkiers = [];
        const rawJetSkis = [
            { c: mx256(240), r: my256(66),  rx: 18, ry: 42, speed: 1.3 },
            { c: mx256(239), r: my256(98),  rx: 16, ry: 38, speed: 1.45 },
            { c: mx256(239), r: 220,        rx: 18, ry: 44, speed: 1.4 },
            { c: mx256(238), r: my256(132), rx: 18, ry: 44, speed: 1.35 },
            { c: mx256(239), r: 280,        rx: 18, ry: 46, speed: 1.55 },
            { c: mx256(239), r: 298,        rx: 16, ry: 40, speed: 1.45 },
            { c: mx256(239), r: my256(168), rx: 16, ry: 38, speed: 1.5 },
            { c: mx256(163), r: my256(104), rx: 22, ry: 32, speed: 1.4 },
            { c: 368,        r: 225,        rx: 24, ry: 36, speed: 1.4 },
            { c: 416,        r: 292,        rx: 22, ry: 28, speed: 1.5 },
            { c: mx256(163), r: my256(130), rx: 20, ry: 30, speed: 1.35 },
            { c: mx256(192), r: my256(214), rx: 36, ry: 22, speed: 1.5 },
            { c: mx256(74),  r: my256(66),  rx: 24, ry: 24, speed: 1.25 }
        ];
        const jetPeds = ["surfer_guy", "bikini_pink", "bikini_cyan", "vc_jogger", "bikini_red"];
        for (let ji = 0; ji < rawJetSkis.length; ji++) {
            const rj = rawJetSkis[ji];
            const sw = snapPxToCleanWater(rj.c * TILE_SIZE, rj.r * TILE_SIZE);
            if (sw && isDeepWaterNeighborhood(Math.floor(sw.x / TILE_SIZE), Math.floor(sw.y / TILE_SIZE), 1)) {
                this.jetSkiers.push({
                    x: sw.x,
                    y: sw.y,
                    z: 2.0,
                    rx: rj.rx,
                    ry: rj.ry,
                    speed: rj.speed,
                    ped: jetPeds[ji % jetPeds.length],
                    seed: ji * 2.1
                });
            }
        }

        // Spawn autonomous Canal/River Speedboats & Jet-Skis cruising directly underneath overwater bridges!
        if (this.bridgeMask) {
            const bridgeChannelPoints = [];
            for (let r = 8; r < MAP_ROWS - 8; r++) {
                for (let c = 8; c < MAP_COLS - 8; c++) {
                    const bm = this.bridgeMask[r * MAP_COLS + c];
                    if (bm === 1) {
                        // E-W bridge over N-S water channel: verify open water north & south of the bridge
                        if (this.surfaceGround[(r - 1) * MAP_COLS + c] === GROUND_TYPE.WATER &&
                            this.bridgeMask[r * MAP_COLS + (c - 1)] === 1 &&
                            this.bridgeMask[r * MAP_COLS + (c + 1)] === 1) {
                            let hSpan = 1;
                            while (r + hSpan < MAP_ROWS - 4 && this.bridgeMask[(r + hSpan) * MAP_COLS + c] === 1) hSpan++;
                            if (this.surfaceGround[(r + hSpan) * MAP_COLS + c] === GROUND_TYPE.WATER &&
                                this.surfaceGround[(r - 3) * MAP_COLS + c] === GROUND_TYPE.WATER &&
                                this.surfaceGround[(r + hSpan + 2) * MAP_COLS + c] === GROUND_TYPE.WATER) {
                                let cSpan = 1;
                                while (c + cSpan < MAP_COLS - 4 &&
                                    this.bridgeMask[r * MAP_COLS + (c + cSpan)] === 1 &&
                                    this.surfaceGround[(r - 1) * MAP_COLS + (c + cSpan)] === GROUND_TYPE.WATER &&
                                    this.surfaceGround[(r + hSpan) * MAP_COLS + (c + cSpan)] === GROUND_TYPE.WATER) {
                                    cSpan++;
                                }
                                const midX = (c + cSpan * 0.5) * TILE_SIZE;
                                const midY = (r + hSpan * 0.5) * TILE_SIZE;
                                if (!bridgeChannelPoints.some(p => Math.hypot(p.x - midX, p.y - midY) < 9.5 * TILE_SIZE)) {
                                    bridgeChannelPoints.push({ x: midX, y: midY, rx: 12, ry: (hSpan * 0.5 + 3.0) * TILE_SIZE });
                                }
                            }
                        }
                    } else if (bm === 2) {
                        // N-S bridge over E-W water channel: verify open water west & east of the bridge
                        if (this.surfaceGround[r * MAP_COLS + (c - 1)] === GROUND_TYPE.WATER &&
                            this.bridgeMask[(r - 1) * MAP_COLS + c] === 2 &&
                            this.bridgeMask[(r + 1) * MAP_COLS + c] === 2) {
                            let wSpan = 1;
                            while (c + wSpan < MAP_COLS - 4 && this.bridgeMask[r * MAP_COLS + (c + wSpan)] === 2) wSpan++;
                            if (this.surfaceGround[r * MAP_COLS + (c + wSpan)] === GROUND_TYPE.WATER &&
                                this.surfaceGround[r * MAP_COLS + (c - 3)] === GROUND_TYPE.WATER &&
                                this.surfaceGround[r * MAP_COLS + (c + wSpan + 2)] === GROUND_TYPE.WATER) {
                                let rSpan = 1;
                                while (r + rSpan < MAP_ROWS - 4 &&
                                    this.bridgeMask[(r + rSpan) * MAP_COLS + c] === 2 &&
                                    this.surfaceGround[(r + rSpan) * MAP_COLS + (c - 1)] === GROUND_TYPE.WATER &&
                                    this.surfaceGround[(r + rSpan) * MAP_COLS + (c + wSpan)] === GROUND_TYPE.WATER) {
                                    rSpan++;
                                }
                                const midX = (c + wSpan * 0.5) * TILE_SIZE;
                                const midY = (r + rSpan * 0.5) * TILE_SIZE;
                                if (!bridgeChannelPoints.some(p => Math.hypot(p.x - midX, p.y - midY) < 9.5 * TILE_SIZE)) {
                                    bridgeChannelPoints.push({ x: midX, y: midY, rx: (wSpan * 0.5 + 3.0) * TILE_SIZE, ry: 12 });
                                }
                            }
                        }
                    }
                }
            }
            for (let bi = 0; bi < bridgeChannelPoints.length; bi++) {
                const bp = bridgeChannelPoints[bi];
                this.jetSkiers.push({
                    x: bp.x,
                    y: bp.y,
                    z: 2.0,
                    rx: bp.rx,
                    ry: bp.ry,
                    speed: 0.72 + (bi % 3) * 0.14,
                    ped: jetPeds[bi % jetPeds.length],
                    isSpeedboat: (bi % 2 === 0),
                    seed: bi * 1.85 + 0.7
                });
            }
        }

        // 4B) Offshore Atlantic & Keys Parasailing Speedboats ("parasailBoats") & Vice Beach Sand Catch/Comber Games ("beachCatchGames")
        this.parasailBoats = [];
        const rawParasailBoats = [
            { c: 492.5, r: 125.0, rx: 16.0, ry: 72.0, speed: 0.52, color: [0.98, 0.28, 0.72], ped: "bikini_pink" },
            { c: 494.5, r: 178.0, rx: 18.0, ry: 78.0, speed: 0.48, color: [0.18, 0.92, 0.98], ped: "surfer_guy" },
            { c: 493.0, r: 228.0, rx: 16.0, ry: 74.0, speed: 0.55, color: [0.98, 0.86, 0.18], ped: "bikini_cyan" },
            { c: 495.0, r: 278.0, rx: 18.0, ry: 76.0, speed: 0.50, color: [0.32, 0.96, 0.56], ped: "bikini_yellow" },
            { c: 492.5, r: 326.0, rx: 16.0, ry: 68.0, speed: 0.54, color: [0.98, 0.42, 0.22], ped: "bikini_red" },
            { c: 286.0, r: 492.0, rx: 76.0, ry: 18.0, speed: 0.50, color: [0.98, 0.30, 0.78], ped: "bikini_pink" }
        ];
        for (let pi = 0; pi < rawParasailBoats.length; pi++) {
            const rp = rawParasailBoats[pi];
            const spWater = snapPxToCleanWater(rp.c * TILE_SIZE, rp.r * TILE_SIZE, 20);
            if (spWater) {
                this.parasailBoats.push({
                    x: spWater.x,
                    y: spWater.y,
                    z: 2.0,
                    rx: rp.rx,
                    ry: rp.ry,
                    speed: rp.speed,
                    color: rp.color,
                    ped: rp.ped,
                    seed: pi * 1.85
                });
            }
        }

        this.beachCatchGames = [];
        const rawBeachCatchGames = [
            { c: 468.5, r: 118.5, kind: "FOOTBALL_TOSS" },
            { c: 470.5, r: 152.5, kind: "FRISBEE_TOSS" },
            { c: 468.5, r: 192.5, kind: "METAL_DETECTOR" },
            { c: 474.5, r: 206.5, kind: "FOOTBALL_TOSS" },
            { c: 475.2, r: 222.5, kind: "FRISBEE_TOSS" },
            { c: 474.8, r: 238.5, kind: "METAL_DETECTOR" },
            { c: 475.5, r: 256.5, kind: "FOOTBALL_TOSS" },
            { c: 474.5, r: 272.5, kind: "FRISBEE_TOSS" },
            { c: 475.2, r: 286.5, kind: "METAL_DETECTOR" },
            { c: 474.5, r: 302.5, kind: "FOOTBALL_TOSS" },
            { c: 470.5, r: 318.5, kind: "FRISBEE_TOSS" },
            { c: 468.5, r: 336.5, kind: "METAL_DETECTOR" }
        ];
        for (let bi = 0; bi < rawBeachCatchGames.length; bi++) {
            const bg = rawBeachCatchGames[bi];
            const spSand = snapPxToCleanSand(bg.c * TILE_SIZE, bg.r * TILE_SIZE, false);
            if (!spSand) continue;
            if (this.beachVolleyballCourts.some(vc => Math.hypot(vc.x - spSand.x, vc.y - spSand.y) < 54)) continue;
            if (this.beachParties.some(bp => Math.hypot(bp.x - spSand.x, bp.y - spSand.y) < 48)) continue;
            if (this.muscleBeachGyms.some(gm => Math.hypot(gm.x - spSand.x, gm.y - spSand.y) < 48)) continue;
            if (this.beachCatchGames.some(other => Math.hypot(other.x - spSand.x, other.y - spSand.y) < 42)) continue;
            this.beachCatchGames.push({
                x: spSand.x,
                y: spSand.y,
                z: 2.0,
                kind: bg.kind,
                seed: bi * 1.65
            });
        }

        // 5) Wynwood Walls Street-Art Breakdance Cyphers, Lummus Park Promenade Benches, Club VIP Lines, Little Cuba Domino Crowds & Beach Social Circles ("streetEvents")
        this.streetEvents = [];
        const rawStreetEvents = [
            // Wynwood & Little Haiti Street-Art Mural + DJ Booth + Breakdancers
            { c: mx256(112.5), r: my256(71.5), kind: "WYNWOOD_CYPHER" },
            { c: mx256(124.5), r: my256(71.5), kind: "WYNWOOD_CYPHER" },
            { c: mx256(135.5), r: my256(72.5), kind: "WYNWOOD_CYPHER" },
            { c: mx256(101.5), r: my256(68.5), kind: "WYNWOOD_CYPHER" },
            { c: 212.5,        r: 128.5,       kind: "WYNWOOD_CYPHER" },
            { c: 274.5,        r: 171.5,       kind: "WYNWOOD_CYPHER" },
            { c: 295.5,        r: 185.5,       kind: "WYNWOOD_CYPHER" },
            { c: 311.5,        r: 173.5,       kind: "WYNWOOD_CYPHER" },
            // Lummus Park Promenade Benches (c = 448.84 backed flush against c = 449 grass lawn, facing West Math.PI; r % 8 === 0 between Royal Palms!)
            { c: 448.84, r: 168.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            { c: 448.84, r: 184.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            { c: 448.84, r: 208.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            { c: 448.84, r: 224.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            { c: 448.84, r: 240.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            { c: 448.84, r: 256.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            { c: 448.84, r: 272.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            { c: 448.84, r: 288.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            { c: 448.84, r: 304.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            { c: 448.84, r: 320.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            { c: 448.84, r: 336.5, kind: "PROMENADE_BENCH", ang: Math.PI, exactPos: true, grassCol: 449 },
            // Club VIP Velvet-Rope Queues & Bouncers (tucked along building facades on Ocean Drive, Collins Ave & Downtown Vice Nightclubs)
            { c: 443.24, r: 220.5, kind: "CLUB_VIP_LINE", exactPos: true },
            { c: 443.24, r: 262.5, kind: "CLUB_VIP_LINE", exactPos: true },
            { c: 443.24, r: 292.5, kind: "CLUB_VIP_LINE", exactPos: true },
            { c: 423.24, r: 228.5, kind: "CLUB_VIP_LINE" },
            { c: 423.24, r: 274.5, kind: "CLUB_VIP_LINE" },
            { c: 431.24, r: 244.5, kind: "CLUB_VIP_LINE" },
            { c: 431.24, r: 286.5, kind: "CLUB_VIP_LINE" },
            { c: 285.24, r: 212.5, kind: "CLUB_VIP_LINE" },
            { c: 299.24, r: 226.5, kind: "CLUB_VIP_LINE" },
            { c: 318.24, r: 214.5, kind: "CLUB_VIP_LINE" },
            // Little Cuba Calle Ocho Domino Park Tables
            { c: 280.5, r: 252.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 290.5, r: 256.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 299.5, r: 252.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 309.5, r: 258.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 285.5, r: 268.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 295.5, r: 272.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 304.5, r: 268.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 314.5, r: 274.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 280.5, r: 284.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 299.5, r: 286.5, kind: "LITTLE_CUBA_CROWD" },
            // Vice Beach Standing Social Circles on Clean Golden Sand East of the Coastal Dunes
            { c: 468.5, r: 106.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            { c: 471.2, r: 144.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            { c: 468.8, r: 176.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            { c: 472.2, r: 214.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            { c: 477.4, r: 230.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            { c: 472.0, r: 248.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            { c: 477.6, r: 262.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            { c: 472.4, r: 278.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            { c: 476.8, r: 292.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            { c: 471.8, r: 308.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            { c: 469.5, r: 324.5, kind: "BEACH_SOCIAL_CIRCLE", onSand: true },
            // Official GTA 6 Ocean Drive Promenade Screenshot: Florida Man with Green Iguana on Shoulder & Tourists Snapping Photos!
            { c: 448.35, r: 204.5, kind: "BOARDWALK_IGUANA_ACT", exactPos: true },
            { c: 448.35, r: 252.5, kind: "BOARDWALK_IGUANA_ACT", exactPos: true },
            { c: 448.35, r: 284.5, kind: "BOARDWALK_IGUANA_ACT", exactPos: true },
            { c: 448.35, r: 316.5, kind: "BOARDWALK_IGUANA_ACT", exactPos: true },
            // Official GTA 6 Ocean Drive Promenade Rollerbladers & Street Buskers
            { c: 448.45, r: 192.5, kind: "BOARDWALK_ROLLERBLADERS", exactPos: true },
            { c: 448.35, r: 220.5, kind: "BOARDWALK_BUSKER", exactPos: true },
            { c: 448.45, r: 236.5, kind: "BOARDWALK_ROLLERBLADERS", exactPos: true },
            { c: 448.35, r: 268.5, kind: "BOARDWALK_BUSKER", exactPos: true },
            { c: 448.45, r: 300.5, kind: "BOARDWALK_ROLLERBLADERS", exactPos: true },
            { c: 448.35, r: 332.5, kind: "BOARDWALK_BUSKER", exactPos: true },
            // Outdoor Miami Beach Yoga & Pilates Classes on Sand & Lummus Park Promenade
            { c: 448.5,  r: 182.5, kind: "BEACH_YOGA_CLASS" },
            { c: 448.5,  r: 254.5, kind: "BEACH_YOGA_CLASS" },
            { c: 448.5,  r: 322.5, kind: "BEACH_YOGA_CLASS" },
            { c: 356.5,  r: 168.5, kind: "BEACH_YOGA_CLASS" },
            { c: 467.5,  r: 128.5, kind: "BEACH_YOGA_CLASS", onSand: true },
            { c: 470.5,  r: 162.5, kind: "BEACH_YOGA_CLASS", onSand: true },
            { c: 473.5,  r: 196.5, kind: "BEACH_YOGA_CLASS", onSand: true },
            { c: 471.5,  r: 238.5, kind: "BEACH_YOGA_CLASS", onSand: true },
            { c: 473.5,  r: 284.5, kind: "BEACH_YOGA_CLASS", onSand: true },
            { c: 470.5,  r: 316.5, kind: "BEACH_YOGA_CLASS", onSand: true },
            // Miami Fashion & Influencer Photo Shoots (Photographer + Strobe Reflector + Posing Model)
            { c: 448.38, r: 176.5, kind: "FASHION_PHOTO_SHOOT", exactPos: true },
            { c: 448.38, r: 214.5, kind: "FASHION_PHOTO_SHOOT", exactPos: true },
            { c: 448.38, r: 246.5, kind: "FASHION_PHOTO_SHOOT", exactPos: true },
            { c: 448.38, r: 278.5, kind: "FASHION_PHOTO_SHOOT", exactPos: true },
            { c: 448.38, r: 310.5, kind: "FASHION_PHOTO_SHOOT", exactPos: true },
            { c: 225.5,  r: 142.5, kind: "FASHION_PHOTO_SHOOT" },
            { c: 245.5,  r: 156.5, kind: "FASHION_PHOTO_SHOOT" },
            // Street-Food Taco / Hot-Dog / Cafe Cubano Vendor Scenes (Cart + Vendor + Waiting Customers)
            { c: 448.5,  r: 210.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            { c: 448.5,  r: 244.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            { c: 448.5,  r: 292.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            { c: 443.5,  r: 194.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            { c: 443.5,  r: 234.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            { c: 218.5,  r: 128.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            { c: 290.5,  r: 185.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            { c: 306.5,  r: 173.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            // Latin Conga & Salsa Sidewalk Dance Circles (Espanola Way, Ocean Drive & Calle Ocho)
            { c: 448.38, r: 198.5, kind: "CONGA_SALSA_CIRCLE", exactPos: true },
            { c: 448.38, r: 262.5, kind: "CONGA_SALSA_CIRCLE", exactPos: true },
            { c: 448.38, r: 296.5, kind: "CONGA_SALSA_CIRCLE", exactPos: true },
            { c: 288.5,  r: 250.5, kind: "CONGA_SALSA_CIRCLE" },
            { c: 308.5,  r: 266.5, kind: "CONGA_SALSA_CIRCLE" },
            // South Little Cuba / Calle Ocho Sud (r = 300..336): Domino Tables, Ventanita Carts & Salsa
            { c: 252.5,  r: 304.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 268.5,  r: 312.5, kind: "LITTLE_CUBA_CROWD" },
            { c: 244.5,  r: 320.5, kind: "CONGA_SALSA_CIRCLE" },
            { c: 260.5,  r: 316.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            // Club Nine1Nine (North Beach VIP Nightclub): Velvet-Rope Bouncer Queue & Late-Night Taco Cart
            { c: 439.5,  r: 79.2,  kind: "CLUB_VIP_LINE" },
            { c: 444.5,  r: 80.5,  kind: "STREET_FOOD_VENDOR_SCENE" },
            { c: 443.5,  r: 96.5,  kind: "FASHION_PHOTO_SHOOT" },
            // Mambas Stadium Concourse (Hard Rock Stadium Tailgate & Fan Plazas)
            { c: 184.5,  r: 162.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            { c: 192.5,  r: 162.5, kind: "WYNWOOD_CYPHER" },
            { c: 188.5,  r: 182.2, kind: "STREET_FOOD_VENDOR_SCENE" },
            // VCIA International Airport Terminal Curbside Coffee / Refreshment Kiosks
            { c: 96.5,   r: 293.4, kind: "STREET_FOOD_VENDOR_SCENE" },
            { c: 138.5,  r: 293.4, kind: "STREET_FOOD_VENDOR_SCENE" },
            // Port Gellhorn & Hank's Waffles Highway Strip Stand
            { c: 82.5,   r: 214.5, kind: "STREET_FOOD_VENDOR_SCENE" },
            // Leonida Keys Island Towns (Key West Sloppy Joe's / Rusty Anchor Bar, Islamorada, Marathon, Key Largo)
            { c: 215.5,  r: 469.5, kind: "BOARDWALK_BUSKER", allowFieldTown: true },
            { c: 209.5,  r: 472.5, kind: "STREET_FOOD_VENDOR_SCENE", allowFieldTown: true },
            { c: 197.5,  r: 443.5, kind: "BOARDWALK_BUSKER", allowFieldTown: true },
            { c: 361.5,  r: 447.5, kind: "STREET_FOOD_VENDOR_SCENE", allowFieldTown: true },
            { c: 323.5,  r: 469.5, kind: "BOARDWALK_BUSKER", allowFieldTown: true },
            { c: 431.5,  r: 387.5, kind: "STREET_FOOD_VENDOR_SCENE", allowFieldTown: true }
        ];
        for (let ei = 0; ei < rawStreetEvents.length; ei++) {
            const ev = rawStreetEvents[ei];
            const rawX = ev.c * TILE_SIZE;
            const rawY = ev.r * TILE_SIZE;
            if (ev.onSand) {
                const spSand = snapPxToCleanSand(rawX, rawY, false);
                if (!spSand) continue;
                if (this.beachVolleyballCourts.some(vc => Math.hypot(vc.x - spSand.x, vc.y - spSand.y) < 54)) continue;
                if (this.beachParties.some(bp => Math.hypot(bp.x - spSand.x, bp.y - spSand.y) < 50)) continue;
                if (this.muscleBeachGyms.some(gm => Math.hypot(gm.x - spSand.x, gm.y - spSand.y) < 50)) continue;
                if (this.beachSunbathers.some(sb => Math.hypot(sb.x - spSand.x, sb.y - spSand.y) < 38)) continue;
                if (this.streetEvents.some(other => Math.hypot(other.x - spSand.x, other.y - spSand.y) < 42)) continue;
                this.streetEvents.push({ x: spSand.x, y: spSand.y, z: 2.0, kind: ev.kind, seed: ei * 1.9 });
            } else if (ev.exactPos) {
                const c0 = Math.floor(ev.c);
                const r0 = Math.floor(ev.r);
                if (!isSafePedTile(c0, r0, true)) continue;
                if (ev.grassCol !== undefined) {
                    const gBlk = this.getBlockInfo(ev.grassCol, r0, 1);
                    if (!gBlk || gBlk.lid !== 10) continue;
                }
                if (Array.isArray(this.vicePalms) && this.vicePalms.some(pm => Math.hypot(pm.x - rawX, pm.y - rawY) < 44)) continue;
                if (this.streetEvents.some(other => Math.hypot(other.x - rawX, other.y - rawY) < 48)) continue;
                this.streetEvents.push({ x: rawX, y: rawY, z: 2.0, kind: ev.kind, ang: ev.ang, seed: ei * 1.9 });
            } else {
                const sp = snapToVerifiedPed(rawX, rawY, 5, !ev.allowFieldTown);
                if (!sp) continue;
                if (ev.allowFieldTown && Array.isArray(this.vicePalms) && this.vicePalms.some(pm => Math.hypot(pm.x - sp.x, pm.y - sp.y) < 38)) continue;
                if (ev.kind === "LITTLE_CUBA_CROWD") {
                    const sc = Math.floor(sp.x / TILE_SIZE);
                    const sr = Math.floor(sp.y / TILE_SIZE);
                    const adjBld =
                        this.surfaceGround[(sr - 1) * MAP_COLS + sc] === GROUND_TYPE.BUILDING ||
                        this.surfaceGround[(sr + 1) * MAP_COLS + sc] === GROUND_TYPE.BUILDING ||
                        this.surfaceGround[sr * MAP_COLS + (sc - 1)] === GROUND_TYPE.BUILDING ||
                        this.surfaceGround[sr * MAP_COLS + (sc + 1)] === GROUND_TYPE.BUILDING;
                    const nearRoadCorner =
                        (this.surfaceGround[(sr - 1) * MAP_COLS + sc] === GROUND_TYPE.ROAD || this.surfaceGround[(sr + 1) * MAP_COLS + sc] === GROUND_TYPE.ROAD) &&
                        (this.surfaceGround[sr * MAP_COLS + (sc - 1)] === GROUND_TYPE.ROAD || this.surfaceGround[sr * MAP_COLS + (sc + 1)] === GROUND_TYPE.ROAD);
                    if (!adjBld || nearRoadCorner) continue;
                }
                if (this.streetEvents.some(other => Math.hypot(other.x - sp.x, other.y - sp.y) < 48)) continue;
                this.streetEvents.push({ x: sp.x, y: sp.y, z: 2.0, kind: ev.kind, ang: ev.ang, seed: ei * 1.9 });
            }
        }

        // 6) Mount Kalaga National Park Wilderness Campsites ("wildernessCamps")
        this.wildernessCamps = [];
        for (const [cc, rr] of [[49.5, 11.2], [62.5, 11.2], [50.5, 20.8], [62.2, 20.8], [74.5, 16.5]]) {
            const sp = snapToVerifiedPed(mx256(cc) * TILE_SIZE, my256(rr) * TILE_SIZE, 4);
            if (sp) {
                this.wildernessCamps.push({ x: sp.x, y: sp.y, z: 2.0, seed: cc + rr });
            }
        }

        // 7) Vice City Golf Club Putting Greens ("golfGreens")
        this.golfGreens = [];
        for (const [cc, rr] of [[144.8, 53.5], [151.8, 53.5], [144.8, 59.2], [151.8, 59.2]]) {
            const sp = snapToVerifiedPed(mx256(cc) * TILE_SIZE, my256(rr) * TILE_SIZE, 4);
            if (sp) {
                this.golfGreens.push({ x: sp.x, y: sp.y, z: 2.0, seed: cc * 3 + rr });
            }
        }

        // 8) Mambas Stadium Live Football Pitch Scrimmage ("stadiumScrimmage" inside the 13x11 emerald turf bowl at c=182..194, r=167..177)
        this.stadiumScrimmage = {
            x: 188.5 * TILE_SIZE,
            y: 172.5 * TILE_SIZE,
            z: 2.0
        };

        // 9) VCIA Airport, SERA Spaceport, Star Island & Vice Port Aviation Props ("airportProps")
        this.airportProps = [
            // Commercial Widebody Airliners at VCIA open tarmac aprons (zero road or 3D building overlap)
            { kind: "AIRLINER", c: 84.5,  r: 310.5, ang: 0,              scale: 1.55 },
            { kind: "AIRLINER", c: 100.5, r: 310.5, ang: Math.PI,        scale: 1.55 },
            { kind: "AIRLINER", c: 138.5, r: 310.5, ang: Math.PI,        scale: 1.55 },
            { kind: "AIRLINER", c: 95.5,  r: 320.0, ang: 0,              scale: 1.60 },
            { kind: "AIRLINER", c: 138.5, r: 320.0, ang: Math.PI,        scale: 1.60 },
            // VIP Executive Learjets outside Hangars & FBO Terminals
            { kind: "LEARJET",  c: 73.0,  r: 304.0, ang: Math.PI * 0.5,  scale: 1.35 },
            { kind: "LEARJET",  c: 73.0,  r: 324.0, ang: 0,              scale: 1.35 },
            { kind: "LEARJET",  c: 151.5, r: 304.0, ang: Math.PI,        scale: 1.35 },
            { kind: "LEARJET",  c: 118.0, r: 353.0, ang: -Math.PI * 0.5, scale: 1.35 },
            { kind: "LEARJET",  c: 448.0, r: 49.5,  ang: 0,              scale: 1.30 },
            // Helipads with Live Spinning-Rotor Helicopters
            { kind: "HELIPAD",  c: 122.5, r: 303.5, ang: 0.4,            scale: 1.25 },
            { kind: "HELIPAD",  c: 158.5, r: 291.5, ang: -0.6,           scale: 1.25 },
            { kind: "HELIPAD",  c: 463.5, r: 42.2,  ang: 0.2,            scale: 1.25 },
            { kind: "HELIPAD",  c: 338.5, r: 163.5, ang: -0.8,           scale: 1.25 },
            { kind: "HELIPAD",  c: 336.5, r: 318.5, ang: 0.5,            scale: 1.25 },
            { kind: "HELIPAD",  c: 62.0,  r: 90.5,  z: 5.08, ang: 1.1,   scale: 1.20, isRooftop: true }
        ].map((p, i) => ({
            kind: p.kind,
            x: p.c * TILE_SIZE,
            y: p.r * TILE_SIZE,
            z: p.z !== undefined ? p.z : 2.0,
            ang: p.ang,
            scale: p.scale,
            isRooftop: Boolean(p.isRooftop),
            seed: i * 1.7
        }));

        // 10) Leonida State Penitentiary Fenced Security Compound, Searchlights & Exercise Yard ("prisonCompound")
        const prisX0 = 56.15 * TILE_SIZE, prisY0 = 76.15 * TILE_SIZE, prisX1 = 68.85 * TILE_SIZE, prisY1 = 146.85 * TILE_SIZE, prisMidY = 103.5 * TILE_SIZE;
        const prisInX0 = 56.92 * TILE_SIZE, prisInX1 = 68.08 * TILE_SIZE, prisInY1 = 145.92 * TILE_SIZE;
        this.prisonCompound = {
            x0: prisX0,
            y0: prisY0,
            x1: prisX1,
            y1: prisY1,
            inX0: prisInX0,
            inX1: prisInX1,
            inY1: prisInY1,
            midY: prisMidY,
            courtX: 62.0 * TILE_SIZE,
            courtY: 123.5 * TILE_SIZE,
            z: 2.0,
            spans: [
                // Outer Maximum-Security Perimeter Fence (with North Sally-Port Gatehouse at c=60.8..63.2)
                { xA: prisX0,           yA: prisY0,   xB: 60.8 * TILE_SIZE, yB: prisY0,   isPrison: true },
                { xA: 63.2 * TILE_SIZE, yA: prisY0,   xB: prisX1,           yB: prisY0,   isPrison: true },
                { xA: prisX1,           yA: prisY0,   xB: prisX1,           yB: prisY1,   isPrison: true },
                { xA: prisX0,           yA: prisY1,   xB: prisX1,           yB: prisY1,   isPrison: true },
                { xA: prisX0,           yA: prisY0,   xB: prisX0,           yB: prisY1,   isPrison: true },
                // Inner Razor-Wire Security Fence (Double-Fence No-Man's-Land along East, West & South perimeter)
                { xA: prisInX1,         yA: prisY0,   xB: prisInX1,         yB: prisInY1, isPrison: true },
                { xA: prisInX0,         yA: prisY0,   xB: prisInX0,         yB: prisInY1, isPrison: true },
                { xA: prisInX0,         yA: prisInY1, xB: prisInX1,         yB: prisInY1, isPrison: true },
                // Internal Courtyard Security Divider (y = 103.5) with guarded center sally-port at c=61.0..63.0
                { xA: prisInX0,         yA: prisMidY, xB: 61.0 * TILE_SIZE, yB: prisMidY, isPrison: true },
                { xA: 63.0 * TILE_SIZE, yA: prisMidY, xB: prisInX1,         yB: prisMidY, isPrison: true }
            ],
            // Solid thick AABB barrier boxes: 100% impossible to tunnel through or exit-vehicle through along all walls!
            barrierBoxes: [
                // West Double-Fence Wall (58px thick solid barrier)
                { minX: 56.05 * TILE_SIZE, maxX: 56.98 * TILE_SIZE, minY: 76.05 * TILE_SIZE, maxY: 146.95 * TILE_SIZE },
                // East Double-Fence Wall (58px thick solid barrier blocking the entire East side & c=68 strip)
                { minX: 68.02 * TILE_SIZE, maxX: 68.95 * TILE_SIZE, minY: 76.05 * TILE_SIZE, maxY: 146.95 * TILE_SIZE },
                // South Double-Fence Wall (62px thick solid barrier)
                { minX: 56.05 * TILE_SIZE, maxX: 68.95 * TILE_SIZE, minY: 145.88 * TILE_SIZE, maxY: 146.95 * TILE_SIZE },
                // North-West & North-East Perimeter Walls
                { minX: 56.05 * TILE_SIZE, maxX: 60.85 * TILE_SIZE, minY: 76.05 * TILE_SIZE, maxY: 76.92 * TILE_SIZE },
                { minX: 63.15 * TILE_SIZE, maxX: 68.95 * TILE_SIZE, minY: 76.05 * TILE_SIZE, maxY: 76.92 * TILE_SIZE },
                // North Main Gatehouse Steel-Bar Vehicle Barrier (blocks 100% of cars/bikes; allows on-foot breach with 3★ alarm)
                { minX: 60.80 * TILE_SIZE, maxX: 63.20 * TILE_SIZE, minY: 76.08 * TILE_SIZE, maxY: 76.85 * TILE_SIZE, vehiclesOnly: true },
                // Internal Courtyard Divider Walls (y = 103.5) + Vehicle Barrier at center gate
                { minX: 56.05 * TILE_SIZE, maxX: 61.00 * TILE_SIZE, minY: 103.15 * TILE_SIZE, maxY: 103.85 * TILE_SIZE },
                { minX: 63.00 * TILE_SIZE, maxX: 68.95 * TILE_SIZE, minY: 103.15 * TILE_SIZE, maxY: 103.85 * TILE_SIZE },
                { minX: 60.95 * TILE_SIZE, maxX: 63.05 * TILE_SIZE, minY: 103.18 * TILE_SIZE, maxY: 103.82 * TILE_SIZE, vehiclesOnly: true }
            ],
            gates: [
                { x: 62.0 * TILE_SIZE, y: prisY0,   w: 2.4 * TILE_SIZE, boothX: 60.1 * TILE_SIZE, boothY: 76.5 * TILE_SIZE, label: "PENITENTIARY MAIN SALLY-PORT" },
                { x: 62.0 * TILE_SIZE, y: prisMidY, w: 2.0 * TILE_SIZE, boothX: 60.2 * TILE_SIZE, boothY: 103.5 * TILE_SIZE, label: "YARD SECURITY CHECKPOINT" }
            ],
            towers: [
                { x: 56.55 * TILE_SIZE, y: 76.6 * TILE_SIZE,  baseAng: 0.7 },
                { x: 68.45 * TILE_SIZE, y: 76.6 * TILE_SIZE,  baseAng: 2.4 },
                { x: 56.55 * TILE_SIZE, y: 103.5 * TILE_SIZE, baseAng: 0.2 },
                { x: 68.45 * TILE_SIZE, y: 103.5 * TILE_SIZE, baseAng: 2.8 },
                { x: 56.55 * TILE_SIZE, y: 124.5 * TILE_SIZE, baseAng: -0.2 },
                { x: 68.45 * TILE_SIZE, y: 124.5 * TILE_SIZE, baseAng: -2.8 },
                { x: 56.55 * TILE_SIZE, y: 146.3 * TILE_SIZE, baseAng: -0.7 },
                { x: 68.45 * TILE_SIZE, y: 146.3 * TILE_SIZE, baseAng: -2.4 }
            ]
        };

        // 10B) VCIA International Airport 3D Perimeter Security Fence, Guardhouse Checkpoints, Animated Boom Barriers & Tarmac Trespass Zone ("airportCompound")
        const airX0 = 64.25 * TILE_SIZE, airY0 = 299.25 * TILE_SIZE, airX1 = 165.75 * TILE_SIZE, airY1 = 368.75 * TILE_SIZE;
        this.airportCompound = {
            x0: airX0,
            y0: airY0,
            x1: airX1,
            y1: airY1,
            z: 2.0,
            spans: [
                // North Perimeter Fence (y = 299.25) with 5 road checkpoints
                { xA: airX0,             yA: airY0, xB: 75.8 * TILE_SIZE,  yB: airY0 },
                { xA: 78.2 * TILE_SIZE,  yA: airY0, xB: 109.8 * TILE_SIZE, yB: airY0 },
                { xA: 112.2 * TILE_SIZE, yA: airY0, xB: 125.6 * TILE_SIZE, yB: airY0 },
                { xA: 130.4 * TILE_SIZE, yA: airY0, xB: 147.8 * TILE_SIZE, yB: airY0 },
                { xA: 150.2 * TILE_SIZE, yA: airY0, xB: airX1,             yB: airY0 },
                // South Perimeter Fence (y = 368.75) with South Cargo Gate at c=126..130
                { xA: airX0,             yA: airY1, xB: 125.6 * TILE_SIZE, yB: airY1 },
                { xA: 130.4 * TILE_SIZE, yA: airY1, xB: airX1,             yB: airY1 },
                // West & East Continuous Perimeter Fences
                { xA: airX0,             yA: airY0, xB: airX0,             yB: airY1 },
                { xA: airX1,             yA: airY0, xB: airX1,             yB: airY1 }
            ],
            gates: [
                { x: 77.0 * TILE_SIZE,  y: airY0, w: 2.4 * TILE_SIZE, boothX: 75.1 * TILE_SIZE,  boothY: 300.2 * TILE_SIZE, guardAng: 0,       name: "WEST HANGAR GATE" },
                { x: 111.0 * TILE_SIZE, y: airY0, w: 2.4 * TILE_SIZE, boothX: 109.1 * TILE_SIZE, boothY: 300.2 * TILE_SIZE, guardAng: 0,       name: "CENTRAL APRON GATE" },
                { x: 128.0 * TILE_SIZE, y: airY0, w: 4.8 * TILE_SIZE, boothX: 124.8 * TILE_SIZE, boothY: 300.3 * TILE_SIZE, guardAng: 0,       name: "MAIN TERMINAL CHECKPOINT" },
                { x: 149.0 * TILE_SIZE, y: airY0, w: 2.4 * TILE_SIZE, boothX: 147.1 * TILE_SIZE, boothY: 300.2 * TILE_SIZE, guardAng: 0,       name: "EAST CARGO GATE" },
                { x: 128.0 * TILE_SIZE, y: airY1, w: 4.8 * TILE_SIZE, boothX: 124.8 * TILE_SIZE, boothY: 367.7 * TILE_SIZE, guardAng: Math.PI, name: "SOUTH RUNWAY CHECKPOINT" }
            ],
            patrolGuards: [
                { x: 79.0 * TILE_SIZE,  y: 300.6 * TILE_SIZE, dx: 0,  dy: 28, seed: 0.2 },
                { x: 113.0 * TILE_SIZE, y: 300.6 * TILE_SIZE, dx: 0,  dy: 28, seed: 1.5 },
                { x: 131.2 * TILE_SIZE, y: 300.6 * TILE_SIZE, dx: 26, dy: 0,  seed: 2.8 },
                { x: 151.0 * TILE_SIZE, y: 300.6 * TILE_SIZE, dx: 0,  dy: 28, seed: 4.1 },
                { x: 131.2 * TILE_SIZE, y: 367.4 * TILE_SIZE, dx: 26, dy: 0,  seed: 5.3 }
            ]
        };
        // 10C) SERA Space Center (Cape Canaveral / Cape Leonida) Restricted Federal Launch Complex ("seraCompound")
        const seraX0 = 458.25 * TILE_SIZE, seraY0 = 22.25 * TILE_SIZE, seraX1 = 480.75 * TILE_SIZE, seraY1 = 44.75 * TILE_SIZE;
        const seraInX0 = 458.95 * TILE_SIZE, seraInY0 = 22.95 * TILE_SIZE, seraInX1 = 480.05 * TILE_SIZE, seraInY1 = 44.05 * TILE_SIZE;
        this.seraCompound = {
            x0: seraX0,
            y0: seraY0,
            x1: seraX1,
            y1: seraY1,
            inX0: seraInX0,
            inY0: seraInY0,
            inX1: seraInX1,
            inY1: seraInY1,
            z: 2.0,
            spans: [
                // Outer High-Security Double-Fence with Razor Wire (West Main Checkpoint Opening at y=33.8..36.2)
                { xA: seraX0, yA: seraY0,             xB: seraX1, yB: seraY0,             isPrison: true },
                { xA: seraX1, yA: seraY0,             xB: seraX1, yB: seraY1,             isPrison: true },
                { xA: seraX0, yA: seraY1,             xB: seraX1, yB: seraY1,             isPrison: true },
                { xA: seraX0, yA: seraY0,             xB: seraX0, yB: 33.8 * TILE_SIZE,   isPrison: true },
                { xA: seraX0, yA: 36.2 * TILE_SIZE,   xB: seraX0, yB: seraY1,             isPrison: true },
                // Inner Razor-Wire Security Perimeter Fence
                { xA: seraInX0, yA: seraInY0,           xB: seraInX1, yB: seraInY0,           isPrison: true },
                { xA: seraInX1, yA: seraInY0,           xB: seraInX1, yB: seraInY1,           isPrison: true },
                { xA: seraInX0, yA: seraInY1,           xB: seraInX1, yB: seraInY1,           isPrison: true },
                { xA: seraInX0, yA: seraInY0,           xB: seraInX0, yB: 33.8 * TILE_SIZE,   isPrison: true },
                { xA: seraInX0, yA: 36.2 * TILE_SIZE,   xB: seraInX0, yB: seraInY1,           isPrison: true }
            ],
            // Solid thick AABB barrier boxes around all 4 sides — entry ONLY via West Security Checkpoint (y = 33.8..36.2)!
            barrierBoxes: [
                // North Double-Fence Blast Wall
                { minX: 458.15 * TILE_SIZE, maxX: 480.85 * TILE_SIZE, minY: 22.15 * TILE_SIZE, maxY: 23.02 * TILE_SIZE },
                // South Double-Fence Blast Wall
                { minX: 458.15 * TILE_SIZE, maxX: 480.85 * TILE_SIZE, minY: 43.98 * TILE_SIZE, maxY: 44.85 * TILE_SIZE },
                // East Atlantic Shoreline Double-Fence Blast Wall
                { minX: 479.98 * TILE_SIZE, maxX: 480.85 * TILE_SIZE, minY: 22.15 * TILE_SIZE, maxY: 44.85 * TILE_SIZE },
                // West-North Double-Fence Blast Wall (north of Main Security Gatehouse)
                { minX: 458.15 * TILE_SIZE, maxX: 459.02 * TILE_SIZE, minY: 22.15 * TILE_SIZE, maxY: 33.75 * TILE_SIZE },
                // West-South Double-Fence Blast Wall (south of Main Security Gatehouse)
                { minX: 458.15 * TILE_SIZE, maxX: 459.02 * TILE_SIZE, minY: 36.25 * TILE_SIZE, maxY: 44.85 * TILE_SIZE }
            ],
            gates: [
                {
                    x: 458.6 * TILE_SIZE,
                    y: 35.0 * TILE_SIZE,
                    w: 2.4 * TILE_SIZE,
                    boothX: 459.45 * TILE_SIZE,
                    boothY: 33.15 * TILE_SIZE,
                    guardAng: Math.PI,
                    isVerticalGate: true,
                    name: "SERA MAIN SECURITY CHECKPOINT"
                }
            ],
            towers: [
                { x: 458.65 * TILE_SIZE, y: 22.65 * TILE_SIZE, baseAng: 0.75 },
                { x: 480.35 * TILE_SIZE, y: 22.65 * TILE_SIZE, baseAng: 2.35 },
                { x: 458.65 * TILE_SIZE, y: 44.35 * TILE_SIZE, baseAng: -0.75 },
                { x: 480.35 * TILE_SIZE, y: 44.35 * TILE_SIZE, baseAng: -2.35 }
            ],
            patrolGuards: [
                { x: 460.1 * TILE_SIZE, y: 33.6 * TILE_SIZE, dx: 0,  dy: 22, seed: 0.8 },
                { x: 460.1 * TILE_SIZE, y: 36.4 * TILE_SIZE, dx: 0,  dy: -22, seed: 2.1 },
                { x: 463.5 * TILE_SIZE, y: 29.8 * TILE_SIZE, dx: 34, dy: 0,  seed: 3.4 },
                { x: 469.2 * TILE_SIZE, y: 35.0 * TILE_SIZE, dx: 0,  dy: 36, seed: 4.7 }
            ]
        };
        this.securityFenceSpans = [
            ...this.prisonCompound.spans,
            ...this.airportCompound.spans,
            ...this.seraCompound.spans
        ];
        this.securityBarrierBoxes = [
            ...this.prisonCompound.barrierBoxes,
            ...this.seraCompound.barrierBoxes
        ];

        // 11) Vice Port, Port Gellhorn, Ambrosia Refinery & Island Marina Cargo Barges, Containers & Boats ("portTerminals")
        this.portTerminals = [
            // Deepwater Panamax Container Freighters moored parallel to West & East Quays (100% in clean open water gt=1)
            // Panamax-class liners are now drawn at true port scale (~9 tiles long, ~3 tiles beam) and sit flush against the quay walls
            { kind: "BARGE",      c: 326.9, r: 307.0, ang: -Math.PI * 0.5, scale: 5.5 }, // Vice Port West Berth #1 (aligned with NW gantry crane)
            { kind: "BARGE",      c: 326.9, r: 326.0, ang: -Math.PI * 0.5, scale: 5.5 }, // Vice Port West Berth #2 (aligned with SW gantry cranes)
            { kind: "BARGE",      c: 361.0, r: 309.0, ang: -Math.PI * 0.5, scale: 5.5 }, // Vice Port North-East Berth #3 (quay r=299..319)
            { kind: "BARGE",      c: 363.0, r: 329.0, ang:  Math.PI * 0.5, scale: 5.5 }, // Vice Port South-East Berth #4 (quay r=321..337)
            { kind: "BARGE",      c: 15.0,  r: 186.5, ang: Math.PI,        scale: 5.0 },
            { kind: "BARGE",      c: 38.0,  r: 209.5, ang: 0,              scale: 5.0 },
            { kind: "BARGE",      c: 38.0,  r: 253.5, ang: Math.PI,        scale: 5.0 },
            { kind: "BARGE",      c: 139.5, r: 100.5, ang: -Math.PI * 0.5, scale: 3.0 },
            { kind: "BARGE",      c: 137.0, r: 125.0, ang: Math.PI * 0.5,  scale: 3.0 },
            // Vice Port Block 1 — North-West Waterfront Quay Container Apron (aligned N-S behind NW Gantry Crane at c = 332..334)
            { kind: "CONTAINERS", c: 332.2, r: 301.2, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 333.8, r: 301.2, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 332.2, r: 304.8, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 332.2, r: 310.2, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 333.8, r: 310.2, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 332.2, r: 312.5, ang: Math.PI * 0.5,  scale: 1.25 },
            // Vice Port Block 2 — North-East Deepwater Quay Container Apron (aligned N-S behind NE Gantry Crane at c = 354..356)
            { kind: "CONTAINERS", c: 354.2, r: 301.8, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 356.2, r: 301.8, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 354.2, r: 305.0, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 354.2, r: 309.2, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 356.2, r: 309.2, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 354.2, r: 313.5, ang: Math.PI * 0.5,  scale: 1.25 },
            // Vice Port Block 3 — South-West Waterfront Quay Container Apron (aligned N-S behind SW Gantry Crane at c = 332..334)
            { kind: "CONTAINERS", c: 332.2, r: 318.0, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 333.8, r: 318.0, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 332.2, r: 321.2, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 332.2, r: 325.2, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 333.8, r: 325.2, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 332.2, r: 329.5, ang: Math.PI * 0.5,  scale: 1.25 },
            // Vice Port Block 4 — South-East Deepwater Quay Container Apron (aligned N-S behind SE Gantry Crane at c = 356..358)
            { kind: "CONTAINERS", c: 356.0, r: 322.8, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 358.0, r: 322.8, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 356.0, r: 326.2, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 356.0, r: 330.5, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 358.0, r: 330.5, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 358.0, r: 334.2, ang: Math.PI * 0.5,  scale: 1.25 },
            // Port Gellhorn & Ambrosia Refinery Container Stacks
            { kind: "CONTAINERS", c: 58.5,  r: 204.5, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 58.5,  r: 212.5, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 58.5,  r: 244.5, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 79.5,  r: 232.5, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 79.5,  r: 242.5, ang: Math.PI * 0.5,  scale: 1.25 },
            { kind: "CONTAINERS", c: 151.5, r: 107.5, ang: Math.PI * 0.5,  scale: 1.20 },
            { kind: "CONTAINERS", c: 152.5, r: 114.5, ang: Math.PI * 0.5,  scale: 1.20 },
            // Moored Harbor Yachts beside island piers (the speedboats moored next to them are drivable SPEEDBOAT vehicles spawned in game.js)
            { kind: "YACHT",      c: 105.5, r: 105.2, ang: Math.PI,        scale: 1.25 },
            { kind: "YACHT",      c: 373.5, r: 116.0, ang: 0,              scale: 1.30 },
            { kind: "YACHT",      c: 379.5, r: 208.0, ang: 0,              scale: 1.30 },
            { kind: "YACHT",      c: 454.0, r: 394.0, ang: 0,              scale: 1.30 },
            { kind: "YACHT",      c: 396.0, r: 452.0, ang: 0,              scale: 1.30 },
            { kind: "YACHT",      c: 269.0, r: 496.5, ang: Math.PI * 0.5,  scale: 1.25 }
        ].map((p, i) => ({
            kind: p.kind,
            x: p.c * TILE_SIZE,
            y: p.r * TILE_SIZE,
            z: 2.0,
            ang: p.ang,
            scale: p.scale,
            seed: i * 2.3
        }));

        // 12) GTA 6 Grassrivers & Lake Leonida High-Speed Swamp Airboats ("evergladesAirboats")
        this.evergladesAirboats = [];
        const rawAirboats = [
            { c: 86.0,  r: 402.0, rx: 34, ry: 22, speed: 1.15 },
            { c: 145.0, r: 412.0, rx: 32, ry: 20, speed: 1.25 },
            { c: 76.0,  r: 434.0, rx: 28, ry: 18, speed: 1.20 },
            { c: 168.0, r: 454.0, rx: 30, ry: 18, speed: 1.18 },
            { c: 112.0, r: 138.0, rx: 28, ry: 24, speed: 1.22 },
            { c: 120.0, r: 184.0, rx: 30, ry: 24, speed: 1.16 },
            { c: 132.0, r: 258.0, rx: 26, ry: 18, speed: 1.20 }
        ];
        for (let ai = 0; ai < rawAirboats.length; ai++) {
            const ab = rawAirboats[ai];
            const sw = snapPxToCleanWater(ab.c * TILE_SIZE, ab.r * TILE_SIZE);
            if (sw) {
                this.evergladesAirboats.push({
                    x: sw.x,
                    y: sw.y,
                    z: 2.0,
                    rx: ab.rx,
                    ry: ab.ry,
                    speed: ab.speed,
                    seed: ai * 2.7
                });
            }
        }

        // 13) GTA 6 Trailer 1 "NINE 1 NINE" Sky-Banner Tow Planes ("bannerPlanes") & Moored Seaplanes ("mooredSeaplanes")
        this.bannerPlanes = [
            // Plane 1: Cruising N <-> S along the Vice Beach & Ocean Drive coastline
            { x0: 492 * TILE_SIZE, y0: 72 * TILE_SIZE,  x1: 492 * TILE_SIZE, y1: 356 * TILE_SIZE, z: 4.65, speed: 0.042, seed: 0.0 },
            // Plane 2: Cruising N <-> S over Biscayne Bay, Star Island & Vice Port
            { x0: 332 * TILE_SIZE, y0: 84 * TILE_SIZE,  x1: 332 * TILE_SIZE, y1: 344 * TILE_SIZE, z: 4.65, speed: 0.046, seed: 1.8 },
            // Plane 3: Cruising W <-> E across Lake Leonida, Wynwood & Club Nine 1 Nine
            { x0: 108 * TILE_SIZE, y0: 88 * TILE_SIZE,  x1: 468 * TILE_SIZE, y1: 88 * TILE_SIZE,  z: 4.75, speed: 0.038, seed: 3.4 }
        ];
        // 13B) GTA 6 Trailer 1 (0:44) VCPD & News Aerial Searchlight Helicopters ("aerialSearchHelis") & Vice Beach Seagull / Pelican Flocks ("seagullFlocks")
        this.aerialSearchHelis = [
            // Heli 1: Patrolling Crosstown, Wynwood & Little Cuba
            { cx: 245.0 * TILE_SIZE, cy: 195.0 * TILE_SIZE, rx: 460.0, ry: 340.0, z: 4.55, speed: 0.24, seed: 0.0 },
            // Heli 2: Patrolling Ocean Drive, South Beach & Vice Port
            { cx: 418.0 * TILE_SIZE, cy: 256.0 * TILE_SIZE, rx: 320.0, ry: 440.0, z: 4.58, speed: 0.22, seed: 2.1 },
            // Heli 3: Patrolling Port Gellhorn & Lake Leonida South Shore
            { cx: 92.0 * TILE_SIZE,  cy: 215.0 * TILE_SIZE, rx: 340.0, ry: 280.0, z: 4.52, speed: 0.25, seed: 4.2 }
        ];
        this.seagullFlocks = [
            { x: 472.0 * TILE_SIZE, y: 112.0 * TILE_SIZE, z: 2.0, count: 6, seed: 0.3 },
            { x: 474.5 * TILE_SIZE, y: 168.0 * TILE_SIZE, z: 2.0, count: 7, seed: 1.4 },
            { x: 466.0 * TILE_SIZE, y: 195.0 * TILE_SIZE, z: 2.0, count: 8, seed: 2.5 }, // Vice Pier
            { x: 475.0 * TILE_SIZE, y: 234.0 * TILE_SIZE, z: 2.0, count: 6, seed: 3.6 },
            { x: 475.5 * TILE_SIZE, y: 284.0 * TILE_SIZE, z: 2.0, count: 7, seed: 4.7 },
            { x: 473.0 * TILE_SIZE, y: 332.0 * TILE_SIZE, z: 2.0, count: 6, seed: 5.8 },
            { x: 222.0 * TILE_SIZE, y: 476.0 * TILE_SIZE, z: 2.0, count: 7, seed: 1.9 }, // Key Lento Marina
            { x: 356.0 * TILE_SIZE, y: 318.0 * TILE_SIZE, z: 2.0, count: 6, seed: 3.1 }  // Vice Port Quay
        ];
        this.mooredSeaplanes = [
            { c: 101.5, r: 102.5, ang: 0 },
            { c: 336.0, r: 158.0, ang: Math.PI * 0.25 },
            { c: 376.5, r: 118.5, ang: -Math.PI * 0.5 },
            { c: 456.0, r: 396.5, ang: -Math.PI * 0.5 },
            { c: 396.0, r: 456.5, ang: 0 },
            { c: 190.0, r: 470.0, ang: 0 }
        ].map((sp, i) => ({
            x: sp.c * TILE_SIZE,
            y: sp.r * TILE_SIZE,
            z: 2.0,
            ang: sp.ang,
            seed: i * 1.9
        }));

        // 14) GTA 6 Street Takeovers / Sideshow Drift Donuts ("streetTakeovers" — ONLY in wide-open off-road plazas with zero buildings/doors/cars!)
        this.streetTakeovers = [
            { c: 224.5, r: 111.5, carSpr: "13", seed: 1.5 }, // Little Haiti Cultural Plaza Center
            { c: 82.5,  r: 214.5, carSpr: "1",  seed: 3.1 }, // Port Gellhorn South Industrial Plaza (East of Hank's Waffles)
            { c: 150.5, r: 123.5, carSpr: "4",  seed: 0.0 }, // Ambrosia Refinery Open Concrete Yard
            { c: 336.5, r: 329.5, carSpr: "6",  seed: 4.4 }  // Vice Port Industrial Concrete Yard
        ].map((st) => ({
            x: st.c * TILE_SIZE,
            y: st.r * TILE_SIZE,
            z: 2.0,
            carSpr: st.carSpr,
            seed: st.seed
        }));

        // 15) Port Gellhorn Super-Speedway Stock-Car Race & Thrillbilly Mud Park Figure-8 Monster Mudders ("trackRacers")
        this.trackRacers = {
            speedway: {
                cx: 57.0 * TILE_SIZE,
                cy: 174.5 * TILE_SIZE,
                rx: 24.5 * TILE_SIZE,
                ry: 17.5 * TILE_SIZE,
                z: 2.04,
                cars: ["0", "1", "4", "6", "13", "14"]
            },
            mudPark: {
                disabled: true, cxW: 78.0 * TILE_SIZE,
                cxE: 102.0 * TILE_SIZE,
                cy:  464.0 * TILE_SIZE,
                rx:  10.0 * TILE_SIZE,
                ry:  8.5 * TILE_SIZE,
                z:   2.0,
                trucks: ["25", "27", "33", "21"]
            }
        };

        // 16) Leonida Keys, Ocean Drive Beachfront & Gator Island Thatched Tiki Bars ("tikiBars" — 100% open beach/island spots)
        this.tikiBars = [
            { c: 434.5, r: 395.5, ang: 0 },
            { c: 403.5, r: 427.5, ang: 0 },
            { c: 366.5, r: 455.5, ang: 0 },
            { c: 328.5, r: 477.5, ang: 0 },
            { c: 269.5, r: 477.5, ang: 0 },
            { c: 220.5, r: 477.5, ang: 0 },
            { c: 124.5, r: 108.5, ang: 0 },
            { c: 465.5, r: 155.5, ang: Math.PI * 0.5 },
            { c: 465.5, r: 185.5, ang: Math.PI * 0.5 },
            { c: 465.5, r: 225.5, ang: Math.PI * 0.5 },
            { c: 465.5, r: 282.5, ang: Math.PI * 0.5 },
            { c: 228.5, r: 108.5, ang: 0 }
        ].map((tb, ti) => ({
            x: tb.c * TILE_SIZE,
            y: tb.r * TILE_SIZE,
            z: 2.0,
            ang: tb.ang,
            seed: ti * 1.7
        }));

        // 17B) GTA 6 Leonida True 3D Volumetric Architectural Estates & Waterfront Mansions (23 Verified Estates across 7 Districts)
        // 1:1 Game Scale (TILE_SIZE = 64, vehicles = 58x28 px, peds = 24x24 px):
        // Multi-story 3D vertical walls + overhanging sloped/cantilevered roofs + pools, moored boats & drivable driveway cars!
        this.residentialHouses = [
            // =====================================================================
            // 1. STAR ISLAND BILLIONAIRE WATERFRONT ESTATES (3 Grand Estates)
            // =====================================================================
            {
                id: "star_vercetti_palazzo",
                name: "Villa de la Rosa — Star Island Grand Palazzo",
                district: "STAR ISLAND",
                kind: "mansion_star_island",
                c: 351.2, r: 166.5,
                x: 351.2 * TILE_SIZE, y: 166.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 1.0, hw: 142, hh: 84,
                pool: { dx: 0, dy: -136, scale: 0.90 },
                drivewayCars: [
                    { sprIdx: 0, dx: -82, dy: 168, ang: 0 },
                    { sprIdx: 6, dx: 82, dy: 168, ang: Math.PI }
                ],
                dockBoat: { spr: "speedboat_v8", dx: 180, dy: -180, ang: 0 }
            },
            {
                id: "star_south_palazzo",
                name: "Villa di Leonida — South Star Island Palazzo",
                district: "STAR ISLAND",
                kind: "mansion_star_island",
                c: 351.2, r: 181.5,
                x: 351.2 * TILE_SIZE, y: 181.5 * TILE_SIZE, z: 2.0,
                ang: Math.PI, scale: 1.0, hw: 142, hh: 84,
                pool: { dx: 0, dy: -136, scale: 0.90 },
                drivewayCars: [
                    { sprIdx: 4, dx: -82, dy: 168, ang: 0 },
                    { sprIdx: 1, dx: 82, dy: 168, ang: Math.PI }
                ],
                dockBoat: { spr: "speedboat_v8", dx: -160, dy: -220, ang: 0 }
            },
            {
                id: "star_southwest_modern",
                name: "Biscayne Bay Minimalist Glass Villa",
                district: "STAR ISLAND",
                kind: "mansion_modern_luxury",
                c: 338.8, r: 180.5,
                x: 338.8 * TILE_SIZE, y: 180.5 * TILE_SIZE, z: 2.0,
                ang: Math.PI, scale: 0.94, hw: 116, hh: 74,
                pool: { dx: 0, dy: -124, scale: 0.85 },
                drivewayCars: [
                    { sprIdx: 1, dx: -64, dy: 154, ang: 0 }
                ],
                dockBoat: { spr: "jetski_neon", dx: 150, dy: -180, ang: 0 }
            },

            // =====================================================================
            // 2. VENETIAN ISLES WATERFRONT VILLAS (4 Luxury Canal & Bay Estates)
            // =====================================================================
            {
                id: "venetian_north_villa_1",
                name: "San Marco Island Waterfront Villa",
                district: "VENETIAN ISLES",
                kind: "house_canal_villa",
                c: 393.5, r: 120.5,
                x: 393.5 * TILE_SIZE, y: 120.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 0.95, hw: 108, hh: 70,
                pool: { dx: 0, dy: -120, scale: 0.84 },
                drivewayCars: [
                    { sprIdx: 6, dx: -64, dy: 150, ang: 0 }
                ],
                dockBoat: { spr: "jetski_neon", dx: 0, dy: -220, ang: 0 }
            },
            {
                id: "venetian_north_modern",
                name: "Biscayne Island Contemporary Residence",
                district: "VENETIAN ISLES",
                kind: "mansion_modern_luxury",
                c: 400.2, r: 126.8,
                x: 400.2 * TILE_SIZE, y: 126.8 * TILE_SIZE, z: 2.0,
                ang: Math.PI, scale: 0.92, hw: 114, hh: 72,
                drivewayCars: [
                    { sprIdx: 0, dx: -64, dy: 152, ang: 0 }
                ],
                dockBoat: { spr: "speedboat_v8", dx: -160, dy: -160, ang: 0 }
            },
            {
                id: "venetian_south_palazzo",
                name: "Casa Bella — Belle Isle Grand Palazzo",
                district: "VENETIAN ISLES",
                kind: "mansion_star_island",
                c: 392.5, r: 206.8,
                x: 392.5 * TILE_SIZE, y: 206.8 * TILE_SIZE, z: 2.0,
                ang: Math.PI, scale: 0.95, hw: 136, hh: 80,
                pool: { dx: 0, dy: -128, scale: 0.86 },
                drivewayCars: [
                    { sprIdx: 0, dx: -76, dy: 164, ang: 0 }
                ],
                dockBoat: { spr: "speedboat_v8", dx: 0, dy: -220, ang: 0 }
            },
            {
                id: "venetian_south_villa",
                name: "Rivo Alto Canal Villa",
                district: "VENETIAN ISLES",
                kind: "house_canal_villa",
                c: 400.2, r: 206.8,
                x: 400.2 * TILE_SIZE, y: 206.8 * TILE_SIZE, z: 2.0,
                ang: Math.PI, scale: 0.95, hw: 108, hh: 70,
                drivewayCars: [
                    { sprIdx: 4, dx: -62, dy: 150, ang: 0 }
                ],
                dockBoat: { spr: "jetski_neon", dx: -150, dy: -180, ang: 0 }
            },

            // =====================================================================
            // 3. SOUTH BEACH & FLAMINGO PARK (3 Art Deco & Tropical Estates)
            // =====================================================================
            {
                id: "sobe_artdeco_villa_1",
                name: "Flamingo Court Tropical Art Deco Villa",
                district: "SOUTH BEACH",
                kind: "villa_art_deco",
                c: 441.0, r: 265.5,
                x: 441.0 * TILE_SIZE, y: 265.5 * TILE_SIZE, z: 2.0,
                ang: -Math.PI * 0.5, scale: 0.94, hw: 104, hh: 70,
                pool: { dx: 0, dy: -118, scale: 0.84 },
                drivewayCars: [
                    { sprIdx: 6, dx: 162, dy: 44, ang: Math.PI * 0.5 }
                ]
            },
            {
                id: "sobe_flamingo_bungalow",
                name: "Flamingo Park Pastel Conch Bungalow",
                district: "SOUTH BEACH",
                kind: "house_florida_bungalow",
                c: 431.0, r: 265.5,
                x: 431.0 * TILE_SIZE, y: 265.5 * TILE_SIZE, z: 2.0,
                ang: -Math.PI * 0.5, scale: 0.94, hw: 94, hh: 66,
                drivewayCars: [
                    { sprIdx: 13, dx: 156, dy: 46, ang: Math.PI * 0.5 }
                ]
            },
            {
                id: "sobe_artdeco_villa_2",
                name: "Meridian Avenue Streamline Moderne Villa",
                district: "SOUTH BEACH",
                kind: "villa_art_deco",
                c: 431.0, r: 235.5,
                x: 431.0 * TILE_SIZE, y: 235.5 * TILE_SIZE, z: 2.0,
                ang: -Math.PI * 0.5, scale: 0.94, hw: 104, hh: 70,
                drivewayCars: [
                    { sprIdx: 1, dx: 148, dy: 48, ang: Math.PI * 0.5 }
                ]
            },

            // =====================================================================
            // 4. NORTH VICE SHORES & GOLDEN GLADES LAGOON (3 Waterfront Villas)
            // =====================================================================
            {
                id: "shores_modern_villa",
                name: "Lagoon Overlook Modernist Glass Home",
                district: "NORTH VICE SHORES",
                kind: "mansion_modern_luxury",
                c: 149.0, r: 47.0,
                x: 149.0 * TILE_SIZE, y: 47.0 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 0.96, hw: 118, hh: 75,
                pool: { dx: 0, dy: -124, scale: 0.85 },
                drivewayCars: [
                    { sprIdx: 0, dx: -66, dy: 154, ang: 0 }
                ],
                dockBoat: { spr: "speedboat_v8", dx: -160, dy: -160, ang: 0 }
            },
            {
                id: "shores_canal_villa_1",
                name: "Pelican Bay Lagoon Waterfront Villa",
                district: "NORTH VICE SHORES",
                kind: "house_canal_villa",
                c: 159.0, r: 47.0,
                x: 159.0 * TILE_SIZE, y: 47.0 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 0.96, hw: 110, hh: 72,
                pool: { dx: 0, dy: -124, scale: 0.85 },
                drivewayCars: [
                    { sprIdx: 1, dx: -64, dy: 150, ang: 0 }
                ],
                dockBoat: { spr: "jetski_neon", dx: 0, dy: -220, ang: 0 }
            },
            {
                id: "shores_canal_villa_2",
                name: "Golden Glades Waterfront Residence",
                district: "NORTH VICE SHORES",
                kind: "house_canal_villa",
                c: 169.0, r: 47.0,
                x: 169.0 * TILE_SIZE, y: 47.0 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 0.96, hw: 110, hh: 72,
                pool: { dx: 0, dy: -124, scale: 0.85 },
                drivewayCars: [
                    { sprIdx: 4, dx: -64, dy: 150, ang: 0 }
                ]
            },

            // =====================================================================
            // 5. LITTLE HAITI & LITTLE HAVANA (4 Pastel Florida Bungalows & Villas)
            // =====================================================================
            {
                id: "haiti_bungalow_1",
                name: "Toussaint Louverture Pastel Conch Home",
                district: "LITTLE HAITI",
                kind: "house_florida_bungalow",
                c: 230.5, r: 83.5,
                x: 230.5 * TILE_SIZE, y: 83.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 0.94, hw: 94, hh: 66,
                drivewayCars: [
                    { sprIdx: 13, dx: -156, dy: 44, ang: Math.PI * 0.5 }
                ]
            },
            {
                id: "haiti_bungalow_2",
                name: "Kreyol Garden Tropical Bungalow",
                district: "LITTLE HAITI",
                kind: "house_florida_bungalow",
                c: 230.5, r: 91.5,
                x: 230.5 * TILE_SIZE, y: 91.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 0.94, hw: 94, hh: 66,
                drivewayCars: [
                    { sprIdx: 4, dx: -156, dy: 44, ang: Math.PI * 0.5 }
                ]
            },
            {
                id: "havana_bungalow_1",
                name: "Calle Ocho Coral Stucco Bungalow",
                district: "LITTLE HAVANA",
                kind: "house_florida_bungalow",
                c: 292.5, r: 183.5,
                x: 292.5 * TILE_SIZE, y: 183.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 0.94, hw: 94, hh: 66,
                drivewayCars: [
                    { sprIdx: 13, dx: -156, dy: 44, ang: Math.PI * 0.5 }
                ]
            },
            {
                id: "havana_artdeco_villa",
                name: "Domino Park Art Deco Residence",
                district: "LITTLE HAVANA",
                kind: "villa_art_deco",
                c: 297.5, r: 183.5,
                x: 297.5 * TILE_SIZE, y: 183.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 0.92, hw: 102, hh: 68,
                drivewayCars: [
                    { sprIdx: 1, dx: 162, dy: 44, ang: Math.PI * 0.5 }
                ]
            },

            // =====================================================================
            // 6. LAKE LEONIDA & GRASSRIVERS EVERGLADES (2 Bayou Stilted Shacks)
            // =====================================================================
            {
                id: "lake_bayou_shack",
                name: "Lake Leonida Cypress Bayou Hideout",
                district: "LAKE LEONIDA",
                kind: "shack_everglades_bayou",
                c: 94.0, r: 190.5,
                x: 94.0 * TILE_SIZE, y: 190.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 0.96, hw: 86, hh: 64,
                drivewayCars: [
                    { sprIdx: 25, dx: -52, dy: 152, ang: 0 }
                ],
                dockBoat: { spr: "airboat_gator", dx: 180, dy: 0, ang: 0 }
            },
            {
                id: "grassrivers_shack",
                name: "Grassrivers Swamp Stilted Cabin",
                district: "GRASSRIVERS",
                kind: "shack_everglades_bayou",
                c: 109.5, r: 388.5,
                x: 109.5 * TILE_SIZE, y: 388.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 0.96, hw: 86, hh: 64,
                drivewayCars: [
                    { sprIdx: 25, dx: -52, dy: 152, ang: 0 }
                ],
                dockBoat: { spr: "airboat_gator", dx: -160, dy: 120, ang: 0 }
            },

            // =====================================================================
            // 7. LEONIDA KEYS CARIBBEAN WATERFRONT STILT HOUSES (4 Conch Lodges)
            // =====================================================================
            {
                id: "keys_stilt_islamorada",
                name: "Islamorada Turquoise Water Stilt Lodge",
                district: "LEONIDA KEYS",
                kind: "house_keys_stilt",
                c: 368.5, r: 452.5,
                x: 368.5 * TILE_SIZE, y: 452.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 1.0, hw: 94, hh: 70,
                drivewayCars: [
                    { sprIdx: 25, dx: -56, dy: 156, ang: 0 }
                ],
                dockBoat: { spr: "jetski_neon", dx: 180, dy: -120, ang: Math.PI * 0.5 }
            },
            {
                id: "keys_stilt_marathon",
                name: "Marathon Key Reef-Side Conch House",
                district: "LEONIDA KEYS",
                kind: "house_keys_stilt",
                c: 330.5, r: 473.5,
                x: 330.5 * TILE_SIZE, y: 473.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 1.0, hw: 94, hh: 70,
                drivewayCars: [
                    { sprIdx: 1, dx: -56, dy: 156, ang: 0 }
                ],
                dockBoat: { spr: "speedboat_v8", dx: 180, dy: -120, ang: Math.PI * 0.5 }
            },
            {
                id: "keys_stilt_big_pine",
                name: "Big Pine Key Offshore Stilt Cabin",
                district: "LEONIDA KEYS",
                kind: "house_keys_stilt",
                c: 272.5, r: 474.5,
                x: 272.5 * TILE_SIZE, y: 474.5 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 1.0, hw: 94, hh: 70,
                drivewayCars: [
                    { sprIdx: 13, dx: -56, dy: 156, ang: 0 }
                ],
                dockBoat: { spr: "jetski_neon", dx: 180, dy: -120, ang: 0 }
            },
            {
                id: "keys_stilt_key_west",
                name: "Key West Sunset Conch Stilt Lodge",
                district: "LEONIDA KEYS",
                kind: "house_keys_stilt",
                c: 222.0, r: 475.0,
                x: 222.0 * TILE_SIZE, y: 475.0 * TILE_SIZE, z: 2.0,
                ang: 0, scale: 1.0, hw: 94, hh: 70,
                drivewayCars: [
                    { sprIdx: 25, dx: -56, dy: 156, ang: 0 }
                ],
                dockBoat: { spr: "speedboat_v8", dx: 180, dy: -120, ang: Math.PI * 0.5 }
            }
        ];

        // 16C) Snap landmark doors & generate storefront shop interiors FIRST so WorldObjectEngine knows all door clearances!
        try {
            if (window.ShopInteriors && Array.isArray(this.interiors)) {
                this.interiors = this.interiors.filter(intr => !intr.isShop || intr.id.startsWith("ESTATE_") || intr.id.startsWith("BIZ_"));
                window.ShopInteriors.snapLandmarkDoors(this);
                const shops = window.ShopInteriors.generate(this);
                for (const s of shops) this.interiors.push(s);
            }
        } catch (e) {
            console.warn("Post-CMP ShopInteriors generation failed:", e);
        }

        // Initialize Unified 3D Volumetric World Object & Prefab Engine (validates road clearance, 1:1 scale, lot flora & registers 3D estate portico doors)
        this.objectEngine = typeof WorldObjectEngine !== "undefined" ? new WorldObjectEngine(this) : null;
        if (this.objectEngine) {
            this.objectEngine.validateAndPrepareLots();
        }

        // 17) Ambrosia "Allied Crystal" 3D Refinery Smokestacks & Outlaw Biker Rally, Port Gellhorn Mini-Golf & Mount Kalaga Kayakers
        this.industrialAndParkDetails = {
            smokestacks: [
                { x: 155.5 * TILE_SIZE, y: 102.5 * TILE_SIZE, z: 5.0, seed: 0.0 },
                { x: 159.5 * TILE_SIZE, y: 102.5 * TILE_SIZE, z: 5.0, seed: 1.6 },
                { x: 156.5 * TILE_SIZE, y: 114.5 * TILE_SIZE, z: 5.0, seed: 3.2 }
            ],
            bikerRallies: [
                { x: 152.0 * TILE_SIZE, y: 128.5 * TILE_SIZE, z: 2.0, count: 5, seed: 0.5 }, // Ambrosia Sugar Refinery Biker Rally
                { x: 64.5 * TILE_SIZE,  y: 268.5 * TILE_SIZE, z: 2.0, count: 4, seed: 2.1 }  // Port Gellhorn Open Plaza Biker Hangout
            ],
            miniGolf: {
                x: 81.5 * TILE_SIZE,
                y: 264.5 * TILE_SIZE,
                z: 2.0
            },
            kayakers: [
                { x: 138.0 * TILE_SIZE, y: 34.0 * TILE_SIZE, rx: 46, ry: 18, z: 2.0, speed: 0.85, seed: 0.0 },
                { x: 142.0 * TILE_SIZE, y: 35.5 * TILE_SIZE, rx: 38, ry: 15, z: 2.0, speed: 0.92, seed: 2.2 },
                { x: 228.0 * TILE_SIZE, y: 34.0 * TILE_SIZE, rx: 52, ry: 20, z: 2.0, speed: 0.88, seed: 1.1 },
                { x: 224.0 * TILE_SIZE, y: 35.5 * TILE_SIZE, rx: 42, ry: 16, z: 2.0, speed: 0.95, seed: 3.5 }
            ]
        };

        // 18) Solid 3D OBB / AABB Collision Hulls for all Stationary Aviation, Marine, Port & World Props
        const pushPropOBB = (cx, cy, hw, hh, ang = 0) => {
            const cosA = Math.cos(ang);
            const sinA = Math.sin(ang);
            const ex = Math.abs(cosA) * hw + Math.abs(sinA) * hh;
            const ey = Math.abs(sinA) * hw + Math.abs(cosA) * hh;
            this.securityBarrierBoxes.push({
                cx,
                cy,
                hw,
                hh,
                cosA,
                sinA,
                minX: cx - ex,
                maxX: cx + ex,
                minY: cy - ey,
                maxY: cy + ey
            });
        };

        // 18A. Airport Widebody Airliners (Fuselage + Swept Wings/Engines + Tailplane), Executive Learjets & Helicopters
        for (const ap of this.airportProps) {
            const cs = Math.cos(ap.ang);
            const sn = Math.sin(ap.ang);
            const sc = ap.scale || 1.0;
            if (ap.kind === "AIRLINER") {
                pushPropOBB(ap.x, ap.y, 48 * sc, 9.5 * sc, ap.ang);
                pushPropOBB(ap.x - cs * 6 * sc, ap.y - sn * 6 * sc, 13 * sc, 43 * sc, ap.ang);
                pushPropOBB(ap.x - cs * 38 * sc, ap.y - sn * 38 * sc, 7 * sc, 21 * sc, ap.ang);
            } else if (ap.kind === "LEARJET") {
                pushPropOBB(ap.x, ap.y, 27 * sc, 6.5 * sc, ap.ang);
                pushPropOBB(ap.x - cs * 3 * sc, ap.y - sn * 3 * sc, 8 * sc, 24 * sc, ap.ang);
            } else if (ap.kind === "HELIPAD" && !ap.isRooftop) {
                pushPropOBB(ap.x, ap.y, 26 * sc, 10 * sc, ap.ang);
            }
        }

        // 18B. Airport, Penitentiary & SERA Space Center Security Guardhouse Booths & Watchtowers
        for (const gt of this.airportCompound.gates) {
            if (gt.boothX && gt.boothY) pushPropOBB(gt.boothX, gt.boothY, 13, 10, 0);
        }
        for (const gt of this.prisonCompound.gates) {
            if (gt.boothX && gt.boothY) pushPropOBB(gt.boothX, gt.boothY, 17, 13, 0);
        }
        for (const tw of this.prisonCompound.towers) {
            pushPropOBB(tw.x, tw.y, 17, 17, 0);
        }
        for (const gt of this.seraCompound.gates) {
            if (gt.boothX && gt.boothY) pushPropOBB(gt.boothX, gt.boothY, 16, 13, 0);
        }
        for (const tw of this.seraCompound.towers) {
            pushPropOBB(tw.x, tw.y, 17, 17, 0);
        }

        // 18C. Port Terminals (Intermodal Container Stacks, Cargo Barges, Moored Yachts, Speedboats & 3D Port Customs Freight Warehouses)
        for (const pt of this.portTerminals) {
            const sc = pt.scale || 1.0;
            if (pt.kind === "CONTAINERS") {
                pushPropOBB(pt.x, pt.y, 26 * sc, 11 * sc, pt.ang);
            } else if (pt.kind === "BARGE") {
                pushPropOBB(pt.x, pt.y, 53 * sc, 17 * sc, pt.ang);
            } else if (pt.kind === "YACHT") {
                pushPropOBB(pt.x, pt.y, 44 * sc, 16 * sc, pt.ang);
            } else if (pt.kind === "SPEEDBOAT") {
                pushPropOBB(pt.x, pt.y, 27 * sc, 12 * sc, pt.ang);
            }
        }
        // Solid collision hulls for all 10 Vice Port 3D Bonded Customs Warehouses, Harbor Master Tower & Bulk Fuel Silos
        pushPropOBB(339.0 * TILE_SIZE, 302.4 * TILE_SIZE, 140, 64, 0); // Warehouse #1 (NW North Bonded Customs Warehouse)
        pushPropOBB(339.0 * TILE_SIZE, 310.8 * TILE_SIZE, 140, 64, 0); // Warehouse #2 (NW South Transit Freight Shed)
        pushPropOBB(339.0 * TILE_SIZE, 318.4 * TILE_SIZE, 140, 62, 0); // Warehouse #3 (SW North Heavy Rigging Warehouse)
        pushPropOBB(339.0 * TILE_SIZE, 324.8 * TILE_SIZE, 140, 64, 0); // Warehouse #4 (SW Central Bulk Cargo Warehouse)
        pushPropOBB(339.0 * TILE_SIZE, 331.2 * TILE_SIZE, 140, 62, 0); // Warehouse #5 (SW South Marine Parts Shed)
        pushPropOBB(348.6 * TILE_SIZE, 302.4 * TILE_SIZE, 140, 64, 0); // Warehouse #6 (NE North Cold-Storage Warehouse)
        pushPropOBB(348.6 * TILE_SIZE, 309.4 * TILE_SIZE, 140, 64, 0); // Warehouse #7 (NE Central Intermodal Logistics Warehouse)
        pushPropOBB(348.6 * TILE_SIZE, 316.2 * TILE_SIZE, 140, 58, 0); // Building #8 (NE South Harbor Master Control Tower & Customs House)
        pushPropOBB(348.8 * TILE_SIZE, 324.0 * TILE_SIZE, 142, 68, 0); // Warehouse #9 (SE North Atlantic Export Warehouse)
        pushPropOBB(348.8 * TILE_SIZE, 332.2 * TILE_SIZE, 142, 68, 0); // Warehouse #10 (SE South Bonded Maritime Depot)
        pushPropOBB(353.0 * TILE_SIZE, 330.8 * TILE_SIZE, 28,  28, 0); // SE Bulk Fuel / Molasses Storage Tank #1
        pushPropOBB(353.0 * TILE_SIZE, 333.8 * TILE_SIZE, 28,  28, 0); // SE Bulk Fuel / Molasses Storage Tank #2

        // 18D. Moored Dodo Seaplanes, Superyacht Parties, Thatched Tiki Bars, Mini-Golf Windmill & Outlaw Biker Chopper Lineups
        for (const mp of this.mooredSeaplanes) {
            const cs = Math.cos(mp.ang);
            const sn = Math.sin(mp.ang);
            pushPropOBB(mp.x, mp.y, 28 * 1.18, 17 * 1.18, mp.ang);
            pushPropOBB(mp.x + cs * 2, mp.y + sn * 2, 8 * 1.18, 27 * 1.18, mp.ang);
        }
        if (Array.isArray(this.yachtParties)) {
            for (const yp of this.yachtParties) {
                pushPropOBB(yp.x, yp.y, 45, 16, yp.angle || 0);
            }
        }
        for (const tb of this.tikiBars) {
            pushPropOBB(tb.x, tb.y, 26, 18, tb.ang || 0);
        }
        if (Array.isArray(this.beachProps)) {
            for (const bp of this.beachProps) {
                if (bp.spr && bp.spr.startsWith("lifeguard_")) {
                    pushPropOBB(bp.x, bp.y, 24, 22, bp.angle || 0);
                }
            }
        }
        if (Array.isArray(this.muscleBeachGyms)) {
            for (const gym of this.muscleBeachGyms) {
                pushPropOBB(gym.x, gym.y, 22, 18, 0);
            }
        }
        if (this.industrialAndParkDetails.miniGolf) {
            pushPropOBB(this.industrialAndParkDetails.miniGolf.x, this.industrialAndParkDetails.miniGolf.y, 18, 18, 0);
        }
        // NOTE: Open-air animated pedestrian/biker scenes (bikerRallies, streetTakeovers, streetEvents, beachParties, etc.)
        // intentionally have ZERO solid collision boxes in securityBarrierBoxes so the player can drive through and
        // physically run over / scatter the participants! Vehicle spawners use this.isInsideLivingEventZone(x, y) instead.

        // 18D-2. 3D Landmarks & Monuments Solid OBB Collision Hulls (SERA Space Center VAB/Launchpad, ATC Tower, Water Tower, Pier Arch Pylons, Ferris Wheel & Gantry Legs)
        pushPropOBB(463.5 * TILE_SIZE, 26.2 * TILE_SIZE, 146, 114, 0);             // SERA 3D Vehicle Assembly Building (VAB) & High-Bay Hangar
        pushPropOBB(466.5 * TILE_SIZE, 32.0 * TILE_SIZE, 44, 28, 0);               // SERA 3D Launch Control Center Bunker
        pushPropOBB(463.5 * TILE_SIZE, 38.8 * TILE_SIZE, 92, 42, 0);               // SERA 3D Payload, Fairing & Booster Recovery Bay
        pushPropOBB(473.0 * TILE_SIZE, 35.0 * TILE_SIZE, 86, 86, 0);               // SERA 3D Launch Complex 39A MLP & Umbilical Gantry
        pushPropOBB(473.0 * TILE_SIZE - 68, 35.0 * TILE_SIZE + 54, 18, 18, 0);     // SERA 3D Water Deluge Suppression Tower
        pushPropOBB(106.5 * TILE_SIZE, 307.5 * TILE_SIZE, 38, 38, 0);             // VCIA 3D Air Traffic Control Tower
        pushPropOBB(148.5 * TILE_SIZE, 118.5 * TILE_SIZE, 32, 32, 0);             // Kelly County 3D Water Tower
        pushPropOBB(148.5 * TILE_SIZE + 54, 118.5 * TILE_SIZE, 14, 14, 0);        // Kelly County 3D Radio Mast
        pushPropOBB(455.2 * TILE_SIZE, 195.0 * TILE_SIZE - 102, 24, 20, 0);        // Vice Beach Pier Arch North Gatehouse Pylon (road stays open!)
        pushPropOBB(455.2 * TILE_SIZE, 195.0 * TILE_SIZE + 102, 24, 20, 0);        // Vice Beach Pier Arch South Gatehouse Pylon (road stays open!)
        pushPropOBB(466.0 * TILE_SIZE, 195.0 * TILE_SIZE - 26, 48, 8, 0);          // Vice Beach Ferris Wheel North A-Frame Base
        pushPropOBB(466.0 * TILE_SIZE, 195.0 * TILE_SIZE + 26, 48, 8, 0);          // Vice Beach Ferris Wheel South A-Frame Base
        pushPropOBB(465.5 * TILE_SIZE, 193.0 * TILE_SIZE + 4, 710, 5, 0);          // Vice Beach Pier North Timber Guardrail
        pushPropOBB(465.5 * TILE_SIZE, 197.0 * TILE_SIZE - 4, 710, 5, 0);          // Vice Beach Pier South Timber Guardrail
        pushPropOBB(476.85 * TILE_SIZE, 195.0 * TILE_SIZE, 5, 122, 0);             // Vice Beach Pier East Ocean Overlook Rail
        pushPropOBB(199.5 * TILE_SIZE, 476.5 * TILE_SIZE, 24, 24, 0);             // Key West Lighthouse
        pushPropOBB(464.5 * TILE_SIZE, 134.5 * TILE_SIZE, 24, 24, 0);             // Cape Leonida Lighthouse
        pushPropOBB(118.5 * TILE_SIZE, 293.5 * TILE_SIZE, 82, 22, 0);             // VCIA Colossal 3D "VICE" Welcome Sign
        pushPropOBB(135.5 * TILE_SIZE, 23.5 * TILE_SIZE, 26, 26, 0);              // Mount Kalaga 3D Fire Lookout Tower
        pushPropOBB(135.5 * TILE_SIZE - 56, 23.5 * TILE_SIZE + 8, 30, 22, 0);     // Mount Kalaga Ranger Cabin
        pushPropOBB(160.5 * TILE_SIZE, 109.0 * TILE_SIZE, 68, 26, 0);             // Ambrosia "Allied Crystal" 3D Sugar Silos
        pushPropOBB(116.5 * TILE_SIZE - 36, 398.5 * TILE_SIZE - 12, 26, 13, 0);   // Grassrivers Giant 3D Roadside Gator Statue
        pushPropOBB(204.2 * TILE_SIZE, 476.5 * TILE_SIZE, 16, 16, 0);             // Key West Southernmost Point 3D Buoy Monument
        // Vice City Mambas 3D Octagonal Stadium Bowl OBB Collision Hulls (West & East Vehicle Tunnels at r=172.5 stay 100% open!)
        {
            const stX = 188.5 * TILE_SIZE;
            const stY = 172.5 * TILE_SIZE;
            pushPropOBB(stX,       stY - 404, 270, 52, 0);                        // North Grandstand
            pushPropOBB(stX,       stY + 404, 270, 52, 0);                        // South Grandstand
            pushPropOBB(stX - 448, stY - 168,  52, 112, 0);                       // West-North Sideline Stand
            pushPropOBB(stX - 448, stY + 168,  52, 112, 0);                       // West-South Sideline Stand
            pushPropOBB(stX + 448, stY - 168,  52, 112, 0);                       // East-North Sideline Stand
            pushPropOBB(stX + 448, stY + 168,  52, 112, 0);                       // East-South Sideline Stand
            for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
                pushPropOBB(stX + sx * 364, stY + sy * 336, 94, 48, sx * sy * Math.PI * 0.25); // 45-deg Chamfered Corner Stands
                pushPropOBB(stX + sx * 476, stY + sy * 412, 32, 32, 0);                        // Corner Spiral Ramp Rotundas
            }
        }
        // Port Gellhorn International Super-Speedway 3D SAFER Concrete Walls, Mega-Grandstands & 6-Bay Infield Pit Garage OBB Hulls
        // (West & East Entry Gates at i === 23, 24, 47, 0 stay 100% open for driving in!)
        {
            const gsX = 57.0 * TILE_SIZE;
            const gsY = 174.5 * TILE_SIZE;
            const rx = 24.5 * TILE_SIZE;
            const ry = 17.5 * TILE_SIZE;
            const trackW = 248;
            const N = 48;
            for (let i = 0; i < N; i++) {
                if (i === 23 || i === 24 || i === 47 || i === 0) continue; // West & East Entry Gates
                const midTh = ((i + 0.5) / N) * Math.PI * 2;
                const px = gsX + Math.cos(midTh) * rx;
                const py = gsY + Math.sin(midTh) * ry;
                const tx = -Math.sin(midTh) * rx;
                const ty =  Math.cos(midTh) * ry;
                const segLen = (Math.PI * 2 / N) * Math.hypot(tx, ty) * 0.96;
                const tAng = Math.atan2(ty, tx);
                const nx =  Math.sin(tAng);
                const ny = -Math.cos(tAng);
                const wallDist = trackW * 0.5 + 10;
                pushPropOBB(px + nx * wallDist, py + ny * wallDist, segLen * 0.5, 9, tAng);
            }
            pushPropOBB(gsX, gsY - 1296, 444, 38, 0);          // North Covered Mega-Grandstand
            pushPropOBB(gsX, gsY + 1296, 384, 38, 0);          // South VIP Grandstand & Race Control Tower
            pushPropOBB(gsX, 173.5 * TILE_SIZE, 192, 34, 0);   // Infield 6-Bay Pit Crew Garage
            pushPropOBB(gsX - 280, 173.5 * TILE_SIZE, 38, 24, 0); // Infield Victory Lane Podium
        }
        const gantryLocs = [
            { x: 359.4 * TILE_SIZE, y: 322.8 * TILE_SIZE },
            { x: 359.4 * TILE_SIZE, y: 335.4 * TILE_SIZE },
            { x: 57.2 * TILE_SIZE,  y: 208.5 * TILE_SIZE },
            { x: 57.2 * TILE_SIZE,  y: 243.5 * TILE_SIZE }
        ];
        for (const gl of gantryLocs) {
            pushPropOBB(gl.x - 24, gl.y - 26, 7, 7, 0);
            pushPropOBB(gl.x + 24, gl.y - 26, 7, 7, 0);
            pushPropOBB(gl.x - 24, gl.y + 26, 7, 7, 0);
            pushPropOBB(gl.x + 24, gl.y + 26, 7, 7, 0);
        }

        // 18E. GTA 6 Leonida Residential Estates & Waterfront Mansions Solid OBB Collision Hulls (exact 3D wall footprint, no roof overhang spill)
        if (Array.isArray(this.residentialHouses)) {
            for (const h of this.residentialHouses) {
                const sc = h.scale || 1.0;
                const spec = (this.objectEngine && typeof this.objectEngine.getPrefab === "function")
                    ? this.objectEngine.getPrefab(h.kind)
                    : null;
                const wallHw = spec ? (spec.w1 * 0.5 * sc) : (h.hw * 0.88);
                const wallHh = spec ? (spec.d1 * 0.5 * sc) : (h.hh * 0.88);
                pushPropOBB(h.x, h.y, wallHw, wallHh, h.ang);
                // Clear any overlapping flora within the house boundary + front yard
                const clearRad = Math.max(wallHw, wallHh) + 20;
                if (Array.isArray(this.vicePalms)) {
                    this.vicePalms = this.vicePalms.filter(p => Math.hypot(p.x - h.x, p.y - h.y) > clearRad);
                }
                if (Array.isArray(this.trees)) {
                    this.trees = this.trees.filter(t => Math.hypot(t.x - h.x, t.y - h.y) > clearRad);
                }
            }
        }

        // 3A-2. Precompute O(1) Island Town & Outpost Walkable Field Mask ("this.islandTownWalkMask")
        //       Marks flat z=2 GROUND_TYPE.FIELD tiles within 10 tiles of island buildings, conch stilt lodges,
        //       tiki bars, Bayou Catfish Dock, or ranger lookout towers in the Keys / Grassrivers (r >= 375) & Mount Kalaga (c <= 155, r <= 52),
        //       enabling town life, coastal globe lamps & sandy pull-offs while keeping open-water bridges & deep swamp at 0!
        this.islandTownWalkMask = new Uint8Array(MAP_ROWS * MAP_COLS);
        {
            const townAnchors = [
                [116, 399], // Grassrivers Bayou Catfish Dock
                [135, 24]   // Mount Kalaga Fire Lookout & Ranger Cabin
            ];
            for (let ar = 12; ar < MAP_ROWS - 6; ar++) {
                if (ar > 52 && ar < 375) continue;
                for (let ac = 12; ac < MAP_COLS - 6; ac++) {
                    if (ar <= 52 && ac > 155) continue;
                    if (this.surfaceGround[ar * MAP_COLS + ac] === GROUND_TYPE.BUILDING) {
                        townAnchors.push([ac, ar]);
                    }
                }
            }
            if (Array.isArray(this.tikiBars)) {
                for (let ti = 0; ti < this.tikiBars.length; ti++) {
                    const tb = this.tikiBars[ti];
                    const tc = Math.floor(tb.x / TILE_SIZE);
                    const tr = Math.floor(tb.y / TILE_SIZE);
                    if (tr >= 375) townAnchors.push([tc, tr]);
                }
            }
            if (Array.isArray(this.wildernessCamps)) {
                for (let wi = 0; wi < this.wildernessCamps.length; wi++) {
                    const wc = this.wildernessCamps[wi];
                    townAnchors.push([Math.floor(wc.x / TILE_SIZE), Math.floor(wc.y / TILE_SIZE)]);
                }
            }
            if (Array.isArray(this.residentialHouses)) {
                for (let hi = 0; hi < this.residentialHouses.length; hi++) {
                    const rh = this.residentialHouses[hi];
                    const rc = Math.floor((rh.x !== undefined ? rh.x : rh.c * TILE_SIZE) / TILE_SIZE);
                    const rr = Math.floor((rh.y !== undefined ? rh.y : rh.r * TILE_SIZE) / TILE_SIZE);
                    if (rr >= 375 || (rc <= 155 && rr <= 52)) townAnchors.push([rc, rr]);
                }
            }
            for (let ai = 0; ai < townAnchors.length; ai++) {
                const [ac, ar] = townAnchors[ai];
                for (let dr = -10; dr <= 10; dr++) {
                    const nr = ar + dr;
                    if (nr < 4 || nr >= MAP_ROWS - 4) continue;
                    for (let dc = -10; dc <= 10; dc++) {
                        if (dc * dc + dr * dr > 104) continue;
                        const nc = ac + dc;
                        if (nc < 4 || nc >= MAP_COLS - 4) continue;
                        const nIdx = nr * MAP_COLS + nc;
                        if (this.islandTownWalkMask[nIdx] === 1) continue;
                        if (this.isRestrictedNoTrafficZone(nc, nr)) continue;
                        if (this.surfaceGround[nIdx] !== GROUND_TYPE.FIELD) continue;
                        if ((this.surfaceLayer[nIdx] || 2) !== 2) continue;
                        if ((this.bridgeMask && this.bridgeMask[nIdx]) || (this.bridgeRampMask && this.bridgeRampMask[nIdx])) continue;
                        const b2 = this.getBlockInfo(nc, nr, 2);
                        if (b2 && b2.lid !== 0) continue;
                        const b1 = this.getBlockInfo(nc, nr, 1);
                        if (!b1 || b1.lid === 69 || b1.lid === 77) continue;
                        this.islandTownWalkMask[nIdx] = 1;
                    }
                }
            }
        }

        // 3B. Build City-Wide Off-Street Surface Parking Lots, Recessed Curbside Parking Bays & 3D Parking Meters
        //     FIRST so streetlamps, traffic signals, flora, and 3D street props can respect exact bay boundaries!
        this.curbParkingBays = this.buildCurbsideParkingBays();

        // 4. Build GTA 2 Style 3D Curb Streetlamps (this.streetlights), 3-Phase Junction Traffic Signals (this.trafficSignals) & Vice City Streetscape Details
        this.streetlights = [];
        this.trafficSignals = [];
        this.viceStreetDetails = [];
        const urbanSigMinX = MAP_X_256[102], urbanSigMaxX = MAP_X_256[226];
        const urbanSigMinY = MAP_Y_256[34],  urbanSigMaxY = MAP_Y_256[204];
        const oceanDriveW = MAP_X_256[213],  oceanDriveE = MAP_X_256[218];

        for (let r = 3; r < MAP_ROWS - 3; r++) {
            for (let c = 3; c < MAP_COLS - 3; c++) {
                if (this.isRestrictedNoTrafficZone(c, r)) continue;
                const idx = r * MAP_COLS + c;
                if (this.surfaceGround[idx] !== GROUND_TYPE.PAWEMENT) continue;
                if (this.coastalSandMask[idx]) continue;

                const isRealStreetTile = (tc, tr) => {
                    if (this.surfaceGround[tr * MAP_COLS + tc] !== GROUND_TYPE.ROAD) return false;
                    // Never treat off-street surfaceParkingLots as active streets for streetlamps or signals
                    if (this.voxelGrid[(2 * MAP_ROWS + tr) * MAP_COLS + tc] === this.roadParkingNavIdx) {
                        const blk1 = this.getBlockInfo(tc, tr, 1);
                        if (!blk1 || (blk1.lid !== 1 && blk1.lid !== 2 && blk1.lid !== 24 && blk1.lid !== 25 && blk1.lid !== 74 && blk1.lid !== 75 && blk1.lid !== 80 && blk1.lid !== 81 && blk1.lid !== 82)) {
                            return false;
                        }
                    }
                    return true;
                };
                const eRoad = isRealStreetTile(c + 1, r);
                const wRoad = isRealStreetTile(c - 1, r);
                const sRoad = isRealStreetTile(c, r + 1);
                const nRoad = isRealStreetTile(c, r - 1);
                const roadCount = (eRoad ? 1 : 0) + (wRoad ? 1 : 0) + (sRoad ? 1 : 0) + (nRoad ? 1 : 0);

                // Signalized Urban Intersections (1 NS + 1 EW gantry per intersection, including East-side T-junctions; ignore parking bays/lots!)
                const isUrbanSignalZone = (c >= urbanSigMinX && c <= urbanSigMaxX && r >= urbanSigMinY && r <= urbanSigMaxY);
                const eIsActiveRoad = eRoad && this.voxelGrid[(2 * MAP_ROWS + r) * MAP_COLS + (c + 1)] !== this.roadParkingNavIdx;
                const wIsActiveRoad = wRoad && this.voxelGrid[(2 * MAP_ROWS + r) * MAP_COLS + (c - 1)] !== this.roadParkingNavIdx;
                const sIsActiveRoad = sRoad && this.voxelGrid[(2 * MAP_ROWS + (r + 1)) * MAP_COLS + c] !== this.roadParkingNavIdx;
                const nIsActiveRoad = nRoad && this.voxelGrid[(2 * MAP_ROWS + (r - 1)) * MAP_COLS + c] !== this.roadParkingNavIdx;
                if (isUrbanSignalZone && roadCount === 2 && (eIsActiveRoad || wIsActiveRoad) && (sIsActiveRoad || nIsActiveRoad)) {
                    const dcCorner = eIsActiveRoad ? 1 : -1;
                    const drCorner = sIsActiveRoad ? 1 : -1;
                    // RIGHT-HAND RULE: each junction corner carries the signal of the leg whose approaching traffic has that corner on its RIGHT:
                    //   NW corner -> north leg (southbound)   NE corner -> east leg (westbound)
                    //   SE corner -> south leg (northbound)   SW corner -> west leg (eastbound)
                    const isNS = dcCorner * drCorner === 1;
                    const axis = isNS ? "NS" : "EW";
                    const travelX = isNS ? 0 : dcCorner;   // direction approaching traffic is moving (toward the junction)
                    const travelY = isNS ? drCorner : 0;
                    const tooClose = this.trafficSignals.some(
                        ts => ts.travelX === travelX && ts.travelY === travelY && Math.abs(ts.c - c) < 7 && Math.abs(ts.r - r) < 7
                    );
                    if (!tooClose) {
                        const surfZ = this.surfaceLayer[idx] || 2.0;
                        const baseX = (c + 0.5) * TILE_SIZE + dcCorner * 18.0;
                        const baseY = (r + 0.5) * TILE_SIZE + drCorner * 18.0;
                        // Mast arm reaches from the pole across the leg (perpendicular to the direction of travel)
                        const dirX = isNS ? dcCorner : 0;
                        const dirY = isNS ? 0 : drCorner;
                        const headX = baseX + dirX * 32.0;
                        const headY = baseY + dirY * 32.0;
                        const armAngle = Math.atan2(dirY, dirX);
                        // Mast-arm span: count consecutive street tiles the arm crosses (2-lane road = 2 tiles, wider = more)
                        // Signal heads exist ONLY over the lanes whose traffic APPROACHES the junction (never over the opposing lane
                        // of a two-way street). A 2-way street (1 lane each way) therefore gets a single head; a one-way 2-lane
                        // street gets a double signal. Parking bays / esplanade tiles are never counted.
                        const approachK = [];
                        let lastLaneK = 0;
                        for (let k = 1; k <= 6; k++) {
                            const tc2 = c + dirX * k, tr2 = r + dirY * k;
                            const isLane = this.surfaceGround[tr2 * MAP_COLS + tc2] === GROUND_TYPE.ROAD &&
                                this.voxelGrid[(2 * MAP_ROWS + tr2) * MAP_COLS + tc2] !== this.roadParkingNavIdx;
                            if (!isLane) break;
                            lastLaneK = k;
                            const laneDirs = this.getAllowedRoadDirections(tc2, tr2, 2.0);
                            if (laneDirs.some((d) => d.dx === travelX && d.dy === travelY)) approachK.push(k);
                        }
                        if (approachK.length === 0) continue; // this leg only flows AWAY from the junction (one-way): no signal needed here
                        if (approachK.length > 2) approachK.length = 2;                  // never more than a double signal
                        const maxK = approachK.length ? approachK[approachK.length - 1] : 1;
                        const armReach = Math.max(24.0, maxK * TILE_SIZE - 18.0 + 24.0);
                        // Lenses look toward the approaching traffic (opposite of its travel direction)
                        const faceX = -travelX;
                        const faceY = -travelY;
                        const heads = approachK.map((k) => ({
                            x: baseX + dirX * (k * TILE_SIZE - 18.0),
                            y: baseY + dirY * (k * TILE_SIZE - 18.0)
                        }));
                        if (heads.length === 0) heads.push({ x: baseX + dirX * 46.0, y: baseY + dirY * 46.0 });
                        this.trafficSignals.push({
                            c,
                            r,
                            baseX,
                            baseY,
                            headX: heads[0].x,
                            headY: heads[0].y,
                            heads,
                            armReach,
                            faceX,
                            faceY,
                            travelX,
                            travelY,
                            dirX,
                            dirY,
                            z: surfZ,
                            armAngle,
                            axis
                        });
                        continue;
                    }
                }

                // Only place streetlamps along straight mid-block sidewalk curbs (1 road neighbor, never near corners or crosswalks!)
                if (roadCount !== 1) continue;
                // Exclude wilderness/swamp/mountain zones
                if (c < MAP_X_256[36] || (c < MAP_X_256[96] && r > MAP_Y_256[185]) || (c < MAP_X_256[105] && r < MAP_Y_256[42])) continue;

                let dc = 0, dr = 0;
                if (eRoad) dc = 1;
                else if (wRoad) dc = -1;
                else if (sRoad) dr = 1;
                else if (nRoad) dr = -1;

                // Never place a streetlamp right next to an intersection stop-line (stopLineMask) or intersection interior (lid 25)
                const roadLid = this.getBlockInfo(c + dc, r + dr, 1).lid;
                const isRoadStopLine = this.stopLineMask && this.stopLineMask[(r + dr) * MAP_COLS + (c + dc)] === 1;
                if (roadLid === 24 || roadLid === 25 || isRoadStopLine) continue;

                const isVerticalCurb = dc !== 0;
                // Ensure this sidewalk tile is truly mid-block (at least 1 straight sidewalk tile on each side along the curb)
                const prevC = isVerticalCurb ? c : c - 1;
                const prevR = isVerticalCurb ? r - 1 : r;
                const nextC = isVerticalCurb ? c : c + 1;
                const nextR = isVerticalCurb ? r + 1 : r;
                if (
                    this.surfaceGround[prevR * MAP_COLS + prevC] !== GROUND_TYPE.PAWEMENT ||
                    this.surfaceGround[nextR * MAP_COLS + nextC] !== GROUND_TYPE.PAWEMENT ||
                    this.getBlockInfo(prevC + dc, prevR + dr, 1).lid === 24 ||
                    this.getBlockInfo(nextC + dc, nextR + dr, 1).lid === 24 ||
                    (this.stopLineMask && this.stopLineMask[(prevR + dr) * MAP_COLS + (prevC + dc)] === 1) ||
                    (this.stopLineMask && this.stopLineMask[(nextR + dr) * MAP_COLS + (nextC + dc)] === 1)
                ) {
                    continue;
                }

                // On horizontal cross-streets, only place streetlamps on the North sidewalk (dr > 0) so narrow cross-blocks aren't doubled up
                if (!isVerticalCurb && dr < 0) continue;

                // Realistic urban spacing (7 tiles on Ocean Drive, 9 tiles on avenues) with staggered quinconce offset on opposite curbs!
                const isOceanDriveCurb = (c === 444 || c === 447 || c === oceanDriveW || c === oceanDriveE) && r >= urbanSigMinY && r <= urbanSigMaxY;
                const spacing = isOceanDriveCurb ? 7 : 9;
                const sideOffset = (dc < 0 || dr < 0) ? Math.floor(spacing * 0.5) : 0;
                const coordAlong = isVerticalCurb ? r : c;
                if (((coordAlong + sideOffset) % spacing) !== 2) continue;

                // Never crowd a traffic signal or another nearby streetlamp
                if (this.trafficSignals.some(ts => Math.hypot(ts.c - c, ts.r - r) < 4.2)) continue;
                if (this.streetlights.some(sl => Math.hypot(sl.c - c, sl.r - r) < 4.5)) continue;

                const surfZ = this.surfaceLayer[idx] || 2.0;
                const activeStrip = Array.isArray(this.curbParkingStrips)
                    ? this.curbParkingStrips.find(st => !st.isHorizontal && st.c === c && r >= st.r0 && r <= st.r1)
                    : null;
                const activeHorizStrip = (!activeStrip && Array.isArray(this.curbParkingStrips))
                    ? this.curbParkingStrips.find(st => st.isHorizontal && st.r === r && c >= st.c0 && c <= st.c1)
                    : null;
                // When a recessed curbside parking bay is present on this block, place the streetlamp on the sidewalk behind the bay curb
                // with a compact 12px luminaire arm so the pole never slices across parked cars! When no bay is present, use the street curb (+22px).
                const baseX = activeStrip
                    ? (activeStrip.roadEdgeX - dc * (activeStrip.bayDepth + 6.0))
                    : ((c + 0.5) * TILE_SIZE + dc * 22.0);
                const baseY = activeHorizStrip
                    ? (activeHorizStrip.roadEdgeY - dr * (activeHorizStrip.bayDepth + 6.0))
                    : ((r + 0.5) * TILE_SIZE + dr * 22.0);
                const headX = activeStrip
                    ? (baseX + dc * 12.0)
                    : ((c + 0.5) * TILE_SIZE + dc * 40.0);
                const headY = activeHorizStrip
                    ? (baseY + dr * 12.0)
                    : ((r + 0.5) * TILE_SIZE + dr * 40.0);
                const armAngle = Math.atan2(dr, dc);

                // District-authentic GTA 2 / Vice City warm yellow/sodium streetlamp style
                let style = "BOULEVARD_GOLD";
                let colorType = "AMBER";
                if (c >= 430 && r <= 45) {
                    style = "SODIUM_HIGHWAY";
                    colorType = "SODIUM";
                } else if (c >= MAP_X_256[202] && c <= MAP_X_256[223]) {
                    style = "ART_DECO_NEON";
                    colorType = "AMBER";
                } else if (c >= MAP_X_256[152] && c <= MAP_X_256[201]) {
                    style = "STAR_RESORT";
                    colorType = "GOLD";
                } else if (c < MAP_X_256[95] || r >= MAP_Y_256[205]) {
                    style = "SODIUM_HIGHWAY";
                    colorType = "SODIUM";
                }

                this.streetlights.push({
                    c,
                    r,
                    baseX,
                    baseY,
                    headX,
                    headY,
                    z: surfZ,
                    armAngle,
                    style,
                    colorType
                });
            }
        }

        // Ensure no 3D parking meter ever collides with a streetlamp or traffic signal pole on the curb
        if (Array.isArray(this.curbParkingBays)) {
            for (let bi = 0; bi < this.curbParkingBays.length; bi++) {
                const bay = this.curbParkingBays[bi];
                if (!bay || !bay.hasMeter || bay.isLotParked) continue;
                const nearPole =
                    (Array.isArray(this.streetlights) && this.streetlights.some((sl) => Math.hypot(sl.baseX - bay.meterX, sl.baseY - bay.meterY) < 24)) ||
                    (Array.isArray(this.trafficSignals) && this.trafficSignals.some((ts) => Math.hypot(ts.baseX - bay.meterX, ts.baseY - bay.meterY) < 28));
                if (nearPole) {
                    bay.hasMeter = false;
                }
            }
        }

        // Add Ornamental Streetlamps along the 3 Wooden Ocean Piers
        for (const pierR of [MAP_Y_256[45], MAP_Y_256[88], MAP_Y_256[154]]) {
            for (let c = MAP_X_256[233]; c <= MAP_X_256[245]; c += 6) {
                if (this.surfaceGround[pierR * MAP_COLS + c] === GROUND_TYPE.PAWEMENT) {
                    const bx = (c + 0.5) * TILE_SIZE;
                    const by = (pierR + 0.22) * TILE_SIZE;
                    this.streetlights.push({
                        c,
                        r: pierR,
                        baseX: bx,
                        baseY: by,
                        headX: bx,
                        headY: by + 8.0,
                        z: 2.0,
                        armAngle: Math.PI * 0.5,
                        style: "PROMENADE_TWIN",
                        colorType: "AMBER"
                    });
                }
            }
        }

        // Add Historic Coastal Globe Streetlamps ("STAR_RESORT") strictly inside the 6 Leonida Keys Conch Island Towns
        // (c >= 190, r = 386..485 where islandTownWalkMask === 1 — NEVER on Overseas Highway open-water bridges or in Grassrivers swamp!)
        if (this.islandTownWalkMask) {
            for (let r = 386; r <= 485; r++) {
                for (let c = 190; c <= 445; c++) {
                    const idx = r * MAP_COLS + c;
                    if (this.islandTownWalkMask[idx] !== 1) continue;
                    let dc = 0, dr = 0, rCount = 0;
                    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                        const nIdx = (r + oy) * MAP_COLS + (c + ox);
                        if (this.surfaceGround[nIdx] === GROUND_TYPE.ROAD && !(this.bridgeMask && this.bridgeMask[nIdx]) && !(this.bridgeRampMask && this.bridgeRampMask[nIdx])) {
                            dc = ox;
                            dr = oy;
                            rCount++;
                        }
                    }
                    if (rCount !== 1) continue;
                    if (dc === 0 && dr < 0) continue; // single-sided on E-W island stretches
                    const coord = dc !== 0 ? r : c;
                    if ((coord % 8) !== 3) continue;
                    const roadLid = this.getBlockInfo(c + dc, r + dr, 1)?.lid || 0;
                    if (roadLid === 24 || roadLid === 25) continue;
                    const baseX = (c + 0.5) * TILE_SIZE + dc * 18.0;
                    const baseY = (r + 0.5) * TILE_SIZE + dr * 18.0;
                    if (this.streetlights.some(sl => Math.hypot(sl.baseX - baseX, sl.baseY - baseY) < 5.5 * TILE_SIZE)) continue;
                    if (Array.isArray(this.curbParkingStrips) && this.curbParkingStrips.some(st => st.isHorizontal
                        ? (st.r === r && baseX >= st.xMin - 22 && baseX <= st.xMax + 22)
                        : (st.c === c && baseY >= st.yMin - 22 && baseY <= st.yMax + 22)
                    )) continue;
                    if (Array.isArray(this.interiors) && this.interiors.some(it => Math.hypot(it.doorX - baseX, it.doorY - baseY) < 56)) continue;
                    this.streetlights.push({
                        c,
                        r,
                        baseX,
                        baseY,
                        headX: baseX + dc * 14.0,
                        headY: baseY + dr * 14.0,
                        z: this.surfaceLayer[idx] || 2.0,
                        armAngle: Math.atan2(dr, dc),
                        style: "STAR_RESORT",
                        colorType: "GOLD"
                    });
                }
            }
        }

        // Low-Level 3D Architectural Park, Promenade & Garden Walkway Bollard Lights ("this.parkBollardLights")
        // Placed logically along the grass/walkway borders of Lummus Park, Bayfront Park, urban green parks, and villa walkways.
        this.parkBollardLights = [];
        const canPlaceBollard = (bx, by, minSpacing = 160) => {
            const tc = Math.floor(bx / TILE_SIZE);
            const tr = Math.floor(by / TILE_SIZE);
            if (tc < 4 || tc >= MAP_COLS - 4 || tr < 4 || tr >= MAP_ROWS - 4) return false;
            const gIdx = tr * MAP_COLS + tc;
            const gt = this.surfaceGround[gIdx];
            if (gt !== GROUND_TYPE.PAWEMENT && gt !== GROUND_TYPE.FIELD) return false;
            if (this.coastalSandMask && this.coastalSandMask[gIdx] === 1) return false;
            const blkZ2 = this.getBlockInfo(tc, tr, 2);
            if (blkZ2 && blkZ2.lid !== 0) return false;
            for (let i = 0; i < this.parkBollardLights.length; i++) {
                const b = this.parkBollardLights[i];
                if (Math.hypot(b.x - bx, b.y - by) < minSpacing) return false;
            }
            for (let i = 0; i < this.streetlights.length; i++) {
                const sl = this.streetlights[i];
                if (Math.hypot(sl.baseX - bx, sl.baseY - by) < 54) return false;
            }
            for (let i = 0; i < this.trafficSignals.length; i++) {
                const ts = this.trafficSignals[i];
                if (Math.hypot(ts.baseX - bx, ts.baseY - by) < 54) return false;
            }
            if (Array.isArray(this.interiors)) {
                for (let i = 0; i < this.interiors.length; i++) {
                    if (Math.hypot(this.interiors[i].doorX - bx, this.interiors[i].doorY - by) < 56) return false;
                }
            }
            // Never place a bollard light underneath or close to any palm tree or sidewalk tree!
            if (Array.isArray(this.vicePalms)) {
                for (let i = 0; i < this.vicePalms.length; i++) {
                    if (Math.hypot(this.vicePalms[i].x - bx, this.vicePalms[i].y - by) < 54) return false;
                }
            }
            if (Array.isArray(this.trees)) {
                for (let i = 0; i < this.trees.length; i++) {
                    if (Math.hypot(this.trees[i].x - bx, this.trees[i].y - by) < 52) return false;
                }
            }
            if (Array.isArray(this.tikiBars)) {
                for (let i = 0; i < this.tikiBars.length; i++) {
                    if (Math.hypot(this.tikiBars[i].x - bx, this.tikiBars[i].y - by) < 52) return false;
                }
            }
            if (Array.isArray(this.muscleBeachGyms)) {
                for (let i = 0; i < this.muscleBeachGyms.length; i++) {
                    if (Math.hypot(this.muscleBeachGyms[i].x - bx, this.muscleBeachGyms[i].y - by) < 52) return false;
                }
            }
            return true;
        };

        // Helper: true when (tc, tr) is an open ground-level grass lawn tile (lid === 10 at z=1, no building above)
        // Note: In NYC.CMP, urban park lawns on promenades/medians can have surfaceGround === PAWEMENT or FIELD at z=2 while displaying lid === 10 at z=1!
        const isParkGrassTile = (tc, tr) => {
            if (tc < 4 || tc >= MAP_COLS - 4 || tr < 4 || tr >= MAP_ROWS - 4) return false;
            const gIdx = tr * MAP_COLS + tc;
            const gt = this.surfaceGround[gIdx];
            if (gt !== GROUND_TYPE.FIELD && gt !== GROUND_TYPE.PAWEMENT) return false;
            if ((this.surfaceLayer[gIdx] || 2) > 2) return false;
            if (this.coastalSandMask && this.coastalSandMask[gIdx] === 1) return false;
            const b2 = this.getBlockInfo(tc, tr, 2);
            if (b2 && b2.lid !== 0) return false;
            const b1 = this.getBlockInfo(tc, tr, 1);
            return Boolean(b1 && b1.lid === 10);
        };

        // Helper: true when (tc, tr) is a clean paved sidewalk/promenade tile (lid 8 or 9 at z=1, never grass 10 or planter 69)
        const isCleanPavedWalkway = (tc, tr) => {
            if (tc < 4 || tc >= MAP_COLS - 4 || tr < 4 || tr >= MAP_ROWS - 4) return false;
            const gIdx = tr * MAP_COLS + tc;
            if (this.surfaceGround[gIdx] !== GROUND_TYPE.PAWEMENT) return false;
            if ((this.surfaceLayer[gIdx] || 2) > 2) return false;
            if (this.coastalSandMask && this.coastalSandMask[gIdx] === 1) return false;
            const b2 = this.getBlockInfo(tc, tr, 2);
            if (b2 && b2.lid !== 0) return false;
            const b1 = this.getBlockInfo(tc, tr, 1);
            return Boolean(b1 && (b1.lid === 8 || b1.lid === 9));
        };

        // Pass 1: Ocean Drive East Promenade & Lummus Park Lawn Edge (c = 448..449, r = 76..360)
        for (let r = 76; r <= 360; r++) {
            if ((r >= 131 && r <= 137) || (r >= 192 && r <= 197)) continue;
            // East edge of Ocean Drive Promenade (c=448) bordering Lummus Park lawn (c=449, lid=10)
            if ((r % 4 === 3) && isParkGrassTile(449, r) && isCleanPavedWalkway(448, r)) {
                const bx = (449 + 0.06) * TILE_SIZE;
                const by = (r + 0.5) * TILE_SIZE;
                if (canPlaceBollard(bx, by, 136)) {
                    this.parkBollardLights.push({
                        x: bx,
                        y: by,
                        homeX: bx,
                        homeY: by,
                        z: 2.0,
                        dirX: -1,
                        dirY: 0,
                        style: "DECO_PARK",
                        state: 0
                    });
                }
            }
        }

        // Pass 2: City-Wide Urban Parks, Promenade Lawn Islands, Bayfront Park & Star Island Walkways
        // Places low bollards right on the grass/pavement border where a paved walkway borders a grass park or lawn strip
        for (let r = 38; r <= 435; r++) {
            for (let c = 40; c <= 447; c++) {
                // Exclude wilderness, swamp, mountain, prison, airport, stadium, speedway & Lake Leonida wild shores
                if (c < MAP_X_256[36] || (c < MAP_X_256[115] && r > MAP_Y_256[182]) || (c < MAP_X_256[105] && r < MAP_Y_256[42])) continue;
                if ((c >= 54 && c <= 70 && r >= 74 && r <= 148) ||
                    (c >= 63 && c <= 167 && r >= 298 && r <= 370) ||
                    (c >= 178 && c <= 198 && r >= 163 && r <= 181) ||
                    (c >= 25 && c <= 88 && r >= 148 && r <= 201) ||
                    (c >= 75 && c <= 175 && r >= 180 && r <= 262)) {
                    continue;
                }
                if (!isCleanPavedWalkway(c, r)) continue;
                const idx = r * MAP_COLS + c;

                // Check if this paved walkway tile directly borders a park grass lawn tile (lid 10)
                let fDc = 0, fDr = 0;
                if (isParkGrassTile(c + 1, r)) { fDc = 1; fDr = 0; }
                else if (isParkGrassTile(c - 1, r)) { fDc = -1; fDr = 0; }
                else if (isParkGrassTile(c, r + 1)) { fDc = 0; fDr = 1; }
                else if (isParkGrassTile(c, r - 1)) { fDc = 0; fDr = -1; }
                if (fDc === 0 && fDr === 0) continue;

                const isVertEdge = (fDc !== 0);
                const prevC = isVertEdge ? c : c - 1;
                const prevR = isVertEdge ? r - 1 : r;
                const nextC = isVertEdge ? c : c + 1;
                const nextR = isVertEdge ? r + 1 : r;

                // Require the grass lawn to continue for at least 2 tiles along the walkway (or be 2+ tiles deep)
                const grassContinuesAlong =
                    isParkGrassTile(prevC + fDc, prevR + fDr) ||
                    isParkGrassTile(nextC + fDc, nextR + fDr) ||
                    isParkGrassTile(c + fDc * 2, r + fDr * 2);
                if (!grassContinuesAlong) continue;

                // Ensure the paved walkway itself continues along the park border
                if (!isCleanPavedWalkway(prevC, prevR) && !isCleanPavedWalkway(nextC, nextR)) {
                    continue;
                }

                const coordAlong = isVertEdge ? r : c;
                if ((coordAlong % 3) !== 1) continue;

                // Place bollard right on the grass/walkway edge (+28px from sidewalk center toward the grass lawn)
                const bx = (c + 0.5) * TILE_SIZE + fDc * 28.0;
                const by = (r + 0.5) * TILE_SIZE + fDr * 28.0;
                if (!canPlaceBollard(bx, by, 148)) continue;

                this.parkBollardLights.push({
                    x: bx,
                    y: by,
                    homeX: bx,
                    homeY: by,
                    z: this.surfaceLayer[idx] || 2.0,
                    dirX: -fDc,
                    dirY: -fDr,
                    style: (c >= 365) ? "DECO_PARK" : "WARM_PARK",
                    state: 0
                });
            }
        }

        // Pass 3: Luxury Villa & Mansion Garden Portico Walkway Bollards
        if (Array.isArray(this.residentialHouses)) {
            for (let hi = 0; hi < this.residentialHouses.length; hi++) {
                const rh = this.residentialHouses[hi];
                if (!rh || rh.kind === "swamp_stilt_shack") continue;
                const cosA = Math.cos(rh.ang || 0);
                const sinA = Math.sin(rh.ang || 0);
                const sc = rh.scale || 1.0;
                const frontY = ((rh.hh || 64) + 28) * sc;
                for (const side of [-1, 1]) {
                    const lx = side * 32 * sc;
                    const bx = rh.x + cosA * lx - sinA * frontY;
                    const by = rh.y + sinA * lx + cosA * frontY;
                    if (canPlaceBollard(bx, by, 48)) {
                        this.parkBollardLights.push({
                            x: bx,
                            y: by,
                            homeX: bx,
                            homeY: by,
                            z: rh.z || 2.0,
                            dirX: -side * cosA,
                            dirY: -side * sinA,
                            style: "VILLA_PATH",
                            state: 0
                        });
                    }
                }
            }
        }

        // Deep-Dive Vice City Architectural Streetscape Props:
        // A. Ocean Drive Art Deco Sidewalk Café Terraces (West sidewalk directly in front of continuous 3D Art Deco hotel facades)
        // Placed strictly as coherent 2-table restaurant terraces on mid-block hotel fronts (never at building corners,
        // crosswalks, payphones, hotel entrance doors, or the Hotel Dixon player spawn block r = 278..296!).
        const cafePayphoneSpots = [
            [443.5 * TILE_SIZE, 285.5 * TILE_SIZE],
            [443.5 * TILE_SIZE, 284.5 * TILE_SIZE],
            [448.5 * TILE_SIZE, 293.5 * TILE_SIZE],
            [448.5 * TILE_SIZE, 292.5 * TILE_SIZE],
            [344.5 * TILE_SIZE, 171.5 * TILE_SIZE],
            [68.5 * TILE_SIZE, 187.5 * TILE_SIZE]
        ];
        const isCleanHotelTerraceSpot = (tx, ty, rowCheck) => {
            for (let dr = -2; dr <= 2; dr++) {
                const rr = rowCheck + dr;
                if (rr < 0 || rr >= MAP_ROWS) return false;
                if (this.surfaceGround[rr * MAP_COLS + (oceanDriveW - 1)] !== GROUND_TYPE.BUILDING) return false;
                if (Math.abs(dr) <= 1 && this.surfaceGround[rr * MAP_COLS + oceanDriveW] !== GROUND_TYPE.PAWEMENT) return false;
                if (Math.abs(dr) <= 1 && this.getBlockInfo(oceanDriveW, rr, 1)?.lid === 69) return false;
            }
            if (cafePayphoneSpots.some(pp => Math.hypot(pp[0] - tx, pp[1] - ty) < 76)) return false;
            if (this.interiors && this.interiors.some(i => Math.hypot(i.doorX - tx, i.doorY - ty) < 68)) return false;
            if (this.vicePalms && this.vicePalms.some(p => Math.hypot(p.x - tx, p.y - ty) < 46)) return false;
            if (this.streetlights && this.streetlights.some(l => Math.hypot((l.baseX || l.x) - tx, (l.baseY || l.y) - ty) < 44)) return false;
            if (this.trafficSignals && this.trafficSignals.some(ts => Math.hypot((ts.baseX || ts.x) - tx, (ts.baseY || ts.y) - ty) < 48)) return false;
            if (this.streetEvents && this.streetEvents.some(ev => Math.hypot(ev.x - tx, ev.y - ty) < 64)) return false;
            if (this.pickups && this.pickups.some(pk => Math.hypot(pk.x - tx, pk.y - ty) < 52)) return false;
            if (this.killFrenzies && this.killFrenzies.some(kf => Math.hypot(kf.x - tx, kf.y - ty) < 52)) return false;
            return true;
        };
        for (let r = MAP_Y_256[44]; r <= MAP_Y_256[192]; r++) {
            // Keep the Hotel Dixon / Player Spawn / Mission Payphone block (r = 278..296) 100% clear of sidewalk tables
            if (r >= 278 && r <= 296) continue;
            const mod8 = ((r % 8) + 8) % 8;
            if (mod8 !== 3) continue;
            const tx = (oceanDriveW + 0.42) * TILE_SIZE;
            const ty1 = (r + 0.22) * TILE_SIZE;
            const ty2 = (r + 1.08) * TILE_SIZE;
            if (!isCleanHotelTerraceSpot(tx, ty1, r) || !isCleanHotelTerraceSpot(tx, ty2, r + 1)) continue;
            const terraceTheme = (Math.floor(r / 8) % 2 === 0) ? "PINK" : "CYAN";
            this.viceStreetDetails.push(
                { kind: "CAFE_TABLE", x: tx, y: ty1, z: 2.0, theme: terraceTheme },
                { kind: "CAFE_TABLE", x: tx, y: ty2, z: 2.0, theme: terraceTheme }
            );
        }

        // B. Española Way Overhead Mediterranean Bistro Light Strings
        const espanolaY = my256(106.5);
        for (let c = 414; c <= oceanDriveW - 1; c += 2) {
            this.viceStreetDetails.push({
                kind: "BISTRO_STRING",
                x: (c + 0.5) * TILE_SIZE,
                y: espanolaY * TILE_SIZE,
                z: 2.0,
                theme: (c % 4 === 0) ? "PINK" : "AMBER"
            });
        }

        // D. Ocean Drive Art Deco Hotel Valet Podiums
        for (const rValet of [222, 244, 270, 302, 316]) {
            if (this.surfaceGround[rValet * MAP_COLS + oceanDriveW] !== GROUND_TYPE.PAWEMENT) continue;
            this.viceStreetDetails.push({
                kind: "VALET_PODIUM",
                x: (oceanDriveW + 0.72) * TILE_SIZE,
                y: (rValet + 0.5) * TILE_SIZE,
                z: 2.0,
                theme: (rValet % 4 === 0) ? "PINK" : "CYAN"
            });
        }

        // E. Key West ("The Rusty Anchor Bar") & Islamorada Conch Resort Outdoor Umbrella Tables
        for (const [kc, kr, kTheme] of [
            [212.4, 470.4, "CYAN"],
            [218.2, 470.4, "PINK"],
            [358.4, 448.4, "CYAN"],
            [363.6, 448.4, "PINK"]
        ]) {
            const kx = kc * TILE_SIZE;
            const ky = kr * TILE_SIZE;
            const kIdx = Math.floor(kr) * MAP_COLS + Math.floor(kc);
            const kGt = this.surfaceGround[kIdx];
            if (kGt !== GROUND_TYPE.FIELD && kGt !== GROUND_TYPE.PAWEMENT) continue;
            if (Array.isArray(this.interiors) && this.interiors.some(i => Math.hypot(i.doorX - kx, i.doorY - ky) < 58)) continue;
            if (Array.isArray(this.vicePalms) && this.vicePalms.some(p => Math.hypot(p.x - kx, p.y - ky) < 42)) continue;
            if (Array.isArray(this.streetEvents) && this.streetEvents.some(ev => Math.hypot(ev.x - kx, ev.y - ky) < 48)) continue;
            this.viceStreetDetails.push({ kind: "CAFE_TABLE", x: kx, y: ky, z: 2.0, theme: kTheme });
        }

        // 16 Official GTA 6 (State of Leonida & Vice City) Bespoke Landmarks
        this.landmarks = this.buildGta6Landmarks();
        if (Array.isArray(this.interiors) && Array.isArray(this.residentialHouses)) {
            this.interiors = this.interiors.filter(intr => {
                if (!intr || intr.isEstatePortico || !intr.isShop) return true;
                return !this.residentialHouses.some(rh => {
                    const ex = (rh.hw || 96) + 48;
                    const ey = (rh.hh || 72) + 48;
                    return Math.abs(intr.doorX - rh.x) <= ex && Math.abs(intr.doorY - rh.y) <= ey;
                });
            });
        }
        if (this.objectEngine && typeof this.objectEngine.registerEstateInteriors === "function") {
            this.objectEngine.interiorsRegistered = false;
            this.objectEngine.registerEstateInteriors();
        }

        // 17. Filter this.vicePalms so flora never spawns inside volleyball courts, sunbathers, ramps, gym equipment or road/water tiles
        if (this.vicePalms && this.vicePalms.length > 0) {
            this.vicePalms = this.vicePalms.filter(pm => {
                const c = Math.floor(pm.x / TILE_SIZE);
                const r = Math.floor(pm.y / TILE_SIZE);
                if (c >= 0 && c < MAP_COLS && r >= 0 && r < MAP_ROWS) {
                    const gt = this.surfaceGround[r * MAP_COLS + c];
                    if (gt === GROUND_TYPE.ROAD || gt === GROUND_TYPE.WATER || gt === GROUND_TYPE.BUILDING) return false;
                    // STRICT BEACH & TRAIL SAND BAN: Never allow any tree or shrub on the Winding Sand Trail, walkovers, or open Atlantic sand (lid 98..101 in c >= 448)
                    if (c >= 465 && c <= 500 && r <= 390) return false;
                    const blk = this.getBlockInfo(c, r, 1);
                    if (blk && (blk.lid >= 98 && blk.lid <= 101) && c >= 448) return false;
                }
                if (this.beachVolleyballCourts) {
                    for (let i = 0; i < this.beachVolleyballCourts.length; i++) {
                        const vc = this.beachVolleyballCourts[i];
                        const dx = pm.x - vc.x, dy = pm.y - vc.y;
                        if (dx * dx + dy * dy < 56 * 56) return false;
                    }
                }
                if (this.beachSunbathers) {
                    for (let i = 0; i < this.beachSunbathers.length; i++) {
                        const sb = this.beachSunbathers[i];
                        const dx = pm.x - sb.x, dy = pm.y - sb.y;
                        if (dx * dx + dy * dy < 36 * 36) return false;
                    }
                }
                if (this.beachProps) {
                    for (let i = 0; i < this.beachProps.length; i++) {
                        const bp = this.beachProps[i];
                        const dx = pm.x - bp.x, dy = pm.y - bp.y;
                        if (dx * dx + dy * dy < 28 * 28) return false;
                    }
                }
                if (this.beachUmbrellas) {
                    for (let i = 0; i < this.beachUmbrellas.length; i++) {
                        const bu = this.beachUmbrellas[i];
                        const dx = pm.x - bu.x, dy = pm.y - bu.y;
                        if (dx * dx + dy * dy < 28 * 28) return false;
                    }
                }
                if (this.muscleBeachGyms) {
                    for (let i = 0; i < this.muscleBeachGyms.length; i++) {
                        const mg = this.muscleBeachGyms[i];
                        const dx = pm.x - mg.x, dy = pm.y - mg.y;
                        if (dx * dx + dy * dy < 38 * 38) return false;
                    }
                }
                if (this.stuntRamps) {
                    for (let i = 0; i < this.stuntRamps.length; i++) {
                        const sr = this.stuntRamps[i];
                        const dx = pm.x - sr.x, dy = pm.y - sr.y;
                        if (dx * dx + dy * dy < 42 * 42) return false;
                    }
                }
                if (this.viceStreetDetails) {
                    for (let i = 0; i < this.viceStreetDetails.length; i++) {
                        const sd = this.viceStreetDetails[i];
                        const dx = pm.x - sd.x, dy = pm.y - sd.y;
                        if (dx * dx + dy * dy < 28 * 28) return false;
                    }
                }
                if (this.airportProps) {
                    for (let i = 0; i < this.airportProps.length; i++) {
                        const ap = this.airportProps[i];
                        const dx = pm.x - ap.x, dy = pm.y - ap.y;
                        if (dx * dx + dy * dy < 68 * 68) return false;
                    }
                }
                if (this.streetTakeovers) {
                    for (let i = 0; i < this.streetTakeovers.length; i++) {
                        const st = this.streetTakeovers[i];
                        const dx = pm.x - st.x, dy = pm.y - st.y;
                        if (dx * dx + dy * dy < 72 * 72) return false;
                    }
                }
                if (this.tikiBars) {
                    for (let i = 0; i < this.tikiBars.length; i++) {
                        const tb = this.tikiBars[i];
                        const dx = pm.x - tb.x, dy = pm.y - tb.y;
                        if (dx * dx + dy * dy < 42 * 42) return false;
                    }
                }
                if (this.interiors) {
                    for (let i = 0; i < this.interiors.length; i++) {
                        const intr = this.interiors[i];
                        const dx = pm.x - intr.doorX, dy = pm.y - intr.doorY;
                        if (dx * dx + dy * dy < 48 * 48) return false;
                    }
                }
                const payphoneSpots = [
                    [443.5 * TILE_SIZE, 285.5 * TILE_SIZE],
                    [443.5 * TILE_SIZE, 284.5 * TILE_SIZE],
                    [448.5 * TILE_SIZE, 293.5 * TILE_SIZE],
                    [448.5 * TILE_SIZE, 292.5 * TILE_SIZE],
                    [344.5 * TILE_SIZE, 171.5 * TILE_SIZE],
                    [68.5 * TILE_SIZE, 187.5 * TILE_SIZE]
                ];
                for (let i = 0; i < payphoneSpots.length; i++) {
                    const dx = pm.x - payphoneSpots[i][0], dy = pm.y - payphoneSpots[i][1];
                    if (dx * dx + dy * dy < 58 * 58) return false;
                }
                if ((c >= 179 && c <= 197 && r >= 164 && r <= 180) || (c >= 458 && c <= 481 && r >= 21 && r <= 45) || (c >= 26 && c <= 87 && r >= 149 && r <= 200)) return false;
                if (Array.isArray(this.streetlights) && this.streetlights.some(sl => Math.hypot(sl.baseX - pm.x, sl.baseY - pm.y) < 24)) return false;
                if (Array.isArray(this.trafficSignals) && this.trafficSignals.some(ts => Math.hypot(ts.baseX - pm.x, ts.baseY - pm.y) < 24)) return false;
                if (Array.isArray(this.curbParkingStrips) && this.curbParkingStrips.some(st => st.isHorizontal
                    ? (st.r === r && ((c >= st.c0 && c <= st.c1) || (pm.x >= st.xMin - 18 && pm.x <= st.xMax + 18)))
                    : (st.c === c && ((r >= st.r0 && r <= st.r1) || (pm.y >= st.yMin - 18 && pm.y <= st.yMax + 18)))
                )) return false;
                if (Array.isArray(this.surfaceParkingLots) && this.surfaceParkingLots.some(lot => c >= lot.asphaltMinX && c <= lot.asphaltMaxX && r >= lot.asphaltMinY && r <= lot.asphaltMaxY)) return false;
                return true;
            });

            if (Array.isArray(this.trees) && this.trees.length > 0) {
                const payphoneSpots = [
                    [443.5 * TILE_SIZE, 285.5 * TILE_SIZE],
                    [443.5 * TILE_SIZE, 284.5 * TILE_SIZE],
                    [448.5 * TILE_SIZE, 293.5 * TILE_SIZE],
                    [448.5 * TILE_SIZE, 292.5 * TILE_SIZE],
                    [344.5 * TILE_SIZE, 171.5 * TILE_SIZE],
                    [68.5 * TILE_SIZE, 187.5 * TILE_SIZE]
                ];
                this.trees = this.trees.filter(tr => {
                    const c = Math.floor(tr.x / TILE_SIZE);
                    const r = Math.floor(tr.y / TILE_SIZE);
                    if ((c >= 179 && c <= 197 && r >= 164 && r <= 180) || (c >= 458 && c <= 481 && r >= 21 && r <= 45) || (c >= 26 && c <= 87 && r >= 149 && r <= 200)) return false;
                    if (Array.isArray(this.streetlights) && this.streetlights.some(sl => Math.hypot(sl.baseX - tr.x, sl.baseY - tr.y) < 24)) return false;
                    if (Array.isArray(this.trafficSignals) && this.trafficSignals.some(ts => Math.hypot(ts.baseX - tr.x, ts.baseY - tr.y) < 24)) return false;
                    if (Array.isArray(this.curbParkingStrips) && this.curbParkingStrips.some(st => st.isHorizontal
                        ? (st.r === r && ((c >= st.c0 && c <= st.c1) || (tr.x >= st.xMin - 18 && tr.x <= st.xMax + 18)))
                        : (st.c === c && ((r >= st.r0 && r <= st.r1) || (tr.y >= st.yMin - 18 && tr.y <= st.yMax + 18)))
                    )) return false;
                    if (Array.isArray(this.surfaceParkingLots) && this.surfaceParkingLots.some(lot => c >= lot.asphaltMinX && c <= lot.asphaltMaxX && r >= lot.asphaltMinY && r <= lot.asphaltMaxY)) return false;
                    if (c >= 0 && c < MAP_COLS && r >= 0 && r < MAP_ROWS) {
                        const gt = this.surfaceGround[r * MAP_COLS + c];
                        if (gt === GROUND_TYPE.ROAD || gt === GROUND_TYPE.WATER || gt === GROUND_TYPE.BUILDING) return false;
                    }
                    for (let i = 0; i < payphoneSpots.length; i++) {
                        if (Math.hypot(tr.x - payphoneSpots[i][0], tr.y - payphoneSpots[i][1]) < 58) return false;
                    }
                    return true;
                });
            }

            if (Array.isArray(this.viceStreetDetails) && this.viceStreetDetails.length > 0) {
                this.viceStreetDetails = this.viceStreetDetails.filter(vd => {
                    if (vd.kind === "BISTRO_STRING") return true;
                    const c = Math.floor(vd.x / TILE_SIZE);
                    const r = Math.floor(vd.y / TILE_SIZE);
                    if (Array.isArray(this.curbParkingStrips) && this.curbParkingStrips.some(st => st.isHorizontal
                        ? (st.r === r && ((c >= st.c0 && c <= st.c1) || (vd.x >= st.xMin - 18 && vd.x <= st.xMax + 18)))
                        : (st.c !== 444 && st.c === c && ((r >= st.r0 && r <= st.r1) || (vd.y >= st.yMin - 18 && vd.y <= st.yMax + 18)))
                    )) return false;
                    if (Array.isArray(this.surfaceParkingLots) && this.surfaceParkingLots.some(lot => c >= lot.asphaltMinX && c <= lot.asphaltMaxX && r >= lot.asphaltMinY && r <= lot.asphaltMaxY)) return false;
                    return true;
                });
            }

            // Rebuild O(1) Spatial Hash Grid for Solid-Trunk Leonida Trees Only (Ferns/Bushes/Shrubs allow 100% pass-through!)
            this.floraGrid = new Map();
            const isSolidTrunkTree = (kind) => (
                kind === "palm_tree" ||
                kind === "coconut_palm_cluster" ||
                kind === "sabal_palmetto" ||
                kind === "subtropical_mahogany" ||
                kind === "banyan_tree" ||
                kind === "live_oak" ||
                kind === "weeping_willow_moss" ||
                kind === "swamp_cypress" ||
                kind === "slash_pine"
            );
            const addFloraToGrid = (item) => {
                if (!item || !isSolidTrunkTree(item.kind)) return;
                const fbx = Math.floor(item.x / TILE_SIZE);
                const fby = Math.floor(item.y / TILE_SIZE);
                const fkey = (fby << 16) | (fbx & 0xffff);
                let cell = this.floraGrid.get(fkey);
                if (!cell) {
                    cell = [];
                    this.floraGrid.set(fkey, cell);
                }
                cell.push(item);
            };
            for (let pi = 0; pi < this.vicePalms.length; pi++) {
                addFloraToGrid(this.vicePalms[pi]);
            }
            if (Array.isArray(this.trees)) {
                for (let ti = 0; ti < this.trees.length; ti++) {
                    addFloraToGrid(this.trees[ti]);
                }
            }
        }

        // 18. Generate 3D Interactive Street Props AFTER parking bays, streetlamps, traffic signals, and streetscape details exist
        if (this.objectEngine && typeof this.objectEngine.generate3DStreetProps === "function") {
            this.objectEngine.streetPropsGenerated = false;
            this.objectEngine.generate3DStreetProps();
        }

        if (districtsMeta && Array.isArray(districtsMeta)) {
            this.districts = districtsMeta;
        }
    }

    buildCurbsideParkingBays() {
        const bays = [];
        this.surfaceParkingLots = [];
        this.curbParkingStrips = [];
        if (!this.surfaceGround || !this.surfaceLayer) return bays;

        const districtLimits = {
            OCEAN_DRIVE: 260,
            SOBE_COLLINS_WASH: 295,
            SERA_SPACE: 28,
            STAR_VENETIAN: 34,
            NORTH_SHORES: 64,
            DOWNTOWN_CUBA: 395,
            HAITI_WYNWOOD: 285,
            VCIA_TERMINAL: 36,
            AMBROSIA_SUGAR: 24,
            PORT_GELLHORN: 235,
            GRASSRIVERS_MUD: 42,
            LEONIDA_KEYS: 68
        };
        const districtCounts = {
            OCEAN_DRIVE: 0,
            SOBE_COLLINS_WASH: 0,
            SERA_SPACE: 0,
            STAR_VENETIAN: 0,
            NORTH_SHORES: 0,
            DOWNTOWN_CUBA: 0,
            HAITI_WYNWOOD: 0,
            VCIA_TERMINAL: 0,
            AMBROSIA_SUGAR: 0,
            PORT_GELLHORN: 0,
            GRASSRIVERS_MUD: 0,
            LEONIDA_KEYS: 0
        };
        // Standard-length vehicles (48..54px) so every parked vehicle fits strictly inside its 64px painted stall box!
        const districtSpecs = {
            OCEAN_DRIVE: [
                "STINGER_CABRIO", "TURISMO_CABRIO", "VICE_CHEETAH", "BANSHEE_GT",
                "PENETRATOR_GT", "PORKA_TURBO", "SILVER_ROADSTER", "MINT_STALLION",
                "SUPERBIKE", "COSSIE_RS", "STINGER_CABRIO", "TURISMO_CABRIO"
            ],
            SOBE_COLLINS_WASH: [
                "TURISMO_CABRIO", "STINGER_CABRIO", "COSSIE_RS", "PORKA_TURBO",
                "BANSHEE_GT", "VICE_CAB", "HARLEY_BIKE", "SUPERBIKE",
                "LELAND_SEDAN", "REGAL_SEDAN", "SILVER_ROADSTER", "MINT_STALLION"
            ],
            SERA_SPACE: [
                "LELAND_SEDAN", "REGAL_SEDAN", "GATOR_4X4", "BOXVILLE_VAN",
                "PICKUP_TRUCK", "MUNDANO_WAGON", "VCPD_CRUISER", "COSSIE_RS"
            ],
            STAR_VENETIAN: [
                "VICE_CHEETAH", "PENETRATOR_GT", "STINGER_CABRIO", "TURISMO_CABRIO",
                "PORKA_TURBO", "SILVER_ROADSTER", "BANSHEE_GT", "COSSIE_RS"
            ],
            NORTH_SHORES: [
                "STINGER_CABRIO", "TURISMO_CABRIO", "GATOR_4X4", "SILVER_ROADSTER",
                "PORKA_TURBO", "REGAL_SEDAN", "LELAND_SEDAN", "MINT_STALLION"
            ],
            DOWNTOWN_CUBA: [
                "LELAND_SEDAN", "REGAL_SEDAN", "VICE_CAB", "BANSHEE_GT",
                "TULIP_MUSCLE", "CHALLENGER_RT", "MINT_STALLION", "FJORD_FASTBACK",
                "MUNDANO_WAGON", "BOXVILLE_VAN", "HOTDOG_VAN", "COSSIE_RS", "VCPD_CRUISER"
            ],
            HAITI_WYNWOOD: [
                "TULIP_MUSCLE", "CHALLENGER_RT", "MINT_STALLION", "FJORD_FASTBACK",
                "BEETLE_BUG", "PICKUP_TRUCK", "CAMPER_PICKUP", "BOXVILLE_VAN",
                "HOTDOG_VAN", "HARLEY_BIKE", "VICE_CAB", "MUNDANO_WAGON"
            ],
            VCIA_TERMINAL: [
                "VICE_CAB", "VICE_CAB", "VICE_CAB", "VICE_CAB", "GATOR_4X4",
                "BOXVILLE_VAN", "REGAL_SEDAN", "LELAND_SEDAN", "VCPD_CRUISER"
            ],
            AMBROSIA_SUGAR: [
                "PICKUP_TRUCK", "PICKUP_TRUCK", "CAMPER_PICKUP", "GATOR_4X4",
                "BOXVILLE_VAN", "HARLEY_BIKE", "FJORD_FASTBACK"
            ],
            PORT_GELLHORN: [
                "PICKUP_TRUCK", "CAMPER_PICKUP", "GATOR_4X4", "CHALLENGER_RT",
                "TULIP_MUSCLE", "FJORD_FASTBACK", "BOXVILLE_VAN", "HARLEY_BIKE",
                "VCPD_CRUISER", "MUNDANO_WAGON", "BEETLE_BUG"
            ],
            GRASSRIVERS_MUD: [
                "PICKUP_TRUCK", "CAMPER_PICKUP", "GATOR_4X4", "GATOR_4X4",
                "HARLEY_BIKE", "CHALLENGER_RT", "TULIP_MUSCLE", "FJORD_FASTBACK"
            ],
            LEONIDA_KEYS: [
                "CAMPER_PICKUP", "PICKUP_TRUCK", "STINGER_CABRIO", "MINT_STALLION",
                "BEETLE_BUG", "GATOR_4X4", "HARLEY_BIKE", "TURISMO_CABRIO", "SILVER_ROADSTER"
            ]
        };

        const payphoneSpots = [
            [443.5 * TILE_SIZE, 285.5 * TILE_SIZE],
            [443.5 * TILE_SIZE, 284.5 * TILE_SIZE],
            [448.5 * TILE_SIZE, 293.5 * TILE_SIZE],
            [448.5 * TILE_SIZE, 292.5 * TILE_SIZE],
            [344.5 * TILE_SIZE, 171.5 * TILE_SIZE],
            [68.5 * TILE_SIZE, 187.5 * TILE_SIZE]
        ];
        const czList = (this.objectEngine && Array.isArray(this.objectEngine.clearZones))
            ? this.objectEngine.clearZones
            : [];
        const isProtectedCompound = (cx, cy) => (
            (cx >= 55 && cx <= 69 && cy >= 75 && cy <= 147) ||
            (cx >= 64 && cx <= 166 && cy >= 299 && cy <= 369) ||
            (cx >= 179 && cx <= 197 && cy >= 164 && cy <= 180) ||
            (cx >= 458 && cx <= 481 && cy >= 21 && cy <= 45) ||
            (cx >= 26 && cx <= 87 && cy >= 149 && cy <= 200)
        );

        const isCleanLotArea = (px, py, z) => {
            if (typeof this.isInsideLivingEventZone === "function" && this.isInsideLivingEventZone(px, py, 36)) {
                return false;
            }
            if (typeof this.resolveCircleBuildingCollision === "function" && this.resolveCircleBuildingCollision(px, py, 14, z).hit) {
                return false;
            }
            if (Array.isArray(this.residentialHouses)) {
                for (let hi = 0; hi < this.residentialHouses.length; hi++) {
                    const rh = this.residentialHouses[hi];
                    const rhX = rh.x !== undefined ? rh.x : rh.c * TILE_SIZE;
                    const rhY = rh.y !== undefined ? rh.y : rh.r * TILE_SIZE;
                    if (Math.abs(px - rhX) <= 4.8 * TILE_SIZE && Math.abs(py - rhY) <= 6.8 * TILE_SIZE) {
                        return false;
                    }
                }
            }
            for (let i = 0; i < czList.length; i++) {
                const cz = czList[i];
                const czR = Math.min(34, cz.r || 32);
                if (Math.hypot(cz.x - px, cz.y - py) < czR) return false;
            }
            if (Array.isArray(this.interiors)) {
                for (let i = 0; i < this.interiors.length; i++) {
                    if (Math.hypot(this.interiors[i].doorX - px, this.interiors[i].doorY - py) < 48) return false;
                }
            }
            if (Array.isArray(this.stuntRamps)) {
                for (let i = 0; i < this.stuntRamps.length; i++) {
                    if (Math.hypot(this.stuntRamps[i].x - px, this.stuntRamps[i].y - py) < 88) return false;
                }
            }
            return true;
        };

        const isCleanCurbSpot = (px, py, z) => {
            if (!isCleanLotArea(px, py, z)) return false;
            if (Array.isArray(this.streetlights)) {
                for (let i = 0; i < this.streetlights.length; i++) {
                    if (Math.hypot(this.streetlights[i].baseX - px, this.streetlights[i].baseY - py) < 28) return false;
                }
            }
            if (Array.isArray(this.trafficSignals)) {
                for (let i = 0; i < this.trafficSignals.length; i++) {
                    if (Math.hypot(this.trafficSignals[i].baseX - px, this.trafficSignals[i].baseY - py) < 48) return false;
                }
            }
            if (Array.isArray(this.parkBollardLights)) {
                for (let i = 0; i < this.parkBollardLights.length; i++) {
                    if (Math.hypot(this.parkBollardLights[i].x - px, this.parkBollardLights[i].y - py) < 34) return false;
                }
            }
            if (Array.isArray(this.vicePalms)) {
                for (let i = 0; i < this.vicePalms.length; i++) {
                    if (Math.hypot(this.vicePalms[i].x - px, this.vicePalms[i].y - py) < 36) return false;
                }
            }
            if (Array.isArray(this.trees)) {
                for (let i = 0; i < this.trees.length; i++) {
                    if (Math.hypot(this.trees[i].x - px, this.trees[i].y - py) < 36) return false;
                }
            }
            if (Array.isArray(this.viceStreetDetails)) {
                for (let i = 0; i < this.viceStreetDetails.length; i++) {
                    const vd = this.viceStreetDetails[i];
                    if (vd.kind === "BISTRO_STRING") continue;
                    const minR = vd.kind === "CAFE_TABLE" ? 15 : 32;
                    if (Math.hypot(vd.x - px, vd.y - py) < minR) return false;
                }
            }
            for (let i = 0; i < payphoneSpots.length; i++) {
                if (Math.hypot(payphoneSpots[i][0] - px, payphoneSpots[i][1] - py) < 56) return false;
            }
            return true;
        };

        const classifyDistrict = (c, r) => {
            if (c >= 425 && r >= 16 && r <= 45) return "SERA_SPACE";
            if ((c === 444 || c === 447) && r >= 76 && r <= 360) return "OCEAN_DRIVE";
            if (c >= 408 && r >= 46 && r <= 368) return "SOBE_COLLINS_WASH";
            if (c >= 325 && c < 408 && r >= 115 && r <= 230) return "STAR_VENETIAN";
            if (c >= 64 && c <= 169 && r >= 286 && r <= 298) return "VCIA_TERMINAL";
            if (c >= 135 && c <= 172 && r >= 90 && r <= 165) return "AMBROSIA_SUGAR";
            if (c >= 150 && c <= 332 && r >= 18 && r <= 78) return "NORTH_SHORES";
            if (c >= 235 && c < 325 && r >= 79 && r <= 375) return "DOWNTOWN_CUBA";
            if (c >= 170 && c < 235 && r >= 79 && r <= 375) return "HAITI_WYNWOOD";
            if (c >= 35 && c < 170 && r >= 50 && r <= 285) return "PORT_GELLHORN";
            if (c >= 20 && c < 180 && r >= 376 && r <= 500) return "GRASSRIVERS_MUD";
            if (c >= 180 && c <= 465 && r >= 376 && r <= 500) return "LEONIDA_KEYS";
            if (c < 150 && r <= 49) return "GRASSRIVERS_MUD";
            return null;
        };

        // =========================================================================
        // 1A) Discover Vice Beach & North Beach 4x2 Hotel Courtyard Surface Parking Lots (x0 = 429 & 439)
        //     Staggered with >= 22-tile spacing so courtyards feel organic rather than cloned on every block
        // =========================================================================
        for (const x0 of [429, 439]) {
            for (let y = 54; y <= 354; y++) {
                if (this.surfaceParkingLots.some((lot) => Math.hypot(lot.x0 - x0, lot.y0 - y) < 22)) {
                    continue;
                }
                let blockOk = true;
                for (let dy = 0; dy < 2 && blockOk; dy++) {
                    for (let dx = 0; dx < 4; dx++) {
                        const cx = x0 + dx;
                        const cy = y + dy;
                        const idx = cy * MAP_COLS + cx;
                        const gt = this.surfaceGround[idx];
                        const sz = this.surfaceLayer[idx] || 2;
                        const l1 = this.getBlockInfo(cx, cy, 1)?.lid || 0;
                        if (
                            sz > 2 ||
                            (gt !== GROUND_TYPE.PAWEMENT && gt !== GROUND_TYPE.FIELD) ||
                            (l1 !== 8 && l1 !== 9 && l1 !== 10 && l1 !== 98) ||
                            !isCleanLotArea((cx + 0.5) * TILE_SIZE, (cy + 0.5) * TILE_SIZE, sz)
                        ) {
                            blockOk = false;
                            break;
                        }
                    }
                }
                if (!blockOk) continue;

                let nBldg = 0;
                let sBldg = 0;
                for (let dx = 0; dx < 4; dx++) {
                    if (this.surfaceGround[(y - 1) * MAP_COLS + (x0 + dx)] === GROUND_TYPE.BUILDING) nBldg++;
                    if (this.surfaceGround[(y + 2) * MAP_COLS + (x0 + dx)] === GROUND_TYPE.BUILDING) sBldg++;
                }
                if (nBldg < 2 && sBldg < 2) continue;

                const wallSide = nBldg >= sBldg ? "N" : "S";
                this.surfaceParkingLots.push({
                    x0,
                    y0: y,
                    orientation: "H",
                    wallSide,
                    asphaltMinX: x0,
                    asphaltMaxX: x0 + 3,
                    asphaltMinY: y,
                    asphaltMaxY: y + 1,
                    stallRow: wallSide === "N" ? y : (y + 1),
                    aisleRow: wallSide === "N" ? (y + 1) : y
                });
            }
        }

        // 1B) Discover South Beach 2x4 Hotel Side-Courtyard Parking Lots (x0 = 431 & 441, e.g. y = 323..326)
        for (const x0 of [431, 441]) {
            for (let y = 290; y <= 350; y++) {
                if (this.surfaceParkingLots.some((lot) => Math.hypot(lot.x0 - x0, lot.y0 - y) < 18)) continue;
                let blockOk = true;
                let wBldg = 0;
                for (let dy = 0; dy < 4 && blockOk; dy++) {
                    if (this.surfaceGround[(y + dy) * MAP_COLS + (x0 - 1)] === GROUND_TYPE.BUILDING) wBldg++;
                    for (let dx = 0; dx < 2; dx++) {
                        const cx = x0 + dx;
                        const cy = y + dy;
                        const idx = cy * MAP_COLS + cx;
                        const gt = this.surfaceGround[idx];
                        const sz = this.surfaceLayer[idx] || 2;
                        const l1 = this.getBlockInfo(cx, cy, 1)?.lid || 0;
                        if (
                            sz > 2 ||
                            (gt !== GROUND_TYPE.PAWEMENT && gt !== GROUND_TYPE.FIELD) ||
                            (l1 !== 8 && l1 !== 9 && l1 !== 10 && l1 !== 98) ||
                            !isCleanLotArea((cx + 0.5) * TILE_SIZE, (cy + 0.5) * TILE_SIZE, sz)
                        ) {
                            blockOk = false;
                            break;
                        }
                    }
                }
                if (!blockOk || wBldg < 3) continue;
                this.surfaceParkingLots.push({
                    x0,
                    y0: y,
                    orientation: "V",
                    roadSide: "E",
                    asphaltMinX: x0,
                    asphaltMaxX: x0 + 1,
                    asphaltMinY: y,
                    asphaltMaxY: y + 3,
                    stallCol: x0,
                    aisleCol: x0 + 1
                });
            }
        }

        // 1C) Discover Mainland 3x4 Off-Street Surface Parking Lots (Downtown, Little Cuba, Little Haiti, Wynwood, Port Gellhorn, North Shores)
        let mainlandLotsCount = 0;
        for (let y = 44; y <= 368 && mainlandLotsCount < 34; y += 2) {
            for (let x = 40; x <= 420 && mainlandLotsCount < 34; x += 2) {
                if (isProtectedCompound(x, y) || isProtectedCompound(x + 2, y + 3)) continue;
                if (x >= 75 && x <= 175 && y >= 180 && y <= 262) continue; // Lake Leonida
                if (x >= 330 && x <= 406 && y >= 120 && y <= 215) continue; // Star & Venetian Island lawns
                if (this.surfaceParkingLots.some((lot) => Math.hypot(lot.x0 - x, lot.y0 - y) < 24)) continue;

                let blockOk = true;
                for (let dy = 0; dy < 4 && blockOk; dy++) {
                    for (let dx = 0; dx < 3; dx++) {
                        const cx = x + dx;
                        const cy = y + dy;
                        const idx = cy * MAP_COLS + cx;
                        const gt = this.surfaceGround[idx];
                        const sz = this.surfaceLayer[idx] || 2;
                        const l1 = this.getBlockInfo(cx, cy, 1)?.lid || 0;
                        if (
                            sz > 2 ||
                            (gt !== GROUND_TYPE.PAWEMENT && gt !== GROUND_TYPE.FIELD) ||
                            (l1 !== 8 && l1 !== 9 && l1 !== 10 && l1 !== 98) ||
                            !isCleanLotArea((cx + 0.5) * TILE_SIZE, (cy + 0.5) * TILE_SIZE, sz)
                        ) {
                            blockOk = false;
                            break;
                        }
                    }
                }
                if (!blockOk) continue;

                let wOk = true;
                let eOk = true;
                for (let dy = 0; dy < 4; dy++) {
                    if (
                        this.surfaceGround[(y + dy) * MAP_COLS + (x - 1)] !== GROUND_TYPE.PAWEMENT ||
                        this.surfaceGround[(y + dy) * MAP_COLS + (x - 2)] !== GROUND_TYPE.ROAD
                    ) {
                        wOk = false;
                    }
                    if (
                        this.surfaceGround[(y + dy) * MAP_COLS + (x + 3)] !== GROUND_TYPE.PAWEMENT ||
                        this.surfaceGround[(y + dy) * MAP_COLS + (x + 4)] !== GROUND_TYPE.ROAD
                    ) {
                        eOk = false;
                    }
                }
                const roadSide = wOk ? "W" : (eOk ? "E" : null);
                if (!roadSide) continue;

                this.surfaceParkingLots.push({
                    x0: x,
                    y0: y,
                    orientation: "V",
                    roadSide,
                    asphaltMinX: x,
                    asphaltMaxX: x + 2,
                    asphaltMinY: y,
                    asphaltMaxY: y + 3,
                    stallCol: roadSide === "W" ? (x + 2) : x,
                    aisleCol: roadSide === "W" ? (x + 1) : (x + 1)
                });
                mainlandLotsCount++;
            }
        }

        // 1D) Bespoke Real-Florida 90° Perpendicular Storefront & Facility Surface Lots (Zero Street Meters!):
        //     - Hank's Waffles & Uncle Jack's Pawn (Waffle House 90° diner storefront stalls with yellow wheel-stops)
        //     - SERA Space Center (Kennedy Space Center VAB 90° employee/engineer lots)
        //     - Ambrosia "Allied Crystal" Sugar Refinery (US Sugar Clewiston 90° shift-worker lots)
        //     - Mambas Stadium North/South Concourse (Hard Rock Stadium 90° tailgate plaza lots)
        const bespokeFacilityLots = [
            // Hank's Waffles & Pawn Shop (leaves door at 70.5, 211.5 wide open!)
            { x0: 66,  y0: 211, orientation: "H", wallSide: "N" },
            { x0: 72,  y0: 211, orientation: "H", wallSide: "N" },
            { x0: 77,  y0: 206, orientation: "V", roadSide: "E" },
            { x0: 77,  y0: 213, orientation: "V", roadSide: "E" },
            // SERA Space Center — Cape Leonida Employee & Visitor Lots
            { x0: 448, y0: 22,  orientation: "H", wallSide: "N" },
            { x0: 446, y0: 36,  orientation: "H", wallSide: "N" },
            { x0: 440, y0: 40,  orientation: "H", wallSide: "S" },
            // Ambrosia "Allied Crystal" Sugar Refinery Worker Lots
            { x0: 153, y0: 106, orientation: "H", wallSide: "N" },
            { x0: 154, y0: 117, orientation: "H", wallSide: "N" },
            // Mambas Stadium Concourse Tailgate Lots
            { x0: 175, y0: 161, orientation: "H", wallSide: "S" },
            { x0: 199, y0: 161, orientation: "H", wallSide: "S" }
        ];
        for (let bi = 0; bi < bespokeFacilityLots.length; bi++) {
            const bl = bespokeFacilityLots[bi];
            const spanX = bl.orientation === "H" ? 4 : 2;
            const spanY = bl.orientation === "H" ? 2 : 4;
            if (this.surfaceParkingLots.some((lot) =>
                bl.x0 <= lot.asphaltMaxX + 1 && (bl.x0 + spanX - 1) >= lot.asphaltMinX - 1 &&
                bl.y0 <= lot.asphaltMaxY + 1 && (bl.y0 + spanY - 1) >= lot.asphaltMinY - 1
            )) {
                continue;
            }
            let ok = true;
            for (let dy = 0; dy < spanY && ok; dy++) {
                for (let dx = 0; dx < spanX; dx++) {
                    const cx = bl.x0 + dx;
                    const cy = bl.y0 + dy;
                    if (isProtectedCompound(cx, cy)) { ok = false; break; }
                    const idx = cy * MAP_COLS + cx;
                    const gt = this.surfaceGround[idx];
                    const sz = this.surfaceLayer[idx] || 2;
                    if (
                        sz > 2 ||
                        (gt !== GROUND_TYPE.PAWEMENT && gt !== GROUND_TYPE.FIELD) ||
                        !isCleanLotArea((cx + 0.5) * TILE_SIZE, (cy + 0.5) * TILE_SIZE, sz)
                    ) {
                        ok = false;
                        break;
                    }
                }
            }
            if (!ok) continue;
            if (bl.orientation === "H") {
                this.surfaceParkingLots.push({
                    x0: bl.x0,
                    y0: bl.y0,
                    orientation: "H",
                    wallSide: bl.wallSide,
                    asphaltMinX: bl.x0,
                    asphaltMaxX: bl.x0 + 3,
                    asphaltMinY: bl.y0,
                    asphaltMaxY: bl.y0 + 1,
                    stallRow: bl.wallSide === "N" ? bl.y0 : (bl.y0 + 1),
                    aisleRow: bl.wallSide === "N" ? (bl.y0 + 1) : bl.y0
                });
            } else {
                this.surfaceParkingLots.push({
                    x0: bl.x0,
                    y0: bl.y0,
                    orientation: "V",
                    roadSide: bl.roadSide,
                    asphaltMinX: bl.x0,
                    asphaltMaxX: bl.x0 + 1,
                    asphaltMinY: bl.y0,
                    asphaltMaxY: bl.y0 + 3,
                    stallCol: bl.roadSide === "W" ? (bl.x0 + 1) : bl.x0,
                    aisleCol: bl.roadSide === "W" ? bl.x0 : (bl.x0 + 1)
                });
            }
        }

        // Populate stalls for all Off-Street Surface Parking Lots & mark their ground tiles as roadParkingNavIdx
        for (let li = 0; li < this.surfaceParkingLots.length; li++) {
            const lot = this.surfaceParkingLots[li];
            for (let r = lot.asphaltMinY; r <= lot.asphaltMaxY; r++) {
                for (let c = lot.asphaltMinX; c <= lot.asphaltMaxX; c++) {
                    this.voxelGrid[(2 * MAP_ROWS + r) * MAP_COLS + c] = this.roadParkingNavIdx;
                    this.surfaceGround[r * MAP_COLS + c] = GROUND_TYPE.ROAD;
                }
            }
            const minPxX = lot.asphaltMinX * TILE_SIZE - 16;
            const maxPxX = (lot.asphaltMaxX + 1) * TILE_SIZE + 16;
            const minPxY = lot.asphaltMinY * TILE_SIZE - 16;
            const maxPxY = (lot.asphaltMaxY + 1) * TILE_SIZE + 16;
            if (Array.isArray(this.vicePalms)) {
                this.vicePalms = this.vicePalms.filter((pm) => pm.x < minPxX || pm.x > maxPxX || pm.y < minPxY || pm.y > maxPxY);
            }
            if (Array.isArray(this.trees)) {
                this.trees = this.trees.filter((tr) => tr.x < minPxX || tr.x > maxPxX || tr.y < minPxY || tr.y > maxPxY);
            }

            if (lot.orientation === "H") {
                // 4x2 Courtyard Lot: 3 spacious perpendicular (90°) stalls (76px wide each) across the 256px lot width
                const sr = lot.stallRow;
                const backDirY = lot.wallSide === "N" ? -1 : 1;
                const baseAng = lot.wallSide === "N" ? Math.PI * 0.5 : -Math.PI * 0.5;
                const lotCenterX = ((lot.asphaltMinX + lot.asphaltMaxX + 1) * 0.5) * TILE_SIZE;
                const stallSpacing = 76.0;
                const openSlot = ((li * 2 + 1) % 3);
                for (let slotIdx = 0; slotIdx < 3; slotIdx++) {
                    const scx = lotCenterX + (slotIdx - 1) * stallSpacing;
                    const scy = (sr + 0.5) * TILE_SIZE + backDirY * 2.0;
                    const sc = Math.floor(scx / TILE_SIZE);
                    const districtKey = classifyDistrict(sc, sr) || "SOBE_COLLINS_WASH";
                    const stallHash = (((sc * 73856093) ^ (sr * 19349663) ^ ((li * 3 + slotIdx) * 83492791)) >>> 0);
                    const jitterX = (((stallHash & 0xff) / 255.0) - 0.5) * 2.8;
                    const jitterY = ((((stallHash >>> 8) & 0xff) / 255.0) - 0.5) * 3.0;
                    const jitterAng = ((((stallHash >>> 16) & 0xff) / 255.0) - 0.5) * 0.052;
                    const px = scx + jitterX;
                    const py = scy + jitterY;
                    const surfZ = this.surfaceLayer[sr * MAP_COLS + sc] || 2.0;
                    const spawnCar = (slotIdx !== openSlot) && isCleanCurbSpot(scx, scy, surfZ);
                    const pool = districtSpecs[districtKey] || districtSpecs.SOBE_COLLINS_WASH;
                    const specKey = pool[stallHash % pool.length];

                    if (spawnCar) {
                        districtCounts[districtKey] = (districtCounts[districtKey] || 0) + 1;
                    }
                    bays.push({
                        c: sc,
                        r: sr,
                        dc: 0,
                        dr: -backDirY,
                        x: px,
                        y: py,
                        stallCenterX: scx,
                        stallCenterY: scy,
                        stallWidth: 74.0,
                        z: surfZ,
                        angle: baseAng + jitterAng,
                        isLotParked: true,
                        emptyStall: !spawnCar,
                        wheelStopX: scx,
                        wheelStopY: (sr + 0.5) * TILE_SIZE + backDirY * 24.5,
                        districtKey,
                        specKey
                    });
                }
            } else {
                // 3x4 or 2x4 Vertical Surface Lot: 3 spacious perpendicular (90°) stalls (76px wide each) along the 256px lot height
                const sc = lot.stallCol;
                const backDirX = lot.roadSide === "W" ? 1 : -1;
                const baseAng = lot.roadSide === "W" ? 0 : Math.PI;
                const lotCenterY = ((lot.asphaltMinY + lot.asphaltMaxY + 1) * 0.5) * TILE_SIZE;
                const stallSpacing = 76.0;
                const openSlot = ((li * 2 + 2) % 3);
                for (let slotIdx = 0; slotIdx < 3; slotIdx++) {
                    const scx = (sc + 0.5) * TILE_SIZE + backDirX * 2.0;
                    const scy = lotCenterY + (slotIdx - 1) * stallSpacing;
                    const sr = Math.floor(scy / TILE_SIZE);
                    const districtKey = classifyDistrict(sc, sr) || "DOWNTOWN_CUBA";
                    const stallHash = (((sc * 73856093) ^ (sr * 19349663) ^ ((li * 3 + slotIdx) * 83492791)) >>> 0);
                    const jitterX = (((stallHash & 0xff) / 255.0) - 0.5) * 3.0;
                    const jitterY = ((((stallHash >>> 8) & 0xff) / 255.0) - 0.5) * 2.8;
                    const jitterAng = ((((stallHash >>> 16) & 0xff) / 255.0) - 0.5) * 0.052;
                    const px = scx + jitterX;
                    const py = scy + jitterY;
                    const surfZ = this.surfaceLayer[sr * MAP_COLS + sc] || 2.0;
                    const spawnCar = (slotIdx !== openSlot) && isCleanCurbSpot(scx, scy, surfZ);
                    const pool = districtSpecs[districtKey] || districtSpecs.DOWNTOWN_CUBA;
                    const specKey = pool[stallHash % pool.length];

                    if (spawnCar) {
                        districtCounts[districtKey] = (districtCounts[districtKey] || 0) + 1;
                    }
                    bays.push({
                        c: sc,
                        r: sr,
                        dc: -backDirX,
                        dr: 0,
                        x: px,
                        y: py,
                        stallCenterX: scx,
                        stallCenterY: scy,
                        stallWidth: 74.0,
                        z: surfZ,
                        angle: baseAng + jitterAng,
                        isLotParked: true,
                        emptyStall: !spawnCar,
                        wheelStopX: (sc + 0.5) * TILE_SIZE + backDirX * 24.5,
                        wheelStopY: scy,
                        districtKey,
                        specKey
                    });
                }
            }
        }

        // =========================================================================
        // 2) Build Asymmetric, Spacious Recessed Asphalt Curbside Parallel Parking Bays
        //    along both the wide boulevard esplanades (c = 52/55, 284/287, 424/427, 434/437, 444)
        //    AND intelligently across the urban mainland North-South avenues in Downtown,
        //    Little Havana, Little Haiti, Wynwood & Port Gellhorn (c = 61..274).
        //    Note: c = 447 is the Lummus Park beach promenade edge and must NEVER have asphalt bays carved into it!
        // =========================================================================
        const avenueCurbSpecs = [
            // Port Gellhorn boulevards & urban avenues
            [52, 1, true], [55, -1, true],
            [61, 1, false], [64, -1, false], [68, 1, false], [71, -1, false], [87, 1, false], [90, -1, false], [125, 1, false], [130, -1, false], [165, 1, false], [168, -1, false],
            // Little Haiti & Wynwood avenues
            [175, 1, false], [178, -1, false], [187, 1, false], [190, -1, false], [199, 1, false], [202, -1, false], [211, 1, false], [214, -1, false], [223, 1, false], [226, -1, false],
            // Downtown & Little Havana avenues (1st Ave, 2nd Ave, Miami Ave, Flagler/NE 1st, Biscayne Blvd)
            [235, 1, false], [238, -1, false], [247, 1, false], [250, -1, false], [259, 1, false], [262, -1, false], [271, 1, false], [274, -1, false],
            [284, 1, true], [287, -1, true],
            // South Beach & North Beach avenues (West/Alton, Washington/Collins, Ocean Drive West side)
            [424, 1, true], [427, -1, true], [434, 1, true], [437, -1, true], [444, 1, true]
        ];
        for (let ci = 0; ci < avenueCurbSpecs.length; ci++) {
            const [c, dc, isConvertedBoulevard] = avenueCurbSpecs[ci];
            const minScanR = isConvertedBoulevard ? 50 : 44;
            let r = minScanR;
            while (r <= 372) {
                const isEligibleRow = (ry) => {
                    if (ry < minScanR || ry > 372) return false;
                    if (!isConvertedBoulevard && isProtectedCompound(c, ry)) return false;
                    // Exclude SERA Space Center & Ambrosia Sugar Refinery from urban street parking bays (they use 90° facility lots!)
                    if ((c >= 425 && ry <= 45) || (c >= 145 && c <= 169 && ry >= 98 && ry <= 128)) return false;
                    // Never carve commercial curbside parking bays next to 3D residential villa lots (which have their own private driveways)
                    if (Array.isArray(this.residentialHouses)) {
                        for (let hi = 0; hi < this.residentialHouses.length; hi++) {
                            const rh = this.residentialHouses[hi];
                            const rhC = rh.x !== undefined ? (rh.x / TILE_SIZE) : rh.c;
                            const rhR = rh.y !== undefined ? (rh.y / TILE_SIZE) : rh.r;
                            if (Math.abs(c - rhC) <= 4.8 && Math.abs(ry - rhR) <= 6.8) {
                                return false;
                            }
                        }
                    }
                    // Never place a curbside parallel bay across the actual road entrance/frontage of an off-street surface parking lot
                    // (Courtyard lots behind buildings — e.g. x0 = 439..442 behind Hotel Dixon — must NEVER block Ocean Drive c = 444!)
                    if (Array.isArray(this.surfaceParkingLots)) {
                        for (let li = 0; li < this.surfaceParkingLots.length; li++) {
                            const lot = this.surfaceParkingLots[li];
                            if (ry < lot.asphaltMinY - 1 || ry > lot.asphaltMaxY + 1) continue;
                            if (c >= lot.asphaltMinX && c <= lot.asphaltMaxX) return false;
                            if (lot.orientation === "V") {
                                if (lot.roadSide === "W" && c >= lot.asphaltMinX - 2 && c < lot.asphaltMinX) return false;
                                if (lot.roadSide === "E" && c > lot.asphaltMaxX && c <= lot.asphaltMaxX + 2) return false;
                            }
                        }
                    }
                    if (isConvertedBoulevard) {
                        const maskVal = this.boulevardParkingEsplanadeMask
                            ? this.boulevardParkingEsplanadeMask[ry * MAP_COLS + c]
                            : 0;
                        if (!maskVal) return false;
                    } else {
                        const idx = ry * MAP_COLS + c;
                        const roadIdx = ry * MAP_COLS + (c + dc);
                        const road2Idx = ry * MAP_COLS + (c + 2 * dc);
                        const backIdx = ry * MAP_COLS + (c - dc);
                        if (
                            this.surfaceGround[idx] !== GROUND_TYPE.PAWEMENT ||
                            (this.surfaceLayer[idx] || 2) !== 2 ||
                            this.surfaceGround[roadIdx] !== GROUND_TYPE.ROAD ||
                            (this.surfaceLayer[roadIdx] || 2) !== 2 ||
                            this.surfaceGround[road2Idx] !== GROUND_TYPE.ROAD
                        ) {
                            return false;
                        }
                        const backGt = this.surfaceGround[backIdx];
                        const backSz = this.surfaceLayer[backIdx] || 2;
                        const isWideSidewalk = (backGt === GROUND_TYPE.PAWEMENT || backGt === GROUND_TYPE.FIELD) && backSz === 2;
                        const isUrbanCommercialBlock = (c >= 58 && c <= 324 && backGt === GROUND_TYPE.BUILDING);
                        if (!isWideSidewalk && !isUrbanCommercialBlock) return false;
                    }
                    // Never carve a curbside parking bay on the immediate corner tile next to a cross-street or T-junction (keeps traffic signals & crosswalk corners 100% clear)
                    if (
                        this.surfaceGround[(ry - 1) * MAP_COLS + c] === GROUND_TYPE.ROAD ||
                        this.surfaceGround[(ry + 1) * MAP_COLS + c] === GROUND_TYPE.ROAD
                    ) {
                        return false;
                    }
                    if (this.isStopLineBlock(c + dc, ry)) return false;
                    const roadBlk = this.getBlockInfo(c + dc, ry, 1);
                    if (!roadBlk || roadBlk.lid === 25 || roadBlk.lid === 24) return false;
                    if (!isConvertedBoulevard) {
                        const lid = roadBlk.lid;
                        if (lid !== 74 && lid !== 2 && lid !== 75 && lid !== 80 && lid !== 81 && lid !== 82) return false;
                    }
                    const roadEdgeX = (c + (dc > 0 ? 1 : 0)) * TILE_SIZE;
                    const stallX = roadEdgeX - dc * 21.0;
                    const stallY = (ry + 0.5) * TILE_SIZE;
                    return isCleanLotArea(stallX, stallY, this.surfaceLayer[ry * MAP_COLS + c] || 2.0);
                };

                if (!isEligibleRow(r)) {
                    r++;
                    continue;
                }
                const runStart = r;
                while (r <= 372 && isEligibleRow(r)) {
                    r++;
                }
                const runEnd = r - 1;
                const fullRunLen = runEnd - runStart + 1;
                if (fullRunLen < 2) continue;

                // Find the longest contiguous wide-esplanade sub-run (PAWEMENT or FIELD behind the sidewalk)
                // and longest contiguous uniform building-facade sub-run inside [runStart..runEnd]
                let bestWideStart = -1, bestWideLen = 0;
                let curWideStart = -1, curWideLen = 0;
                let bestBldgStart = -1, bestBldgLen = 0;
                let curBldgStart = -1, curBldgLen = 0;
                for (let ry = runStart; ry <= runEnd; ry++) {
                    const backIdx = ry * MAP_COLS + (c - dc);
                    const backGt = this.surfaceGround[backIdx];
                    const backSz = this.surfaceLayer[backIdx] || 2;
                    if (isConvertedBoulevard || ((backGt === GROUND_TYPE.PAWEMENT || backGt === GROUND_TYPE.FIELD) && backSz === 2)) {
                        if (curWideLen === 0) curWideStart = ry;
                        curWideLen++;
                        if (curWideLen > bestWideLen) {
                            bestWideLen = curWideLen;
                            bestWideStart = curWideStart;
                        }
                        curBldgLen = 0;
                    } else if (backGt === GROUND_TYPE.BUILDING) {
                        if (curBldgLen === 0) curBldgStart = ry;
                        curBldgLen++;
                        if (curBldgLen > bestBldgLen) {
                            bestBldgLen = curBldgLen;
                            bestBldgStart = curBldgStart;
                        }
                        curWideLen = 0;
                    } else {
                        curWideLen = 0;
                        curBldgLen = 0;
                    }
                }
                const isWideEsplanadeRun = isConvertedBoulevard || (bestWideLen >= 3);
                if (!isWideEsplanadeRun && bestBldgLen < 4) continue;
                const effStart = isWideEsplanadeRun ? bestWideStart : bestBldgStart;
                const effEnd = isWideEsplanadeRun ? (bestWideStart + bestWideLen - 1) : (bestBldgStart + bestBldgLen - 1);
                const effLen = effEnd - effStart + 1;

                const aveC0 = dc > 0 ? c : (c - 3);
                const blockBucket = Math.floor(effStart / 4);
                const pairHash = (((aveC0 * 73856093) ^ (blockBucket * 19349663)) >>> 0) % 100;
                const sideHash = (((c * 83492791) ^ (effStart * 2971215073)) >>> 0);

                if (isConvertedBoulevard) {
                    // Break systematic left/right mirroring on major boulevards
                    if (c !== 444) {
                        if (dc > 0 && pairHash >= 34 && pairHash < 68) continue;
                        if (dc < 0 && pairHash < 34) continue;
                        if (pairHash >= 88) continue;
                    } else {
                        // Keep continuous Art Deco hotel curb parking along iconic South Beach Ocean Drive (r >= 195),
                        // only leaving occasional un-bayed stretches north of r < 195!
                        if (effStart < 195 && pairHash >= 82 && (blockBucket % 3) === 1) continue;
                    }
                } else if (isWideEsplanadeRun) {
                    // On wide mainland plazas/parks (c = 61..274), require >= 3 tiles and stagger left/right so bays feel organic
                    if (effLen < 3) continue;
                    if (dc > 0 && pairHash >= 44) continue;
                    if (dc < 0 && (pairHash < 44 || pairHash >= 88)) continue;
                } else {
                    // On standard building-lined Downtown / Little Havana / Wynwood blocks:
                    // - Require >= 4 clean tiles and inset away from intersections
                    // - Selective urban density (strictly NEVER on both West and East sides of the same block!)
                    if (effLen < 4) continue;
                    const sideQuota = (c >= 235 && c <= 274) ? 36 : 26;
                    if (dc > 0 && pairHash >= sideQuota) continue;
                    if (dc < 0 && (pairHash < 50 || pairHash >= (50 + sideQuota))) continue;
                }

                // Choose spacious parallel parking stalls (78px..88px long per stall instead of 59px,
                // so every car has 16px+ clearance in front and behind and never touches adjacent cars!)
                let r0 = effStart;
                let r1 = effEnd;
                if (!isWideEsplanadeRun) {
                    // Center a compact 2- or 3-tile bay mid-block and ensure >= 1 full sidewalk tile remains at street corners
                    const targetTiles = (effLen >= 5) ? 3 : 2;
                    const offset = Math.floor((effLen - targetTiles) * 0.5);
                    r0 = effStart + offset;
                    r1 = r0 + targetTiles - 1;
                    if (
                        this.surfaceGround[(r0 - 1) * MAP_COLS + c] !== GROUND_TYPE.PAWEMENT ||
                        this.surfaceGround[(r1 + 1) * MAP_COLS + c] !== GROUND_TYPE.PAWEMENT
                    ) {
                        continue;
                    }
                } else if (effLen > 4) {
                    const targetTiles = 3 + ((sideHash >>> 3) & 1);
                    const offset = ((sideHash >>> 5) % (effLen - targetTiles + 1));
                    r0 = effStart + offset;
                    r1 = r0 + targetTiles - 1;
                }
                const runTiles = r1 - r0 + 1;

                // Never allow two bays on the same avenue (West & East curbs, |st.c - c| <= 4) to overlap or sit directly across the street from each other!
                if (this.curbParkingStrips.some((st) => Math.abs(st.c - c) <= 4 && r0 <= st.r1 + 3 && r1 >= st.r0 - 3)) {
                    continue;
                }

                let numStalls = 2;
                let stallLen = 84.0;
                if (runTiles === 2) {
                    numStalls = 1;
                    stallLen = 88.0;
                } else if (runTiles === 3) {
                    numStalls = 2;
                    stallLen = 82.0;
                } else {
                    // 4-tile block (256px): either 2 extra-long 88px stalls or 3 spacious 78px stalls
                    numStalls = ((sideHash & 3) === 0) ? 2 : 3;
                    stallLen = (numStalls === 2) ? 88.0 : 78.0;
                }

                const taperMargin = 13.0;
                const totalBayLen = numStalls * stallLen + taperMargin * 2.0;
                const spanCenterY = ((r0 + r1 + 1) * 0.5) * TILE_SIZE;
                const yMin = spanCenterY - totalBayLen * 0.5;
                const yMax = spanCenterY + totalBayLen * 0.5;

                const roadEdgeX = (c + (dc > 0 ? 1 : 0)) * TILE_SIZE;
                const bayDepth = isWideEsplanadeRun ? 42.0 : 40.0;
                const carOffsetFromRoadEdge = 21.0;
                const surfZ = this.surfaceLayer[r0 * MAP_COLS + c] || 2.0;
                const adjRoadLid = this.getBlockInfo(c + dc, r0, 1)?.lid || 0;
                const darkAsphalt = (adjRoadLid === 2 || adjRoadLid === 75 || adjRoadLid === 81 || adjRoadLid === 82);

                // Clear any pre-generated sidewalk flora inside this recessed bay footprint before checking stall cleanliness
                if (Array.isArray(this.vicePalms)) {
                    this.vicePalms = this.vicePalms.filter((pm) => !(Math.floor(pm.x / TILE_SIZE) === c && pm.y >= yMin - 18.0 && pm.y <= yMax + 18.0));
                }
                if (Array.isArray(this.trees)) {
                    this.trees = this.trees.filter((tr) => !(Math.floor(tr.x / TILE_SIZE) === c && tr.y >= yMin - 18.0 && tr.y <= yMax + 18.0));
                }

                const baseParkAng = dc > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
                const fwdY = Math.sin(baseParkAng);

                // Choose at most 1 open stall in ~45% of multi-stall bays (and NEVER leave an entire bay empty!)
                const hasOpenStall = (numStalls >= 3)
                    ? ((sideHash % 10) < 6)
                    : (numStalls === 2 ? ((sideHash % 10) < 4) : false);
                const openStallIdx = hasOpenStall ? ((sideHash >>> 7) % numStalls) : -1;
                let spawnedInBay = 0;
                const pendingBays = [];

                for (let k = 0; k < numStalls; k++) {
                    const stallCenterX = roadEdgeX - dc * carOffsetFromRoadEdge;
                    const stallCenterY = (yMin + taperMargin) + (k + 0.5) * stallLen;
                    const ry = Math.floor(stallCenterY / TILE_SIZE);
                    const stallHash = (((c * 73856093) ^ ((ry + k * 7) * 19349663) ^ sideHash) >>> 0);
                    // Subtle human parking variance (stays well inside the generous stall!)
                    const jitterX = (((stallHash & 0xff) / 255.0) - 0.5) * 2.4;
                    const jitterY = ((((stallHash >>> 8) & 0xff) / 255.0) - 0.5) * 4.4;
                    const jitterAng = ((((stallHash >>> 16) & 0xff) / 0xff) - 0.5) * 0.060;

                    const carX = stallCenterX + jitterX;
                    const carY = stallCenterY + jitterY;

                    const districtKey = classifyDistrict(c, ry) || "DOWNTOWN_CUBA";
                    const pool = districtSpecs[districtKey] || districtSpecs.DOWNTOWN_CUBA;
                    const specKey = pool[stallHash % pool.length];

                    const wantEmpty = (k === openStallIdx) && !(k === numStalls - 1 && spawnedInBay === 0);

                    const canSpawnCar = !wantEmpty &&
                        isCleanCurbSpot(stallCenterX, stallCenterY, surfZ) &&
                        ((districtCounts[districtKey] + spawnedInBay) < districtLimits[districtKey]);

                    if (canSpawnCar) {
                        spawnedInBay++;
                    }

                    // 3D dual-head parking meter on the raised sidewalk behind the bay curb (1 dual meter per 2 stalls)
                    const hasMeter = ((k % 2) === 0);
                    const meterX = roadEdgeX - dc * (bayDepth + (isWideEsplanadeRun ? 6.0 : 5.0));
                    const meterY = stallCenterY + fwdY * (stallLen * 0.28);

                    pendingBays.push({
                        c,
                        r: ry,
                        dc,
                        dr: 0,
                        x: carX,
                        y: carY,
                        stallCenterX,
                        stallCenterY,
                        stallLen: stallLen - 4.0,
                        z: surfZ,
                        angle: baseParkAng + jitterAng,
                        roadEdgeX,
                        bayDepth,
                        emptyStall: !canSpawnCar,
                        hasMeter,
                        meterX,
                        meterY,
                        stallSeed: stallHash,
                        districtKey,
                        specKey
                    });
                }

                // Never carve an empty recessed parking bay with 0 parked cars
                if (spawnedInBay === 0) continue;

                for (let ry = r0; ry <= r1; ry++) {
                    this.voxelGrid[(2 * MAP_ROWS + ry) * MAP_COLS + c] = this.roadParkingNavIdx;
                }
                this.curbParkingStrips.push({
                    c,
                    dc,
                    r0,
                    r1,
                    roadEdgeX,
                    yMin,
                    yMax,
                    bayDepth,
                    z: surfZ,
                    darkAsphalt,
                    seed: sideHash
                });
                for (let k = 0; k < pendingBays.length; k++) {
                    if (!pendingBays[k].emptyStall) {
                        districtCounts[pendingBays[k].districtKey]++;
                    }
                    bays.push(pendingBays[k]);
                }
            }
        }

        // =========================================================================
        // 2B) Build East-West Horizontal Cross-Street Curbside Parallel Parking Bays (dc = 0, dr = ±1)
        //     along eligible commercial cross-streets in Calle Ocho / Little Havana (incl. South Cuba),
        //     Wynwood, Downtown, Port Gellhorn, North Vice Shores, and South/North Beach cross-streets,
        //     strictly single-sided per block and well clear of intersections & stop-lines!
        // =========================================================================
        for (let r = 46; r <= 372; r++) {
            for (const dr of [1, -1]) {
                let c = 56;
                while (c <= 442) {
                    if (r >= 82 && r <= 280 && c >= 323 && c <= 414) {
                        c = 415;
                        continue;
                    }
                    const isEligibleCol = (cx) => {
                        if (cx < 56 || cx > 442 || (r >= 82 && r <= 280 && cx >= 323 && cx <= 414)) return false;
                        // Dedicated VCIA Airport Terminal Curb (r=294), SERA & Ambrosia handled without street meters!
                        if (r >= 292 && r <= 298 && cx >= 66 && cx <= 165) return false;
                        if (cx >= 145 && cx <= 169 && r >= 98 && r <= 128) return false;
                        if (isProtectedCompound(cx, r)) return false;
                        if (this.boulevardParkingEsplanadeMask && this.boulevardParkingEsplanadeMask[r * MAP_COLS + cx]) return false;
                        if (Array.isArray(this.residentialHouses)) {
                            for (let hi = 0; hi < this.residentialHouses.length; hi++) {
                                const rh = this.residentialHouses[hi];
                                const rhC = rh.x !== undefined ? (rh.x / TILE_SIZE) : rh.c;
                                const rhR = rh.y !== undefined ? (rh.y / TILE_SIZE) : rh.r;
                                if (Math.abs(cx - rhC) <= 4.8 && Math.abs(r - rhR) <= 6.8) return false;
                            }
                        }
                        if (Array.isArray(this.surfaceParkingLots)) {
                            for (let li = 0; li < this.surfaceParkingLots.length; li++) {
                                const lot = this.surfaceParkingLots[li];
                                if (cx >= lot.asphaltMinX - 1 && cx <= lot.asphaltMaxX + 1 && r >= lot.asphaltMinY - 2 && r <= lot.asphaltMaxY + 2) {
                                    return false;
                                }
                            }
                        }
                        const idx = r * MAP_COLS + cx;
                        const roadIdx = (r + dr) * MAP_COLS + cx;
                        const road2Idx = (r + 2 * dr) * MAP_COLS + cx;
                        const backIdx = (r - dr) * MAP_COLS + cx;
                        if (
                            this.surfaceGround[idx] !== GROUND_TYPE.PAWEMENT ||
                            (this.surfaceLayer[idx] || 2) !== 2 ||
                            this.surfaceGround[roadIdx] !== GROUND_TYPE.ROAD ||
                            (this.surfaceLayer[roadIdx] || 2) !== 2 ||
                            this.surfaceGround[road2Idx] !== GROUND_TYPE.ROAD
                        ) {
                            return false;
                        }
                        const backGt = this.surfaceGround[backIdx];
                        const backSz = this.surfaceLayer[backIdx] || 2;
                        const isWideSidewalk = (backGt === GROUND_TYPE.PAWEMENT || backGt === GROUND_TYPE.FIELD) && backSz === 2;
                        const isUrbanBldg = (backGt === GROUND_TYPE.BUILDING);
                        if (!isWideSidewalk && !isUrbanBldg) return false;
                        if (
                            this.surfaceGround[r * MAP_COLS + (cx - 1)] === GROUND_TYPE.ROAD ||
                            this.surfaceGround[r * MAP_COLS + (cx + 1)] === GROUND_TYPE.ROAD
                        ) {
                            return false;
                        }
                        if (this.isStopLineBlock(cx, r + dr)) return false;
                        const roadBlk = this.getBlockInfo(cx, r + dr, 1);
                        if (!roadBlk || roadBlk.lid === 25 || roadBlk.lid === 24) return false;
                        const navRoad = this.getNavigationBlock(cx, r + dr, 2.0);
                        if (!navRoad || navRoad.groundType !== GROUND_TYPE.ROAD || navRoad.isParkingBay || navRoad.isRailway) return false;
                        if (navRoad.up || navRoad.down || ((navRoad.left ? 1 : 0) + (navRoad.right ? 1 : 0)) !== 1) return false;

                        const roadEdgeY = (r + (dr > 0 ? 1 : 0)) * TILE_SIZE;
                        const stallX = (cx + 0.5) * TILE_SIZE;
                        const stallY = roadEdgeY - dr * 21.0;
                        return isCleanLotArea(stallX, stallY, this.surfaceLayer[idx] || 2.0);
                    };

                    if (!isEligibleCol(c)) {
                        c++;
                        continue;
                    }
                    const runStart = c;
                    while (c <= 442 && !(r >= 82 && r <= 280 && c >= 323 && c <= 414) && isEligibleCol(c)) {
                        c++;
                    }
                    const runEnd = c - 1;
                    const effLen = runEnd - runStart + 1;
                    if (effLen < 4) continue;

                    const stR0 = dr > 0 ? r : (r - 3);
                    const colBucket = Math.floor(runStart / 4);
                    const pairHash = (((stR0 * 19349663) ^ (colBucket * 73856093)) >>> 0) % 100;
                    const sideHash = (((r * 83492791) ^ (runStart * 2971215073)) >>> 0);
                    const sideQuota = (runStart >= 415 || (runStart >= 235 && runStart <= 322)) ? 38 : 28;
                    if (dr > 0 && pairHash >= sideQuota) continue;
                    if (dr < 0 && (pairHash < 50 || pairHash >= (50 + sideQuota))) continue;

                    const targetTiles = (effLen >= 6) ? 3 : 2;
                    const offset = Math.floor((effLen - targetTiles) * 0.5);
                    const c0 = runStart + offset;
                    const c1 = c0 + targetTiles - 1;
                    if (
                        this.surfaceGround[r * MAP_COLS + (c0 - 1)] !== GROUND_TYPE.PAWEMENT ||
                        this.surfaceGround[r * MAP_COLS + (c1 + 1)] !== GROUND_TYPE.PAWEMENT
                    ) {
                        continue;
                    }
                    // Never overlap a vertical strip or sit across the street from another horizontal strip!
                    if (this.curbParkingStrips.some((st) => st.isHorizontal
                        ? (Math.abs(st.r - r) <= 4 && c0 <= st.c1 + 3 && c1 >= st.c0 - 3)
                        : (st.c >= c0 - 1 && st.c <= c1 + 1 && r >= st.r0 - 1 && r <= st.r1 + 1)
                    )) {
                        continue;
                    }

                    const navSample = this.getNavigationBlock(c0, r + dr, 2.0);
                    const baseParkAng = (navSample && navSample.right) ? 0 : Math.PI;
                    const fwdX = Math.cos(baseParkAng);
                    const runTiles = c1 - c0 + 1;
                    const numStalls = (runTiles >= 3) ? 2 : 1;
                    const stallLen = (numStalls === 2) ? 82.0 : 88.0;
                    const taperMargin = 13.0;
                    const totalBayLen = numStalls * stallLen + taperMargin * 2.0;
                    const spanCenterX = ((c0 + c1 + 1) * 0.5) * TILE_SIZE;
                    const xMin = spanCenterX - totalBayLen * 0.5;
                    const xMax = spanCenterX + totalBayLen * 0.5;
                    const roadEdgeY = (r + (dr > 0 ? 1 : 0)) * TILE_SIZE;
                    const bayDepth = 40.0;
                    const carOffsetFromRoadEdge = 21.0;
                    const surfZ = this.surfaceLayer[r * MAP_COLS + c0] || 2.0;
                    const adjRoadLid = this.getBlockInfo(c0, r + dr, 1)?.lid || 0;
                    const darkAsphalt = (adjRoadLid === 2 || adjRoadLid === 75 || adjRoadLid === 81 || adjRoadLid === 82);

                    if (Array.isArray(this.vicePalms)) {
                        this.vicePalms = this.vicePalms.filter((pm) => !(Math.floor(pm.y / TILE_SIZE) === r && pm.x >= xMin - 18.0 && pm.x <= xMax + 18.0));
                    }
                    if (Array.isArray(this.trees)) {
                        this.trees = this.trees.filter((tr) => !(Math.floor(tr.y / TILE_SIZE) === r && tr.x >= xMin - 18.0 && tr.x <= xMax + 18.0));
                    }

                    const hasOpenStall = (numStalls === 2) ? ((sideHash % 10) < 4) : false;
                    const openStallIdx = hasOpenStall ? ((sideHash >>> 7) % numStalls) : -1;
                    let spawnedInBay = 0;
                    const pendingBays = [];

                    for (let k = 0; k < numStalls; k++) {
                        const stallCenterX = (xMin + taperMargin) + (k + 0.5) * stallLen;
                        const stallCenterY = roadEdgeY - dr * carOffsetFromRoadEdge;
                        const cx = Math.floor(stallCenterX / TILE_SIZE);
                        const stallHash = ((((cx + k * 7) * 73856093) ^ (r * 19349663) ^ sideHash) >>> 0);
                        const jitterX = ((((stallHash >>> 8) & 0xff) / 255.0) - 0.5) * 4.4;
                        const jitterY = (((stallHash & 0xff) / 255.0) - 0.5) * 2.4;
                        const jitterAng = ((((stallHash >>> 16) & 0xff) / 255.0) - 0.5) * 0.060;
                        const carX = stallCenterX + jitterX;
                        const carY = stallCenterY + jitterY;
                        const districtKey = classifyDistrict(cx, r) || (cx >= 415 ? "SOBE_COLLINS_WASH" : "DOWNTOWN_CUBA");
                        const pool = districtSpecs[districtKey] || districtSpecs.DOWNTOWN_CUBA;
                        const specKey = pool[stallHash % pool.length];
                        const wantEmpty = (k === openStallIdx) && !(k === numStalls - 1 && spawnedInBay === 0);
                        const canSpawnCar = !wantEmpty &&
                            isCleanCurbSpot(stallCenterX, stallCenterY, surfZ) &&
                            ((districtCounts[districtKey] + spawnedInBay) < districtLimits[districtKey]);
                        if (canSpawnCar) spawnedInBay++;

                        const hasMeter = ((k % 2) === 0);
                        const meterX = stallCenterX + fwdX * (stallLen * 0.28);
                        const meterY = roadEdgeY - dr * (bayDepth + 5.0);

                        pendingBays.push({
                            c: cx,
                            r,
                            dc: 0,
                            dr,
                            x: carX,
                            y: carY,
                            stallCenterX,
                            stallCenterY,
                            stallLen: stallLen - 4.0,
                            z: surfZ,
                            angle: baseParkAng + jitterAng,
                            baseParkAng,
                            roadEdgeY,
                            bayDepth,
                            isHorizontal: true,
                            emptyStall: !canSpawnCar,
                            hasMeter,
                            meterX,
                            meterY,
                            stallSeed: stallHash,
                            districtKey,
                            specKey
                        });
                    }

                    if (spawnedInBay === 0) continue;

                    for (let cx = c0; cx <= c1; cx++) {
                        const bGt = this.surfaceGround[(r - dr) * MAP_COLS + cx];
                        if (bGt === GROUND_TYPE.PAWEMENT || bGt === GROUND_TYPE.FIELD) {
                            this.voxelGrid[(2 * MAP_ROWS + r) * MAP_COLS + cx] = this.roadParkingNavIdx;
                        }
                    }
                    this.curbParkingStrips.push({
                        isHorizontal: true,
                        r,
                        dr,
                        c0,
                        c1,
                        roadEdgeY,
                        xMin,
                        xMax,
                        bayDepth,
                        z: surfZ,
                        darkAsphalt,
                        seed: sideHash
                    });
                    for (let k = 0; k < pendingBays.length; k++) {
                        if (!pendingBays[k].emptyStall) {
                            districtCounts[pendingBays[k].districtKey]++;
                        }
                        bays.push(pendingBays[k]);
                    }
                }
            }
        }

        // =========================================================================
        // 2B-VCIA) Dedicated VCIA International Airport Terminal Curbside Taxi & Shuttle Drop-Off Stand
        //          (r = 294, dr = 1 along Terminal Departures/Arrivals Plaza — STRICTLY ZERO PARKING METERS!)
        // =========================================================================
        for (const c0 of [78, 88, 98, 108, 130, 142]) {
            const r = 294, dr = 1, c1 = c0 + 2;
            let vciaOk = true;
            for (let cx = c0 - 1; cx <= c1 + 1; cx++) {
                if (
                    this.surfaceGround[r * MAP_COLS + cx] !== GROUND_TYPE.PAWEMENT ||
                    this.surfaceGround[(r + 1) * MAP_COLS + cx] !== GROUND_TYPE.ROAD ||
                    this.surfaceGround[(r + 2) * MAP_COLS + cx] !== GROUND_TYPE.ROAD ||
                    this.isStopLineBlock(cx, r + 1)
                ) {
                    vciaOk = false;
                    break;
                }
            }
            if (!vciaOk) continue;
            const navSample = this.getNavigationBlock(c0, r + 1, 2.0);
            const baseParkAng = (navSample && navSample.right) ? 0 : Math.PI;
            const stallLen = 82.0;
            const taperMargin = 13.0;
            const numStalls = 2;
            const totalBayLen = numStalls * stallLen + taperMargin * 2.0;
            const spanCenterX = ((c0 + c1 + 1) * 0.5) * TILE_SIZE;
            const xMin = spanCenterX - totalBayLen * 0.5;
            const xMax = spanCenterX + totalBayLen * 0.5;
            const roadEdgeY = (r + 1) * TILE_SIZE;
            const bayDepth = 40.0;
            const surfZ = this.surfaceLayer[r * MAP_COLS + c0] || 2.0;
            let spawnedVcia = 0;
            const pendingVcia = [];
            for (let k = 0; k < numStalls; k++) {
                const stallCenterX = (xMin + taperMargin) + (k + 0.5) * stallLen;
                const stallCenterY = roadEdgeY - 21.0;
                if (!isCleanCurbSpot(stallCenterX, stallCenterY, surfZ)) continue;
                const cx = Math.floor(stallCenterX / TILE_SIZE);
                const stallHash = (((cx * 73856093) ^ ((r + k * 11) * 19349663)) >>> 0);
                const pool = districtSpecs.VCIA_TERMINAL;
                const specKey = pool[(c0 + k * 3) % pool.length];
                spawnedVcia++;
                pendingVcia.push({
                    c: cx,
                    r,
                    dc: 0,
                    dr,
                    x: stallCenterX + ((((stallHash >>> 8) & 0xff) / 255.0) - 0.5) * 3.2,
                    y: stallCenterY + (((stallHash & 0xff) / 255.0) - 0.5) * 2.0,
                    stallCenterX,
                    stallCenterY,
                    stallLen: stallLen - 4.0,
                    z: surfZ,
                    angle: baseParkAng + ((((stallHash >>> 16) & 0xff) / 255.0) - 0.5) * 0.04,
                    baseParkAng,
                    roadEdgeY,
                    bayDepth,
                    isHorizontal: true,
                    emptyStall: false,
                    hasMeter: false,
                    stallSeed: stallHash,
                    districtKey: "VCIA_TERMINAL",
                    specKey
                });
            }
            if (spawnedVcia > 0) {
                for (let cx = c0; cx <= c1; cx++) {
                    this.voxelGrid[(2 * MAP_ROWS + r) * MAP_COLS + cx] = this.roadParkingNavIdx;
                }
                this.curbParkingStrips.push({
                    isHorizontal: true,
                    r,
                    dr,
                    c0,
                    c1,
                    roadEdgeY,
                    xMin,
                    xMax,
                    bayDepth,
                    z: surfZ,
                    darkAsphalt: false,
                    seed: c0 * 97
                });
                for (let k = 0; k < pendingVcia.length; k++) {
                    districtCounts.VCIA_TERMINAL++;
                    bays.push(pendingVcia[k]);
                }
            }
        }

        // =========================================================================
        // 2C) Real-Florida Unmetered Island Conch Town, Bayou Catfish Dock, Mud Park & Kalaga Pull-Offs
        //     (GROUND_TYPE.FIELD shoulders & resort/dockside gravel pads — ZERO meters, ZERO open-water bridge bays!)
        // =========================================================================
        const islandAndOutpostPulloffs = [
            // Key West ("The Rusty Anchor Waterfront Bar" side lot & Overseas Highway shoulder)
            { c: 209.5, r: 474.5, ang: 0,              dKey: "LEONIDA_KEYS",    specs: ["GATOR_4X4", "STINGER_CABRIO"] },
            { c: 220.5, r: 474.5, ang: Math.PI,        dKey: "LEONIDA_KEYS",    specs: ["TURISMO_CABRIO", "CAMPER_PICKUP"] },
            { c: 203.5, r: 440.5, ang: Math.PI * 0.5,  dKey: "LEONIDA_KEYS",    specs: ["PICKUP_TRUCK", "MINT_STALLION"] },
            // Islamorada Conch Resort, Marathon Key, Big Pine Key & Key Largo
            { c: 355.5, r: 451.0, ang: 0,              dKey: "LEONIDA_KEYS",    specs: ["STINGER_CABRIO", "GATOR_4X4"] },
            { c: 365.5, r: 448.0, ang: Math.PI,        dKey: "LEONIDA_KEYS",    specs: ["CAMPER_PICKUP", "HARLEY_BIKE"] },
            { c: 394.0, r: 423.0, ang: 0,              dKey: "LEONIDA_KEYS",    specs: ["TURISMO_CABRIO", "PICKUP_TRUCK"] },
            { c: 318.0, r: 473.0, ang: 0,              dKey: "LEONIDA_KEYS",    specs: ["CAMPER_PICKUP", "BEETLE_BUG"] },
            { c: 260.0, r: 473.0, ang: 0,              dKey: "LEONIDA_KEYS",    specs: ["PICKUP_TRUCK", "GATOR_4X4"] },
            { c: 426.0, r: 391.0, ang: 0,              dKey: "LEONIDA_KEYS",    specs: ["STINGER_CABRIO", "SILVER_ROADSTER"] },
            // Grassrivers Bayou Catfish Dock & Thrillbilly Mud Park Outposts (Tamiami Trail IRL)
            { c: 122.5, r: 398.5, ang: Math.PI * 0.5,  dKey: "GRASSRIVERS_MUD", specs: ["PICKUP_TRUCK", "GATOR_4X4"] },
            { c: 63.5,  r: 451.5, ang: Math.PI * 0.5,  dKey: "GRASSRIVERS_MUD", specs: ["GATOR_4X4", "CAMPER_PICKUP"] },
            { c: 94.5,  r: 450.5, ang: 0,              dKey: "GRASSRIVERS_MUD", specs: ["PICKUP_TRUCK", "CHALLENGER_RT"] },
            { c: 123.5, r: 450.5, ang: Math.PI,        dKey: "GRASSRIVERS_MUD", specs: ["CAMPER_PICKUP", "HARLEY_BIKE"] },
            { c: 162.0, r: 474.0, ang: 0,              dKey: "GRASSRIVERS_MUD", specs: ["GATOR_4X4", "PICKUP_TRUCK"] },
            // Mount Kalaga Fire Lookout Ranger Trailhead (Ocala National Forest IRL)
            { c: 138.5, r: 24.5,  ang: 0,              dKey: "GRASSRIVERS_MUD", specs: ["GATOR_4X4", "CAMPER_PICKUP"] }
        ];
        for (let pi = 0; pi < islandAndOutpostPulloffs.length; pi++) {
            const po = islandAndOutpostPulloffs[pi];
            const perpX = -Math.sin(po.ang);
            const perpY = Math.cos(po.ang);
            for (let si = 0; si < po.specs.length; si++) {
                const off = (si - 0.5) * 78.0;
                const px = po.c * TILE_SIZE + perpX * off;
                const py = po.r * TILE_SIZE + perpY * off;
                const tc = Math.floor(px / TILE_SIZE);
                const tr = Math.floor(py / TILE_SIZE);
                if (tc < 4 || tc >= MAP_COLS - 4 || tr < 4 || tr >= MAP_ROWS - 4) continue;
                const tIdx = tr * MAP_COLS + tc;
                if (this.surfaceGround[tIdx] !== GROUND_TYPE.FIELD) continue;
                if ((this.bridgeMask && this.bridgeMask[tIdx]) || (this.bridgeRampMask && this.bridgeRampMask[tIdx])) continue;
                // Ensure all 4 surrounding tiles are dry land (no water cliff or road edge overlap)
                let dryOk = true;
                for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
                    const ng = this.surfaceGround[(tr + dy) * MAP_COLS + (tc + dx)];
                    if (ng === GROUND_TYPE.WATER || ng === GROUND_TYPE.ROAD || ng === GROUND_TYPE.BUILDING) {
                        dryOk = false;
                        break;
                    }
                }
                if (!dryOk) continue;
                // Clear non-trunk soft shrubs/palms within 32px or skip if near solid obstacle/door/tikiBar
                if (Array.isArray(this.tikiBars) && this.tikiBars.some(tb => Math.hypot(tb.x - px, tb.y - py) < 58)) continue;
                const sz = this.surfaceLayer[tIdx] || 2.0;
                if (!isCleanCurbSpot(px, py, sz)) continue;
                if (bays.some(ob => Math.hypot(ob.x - px, ob.y - py) < 68)) continue;
                districtCounts[po.dKey] = (districtCounts[po.dKey] || 0) + 1;
                bays.push({
                    c: tc,
                    r: tr,
                    dc: 0,
                    dr: 0,
                    x: px,
                    y: py,
                    stallCenterX: px,
                    stallCenterY: py,
                    stallWidth: 74.0,
                    z: sz,
                    angle: po.ang + (si === 0 ? -0.04 : 0.05),
                    isLotParked: true,
                    isIslandFieldBay: true,
                    emptyStall: false,
                    hasMeter: false,
                    districtKey: po.dKey,
                    specKey: po.specs[si]
                });
            }
        }

        // Canonical GTA VI Key-Art Ocean Drive Curbside Hero Vehicles (parked in real c=444 recessed bays right by spawn!)
        let bestTulipBay = null, bestTulipDist = Infinity;
        for (let bi = 0; bi < bays.length; bi++) {
            const b = bays[bi];
            if (b.c !== 444) continue;
            const dy = Math.abs(b.y - 286.2 * TILE_SIZE);
            if (dy < bestTulipDist && dy < 9.5 * TILE_SIZE) {
                bestTulipDist = dy;
                bestTulipBay = b;
            }
        }
        if (bestTulipBay) {
            bestTulipBay.specKey = "TULIP_MUSCLE";
            bestTulipBay.remapIdx = 0; // Authentic Crimson-Cherry Muscle Paint
            bestTulipBay.emptyStall = false;
            bestTulipBay.heroVariant = "CRIMSON_DUFFEL";
            this.heroTulipSpot = { x: bestTulipBay.x, y: bestTulipBay.y, angle: bestTulipBay.angle };
        }
        let bestSuvBay = null, bestSuvDist = Infinity;
        for (let bi = 0; bi < bays.length; bi++) {
            const b = bays[bi];
            if (b.c !== 444 || b === bestTulipBay) continue;
            const dy = Math.abs(b.y - 290.8 * TILE_SIZE);
            if (dy < bestSuvDist && dy < 11.5 * TILE_SIZE) {
                bestSuvDist = dy;
                bestSuvBay = b;
            }
        }
        if (bestSuvBay) {
            bestSuvBay.specKey = "GATOR_4X4";
            bestSuvBay.remapIdx = 5; // Deep Obsidian Luxury 4x4 Paint
            bestSuvBay.emptyStall = false;
            bestSuvBay.heroVariant = "ONLYRAW_SUV";
            this.onlyRawSuvSpot = { x: bestSuvBay.x, y: bestSuvBay.y, angle: bestSuvBay.angle };
        }

        // Build O(1) spatial indices for recessed curb parking bays & strips (used by dynamic Vehicle AI & Pedestrian AI)
        this.curbParkingBayByRoadTile = new Map();
        this.curbParkingStripByCol = new Map();
        this.curbParkingStripByRow = new Map();
        if (Array.isArray(this.curbParkingStrips)) {
            for (let si = 0; si < this.curbParkingStrips.length; si++) {
                const st = this.curbParkingStrips[si];
                if (st.isHorizontal) {
                    let rList = this.curbParkingStripByRow.get(st.r);
                    if (!rList) {
                        rList = [];
                        this.curbParkingStripByRow.set(st.r, rList);
                    }
                    rList.push(st);
                } else {
                    let list = this.curbParkingStripByCol.get(st.c);
                    if (!list) {
                        list = [];
                        this.curbParkingStripByCol.set(st.c, list);
                    }
                    list.push(st);
                }
            }
        }
        for (let bi = 0; bi < bays.length; bi++) {
            const bay = bays[bi];
            if (!bay || bay.isLotParked || bay.isHorizontal || bay.isIslandFieldBay || !bay.emptyStall) continue;
            const roadC = bay.c + (bay.dc || 0);
            const roadR = bay.r;
            const rKey = (roadR << 16) | (roadC & 0xffff);
            let cell = this.curbParkingBayByRoadTile.get(rKey);
            if (!cell) {
                cell = [];
                this.curbParkingBayByRoadTile.set(rKey, cell);
            }
            cell.push(bay);
        }

        // Rebuild floraGrid in case any courtyard trees were removed inside surfaceParkingLots
        if (this.floraGrid instanceof Map && Array.isArray(this.vicePalms)) {
            this.floraGrid.clear();
            const pushSolidItem = (item) => {
                if (!item) return;
                const k = item.kind;
                if (this.isSolidTrunkFloraKind ? !this.isSolidTrunkFloraKind(k) : (k !== "palm_tree" && k !== "banyan_tree" && k !== "live_oak" && k !== "swamp_cypress" && k !== "slash_pine")) return;
                const fbx = Math.floor(item.x / TILE_SIZE);
                const fby = Math.floor(item.y / TILE_SIZE);
                const fkey = (fby << 16) | (fbx & 0xffff);
                let cell = this.floraGrid.get(fkey);
                if (!cell) {
                    cell = [];
                    this.floraGrid.set(fkey, cell);
                }
                cell.push(item);
            };
            for (let pi = 0; pi < this.vicePalms.length; pi++) {
                pushSolidItem(this.vicePalms[pi]);
            }
            if (Array.isArray(this.trees)) {
                for (let ti = 0; ti < this.trees.length; ti++) {
                    pushSolidItem(this.trees[ti]);
                }
            }
        }

        return bays;
    }

    getCurbParkingStripAt(px, py, margin = 4) {
        if (this.curbParkingStripByCol) {
            const c = Math.floor(px / TILE_SIZE);
            const list = this.curbParkingStripByCol.get(c);
            if (list) {
                for (let i = 0; i < list.length; i++) {
                    const st = list[i];
                    if (py >= st.yMin - margin && py <= st.yMax + margin) {
                        const minX = st.dc > 0 ? (st.roadEdgeX - st.bayDepth - margin) : (st.roadEdgeX - margin);
                        const maxX = st.dc > 0 ? (st.roadEdgeX + margin) : (st.roadEdgeX + st.bayDepth + margin);
                        if (px >= minX && px <= maxX) return st;
                    }
                }
            }
        }
        if (this.curbParkingStripByRow) {
            const r = Math.floor(py / TILE_SIZE);
            const rList = this.curbParkingStripByRow.get(r);
            if (rList) {
                for (let i = 0; i < rList.length; i++) {
                    const st = rList[i];
                    if (px >= st.xMin - margin && px <= st.xMax + margin) {
                        const minY = st.dr > 0 ? (st.roadEdgeY - st.bayDepth - margin) : (st.roadEdgeY - margin);
                        const maxY = st.dr > 0 ? (st.roadEdgeY + margin) : (st.roadEdgeY + st.bayDepth + margin);
                        if (py >= minY && py <= maxY) return st;
                    }
                }
            }
        }
        return null;
    }

    isInsideCurbParkingBay(px, py, margin = 2) {
        return Boolean(this.getCurbParkingStripAt(px, py, margin));
    }

    buildGta6Landmarks() {
        const landmarksList = [
            {
                id: "VICE_BEACH",
                short: "VICE BEACH",
                shortName: "VICE BEACH & PIER",
                name: "🏖️ VICE BEACH, LUMMUS PARK & OCEAN PIER",
                sub: "S-CURVING GOLDEN SAND BEACH, 8 LIFEGUARD TOWERS, LUMMUS PARK & WOODEN PIER — +50 ARMOR!",
                district: "VICE BEACH & SOUTH POINT PIER",
                bx: mx256(225.5),
                by: my256(154.0),
                x: mx256(225.5) * TILE_SIZE,
                y: my256(154.0) * TILE_SIZE,
                color: "#facc15",
                perk: "ARMOR",
                visited: false
            },
            {
                id: "STAR_ISLAND_HOMES",
                short: "STAR MANSIONS",
                shortName: "STAR ISLAND MANSIONS",
                name: "🏛️ STAR ISLAND WATERFRONT PALAZZO",
                sub: "VILLA DE LA ROSA: BILLIONAIRE WATERFRONT ESTATE, PRIVATE PIER, SPEEDBOAT & SUPERCARS!",
                district: "BISCAYNE BAY — STAR ISLAND",
                bx: 351.2,
                by: 169.8,
                x: 351.2 * TILE_SIZE,
                y: 169.8 * TILE_SIZE,
                color: "#e879f9",
                perk: "ESTATE",
                visited: false
            },
            {
                id: "SOBE_RESIDENTIAL",
                short: "SOBE VILLAS",
                shortName: "SOUTH BEACH VILLAS",
                name: "🌴 SOUTH BEACH OCEANFRONT LUXURY VILLA",
                sub: "CONTEMPORARY ULTRA-LUXURY MIAMI BEACH ESTATE MINUTES FROM OCEAN DRIVE — 100% HEALTH!",
                district: "SOUTH BEACH — RESIDENTIAL DISTRICT",
                bx: 441.0,
                by: 269.2,
                x: 441.0 * TILE_SIZE,
                y: 269.2 * TILE_SIZE,
                color: "#34d399",
                perk: "HEAL",
                visited: false
            },
            {
                id: "KEYS_STILT_LODGE",
                short: "KEYS STILT HOMES",
                shortName: "LEONIDA KEYS STILT HOMES",
                name: "🌊 LEONIDA KEYS WATERFRONT STILT LODGE",
                sub: "CARIBBEAN-STYLE STILT HOUSE ELEVATED OVER TURQUOISE WATER WITH MOORED JET SKI!",
                district: "LEONIDA KEYS",
                bx: 368.0,
                by: 456.0,
                x: 368.0 * TILE_SIZE,
                y: 456.0 * TILE_SIZE,
                color: "#38bdf8",
                perk: "ESTATE",
                visited: false
            },
            {
                id: "HOTEL_DIXON",
                short: "HOTEL DIXON",
                shortName: "HOTEL DIXON",
                name: "🏨 HOTEL DIXON & OCEAN DRIVE",
                sub: "ICONIC VICE CITY NEON ART DECO HOTEL FACING LUMMUS PARK — 100% HEALTH!",
                district: "SOUTH BEACH — OCEAN DRIVE",
                bx: mx256(213.5),
                by: my256(146.0),
                x: mx256(213.5) * TILE_SIZE,
                y: my256(146.0) * TILE_SIZE,
                color: "#f472b6",
                perk: "HEAL",
                visited: false
            },
            {
                id: "ESPANOLA_WAY",
                short: "ESPANOLA WAY",
                shortName: "ESPANOLA & FLAMINGO",
                name: "🦩 ESPAÑOLA WAY PLAZA & FLAMINGO PARK",
                sub: "PEDESTRIAN CORAL PROMENADE, MALIBU CLUB & FLAMINGO SPORTS FIELD — +1 MULTIPLIER!",
                district: "MID-BEACH — ESPAÑOLA WAY & FLAMINGO PARK",
                bx: mx256(208.5),
                by: my256(106.5),
                x: mx256(208.5) * TILE_SIZE,
                y: my256(106.5) * TILE_SIZE,
                color: "#fb7185",
                perk: "MULTIPLIER",
                visited: false
            },
            {
                id: "CLUB_NINE1NINE",
                short: "NINE1NINE",
                shortName: "CLUB NINE1NINE",
                name: "💃 CLUB NINE1NINE & NORTH BEACH MALL",
                sub: "VICE CITY FLAGSHIP VIP NIGHTCLUB & OPEN-AIR SHOPPING PROMENADE — +1 MULTIPLIER!",
                district: "NORTH BEACH — CLUB NINE1NINE",
                bx: mx256(213.5),
                by: my256(48.0),
                x: mx256(213.5) * TILE_SIZE,
                y: my256(48.0) * TILE_SIZE,
                color: "#22d3ee",
                perk: "MULTIPLIER",
                visited: false
            },
            {
                id: "SERA_SPACE",
                short: "SERA SPACE",
                shortName: "SERA SPACE CENTER",
                name: "🚀 SERA SPACE CENTER & LAUNCH COMPLEX 39A",
                sub: "FENCED FEDERAL SPACEPORT, 3D VAB HANGAR, PAYLOAD BAY & ARTEMIS ROCKET — 3★ RESTRICTED ZONE!",
                district: "CAPE LEONIDA — SERA SPACEPORT",
                bx: 456.5,
                by: 35.0,
                x: 456.5 * TILE_SIZE,
                y: 35.0 * TILE_SIZE,
                color: "#38bdf8",
                perk: "ESTATE",
                visited: false
            },
            {
                id: "STAR_ISLAND",
                short: "STAR ISLAND",
                shortName: "STAR & VENETIAN ISLES",
                name: "🏛️ STAR ISLAND & VENETIAN ARCHIPELAGO",
                sub: "4 BISCAYNE BAY ISLANDS (HIBISCUS, SAN MARCO, BELLE ISLE & STAR MANSIONS) — FULL HP/ARMOR!",
                district: "BISCAYNE BAY — STAR ISLAND",
                bx: mx256(173.0),
                by: my256(106.5),
                x: mx256(173.0) * TILE_SIZE,
                y: my256(106.5) * TILE_SIZE,
                color: "#c084fc",
                perk: "ESTATE",
                visited: false
            },
            {
                id: "VICE_PORT",
                short: "VICE PORT",
                shortName: "VICE PORT & CRUISES",
                name: "🚢 PORT OF VICE CITY & 3D MEGA CRUISE SHIPS",
                sub: "2 GIANT DOCKED CRUISE LINERS, CONTAINER CRANES & DEEPWATER TERMINAL — +$3,000 BONUS!",
                district: "PORT OF VICE CITY & CRUISE TERMINAL",
                bx: mx256(171.5),
                by: my256(164.5),
                x: mx256(171.5) * TILE_SIZE,
                y: my256(164.5) * TILE_SIZE,
                color: "#60a5fa",
                perk: "TAXI_BONUS",
                visited: false
            },
            {
                id: "MAMBAS_STADIUM",
                short: "STADIUM",
                shortName: "MAMBAS STADIUM",
                name: "🏟️ VICE CITY MAMBAS OPEN-AIR STADIUM",
                sub: "DRIVE RIGHT INSIDE THE 3D STADIUM BOWL ONTO THE EMERALD FOOTBALL PITCH — +1 MULTIPLIER!",
                district: "VICE CITY MAMBAS STADIUM",
                bx: mx256(116.0),
                by: my256(105.0),
                x: mx256(116.0) * TILE_SIZE,
                y: my256(105.0) * TILE_SIZE,
                color: "#34d399",
                perk: "MULTIPLIER",
                visited: false
            },
            {
                id: "DOWNTOWN_VC",
                short: "DOWNTOWN VC",
                shortName: "DOWNTOWN & GOLF CLUB",
                name: "🏙️ DOWNTOWN SKYLINE, BAYFRONT & GOLF CLUB",
                sub: "CRUCIFORM SKYSCRAPERS, BAYFRONT MARINA, VICE RIVER & 9-HOLE GOLF COURSE — 100% HEALTH!",
                district: "DOWNTOWN VICE CITY & BAYFRONT PARK",
                bx: mx256(141.5),
                by: my256(116.5),
                x: mx256(141.5) * TILE_SIZE,
                y: my256(116.5) * TILE_SIZE,
                color: "#818cf8",
                perk: "HEAL",
                visited: false
            },
            {
                id: "JACK_OF_HEARTS",
                short: "WYNWOOD/JACK",
                shortName: "WYNWOOD & JACK'S",
                name: "🎨 WYNWOOD WALLS, LITTLE HAITI & JACK OF HEARTS",
                sub: "STREET ART COURTYARDS, TOUSSAINT MARKET & BOOBIE IKE'S STRIP CLUB — +$3,000 VIP BONUS!",
                district: "WYNWOOD WALLS & CLUB JACK OF HEARTS",
                bx: mx256(115.5),
                by: my256(82.5),
                x: mx256(115.5) * TILE_SIZE,
                y: my256(82.5) * TILE_SIZE,
                color: "#e879f9",
                perk: "TAXI_BONUS",
                visited: false
            },
            {
                id: "LAKE_LEONIDA",
                short: "LAKE LEONIDA",
                shortName: "LAKE LEONIDA & AMBROSIA",
                name: "🌊 LAKE LEONIDA GATOR ISLAND & AMBROSIA",
                sub: "MULTI-LOBED CENTRAL LAKE, I-95 CAUSEWAY BRIDGE & SUGAR REFINERY — +50 ARMOR & AIRBOAT!",
                district: "LAKE LEONIDA & GATOR ISLAND",
                bx: mx256(77.5),
                by: my256(75.0),
                x: mx256(77.5) * TILE_SIZE,
                y: my256(75.0) * TILE_SIZE,
                color: "#2dd4bf",
                perk: "ARMOR",
                visited: false
            },
            {
                id: "MOUNT_KALAGA",
                short: "VICE SHORES",
                shortName: "NORTH VICE SHORES",
                name: "🌴 NORTH VICE SHORES & GOLDEN GLADES LAGOONS",
                sub: "3 CRYSTAL TURQUOISE RESORT LAGOONS, FLAMINGO COVES & SCENIC NORTH BOULEVARD — 100% HP!",
                district: "NORTH VICE SHORES & GOLDEN GLADES",
                bx: mx256(84.5),
                by: my256(25.5),
                x: mx256(84.5) * TILE_SIZE,
                y: my256(25.5) * TILE_SIZE,
                color: "#a3e635",
                perk: "HEAL",
                visited: false
            },
            {
                id: "PENITENTIARY",
                short: "PRISON",
                shortName: "LEONIDA PENITENTIARY",
                name: "🚨 LEONIDA STATE PENITENTIARY (KELLY COUNTY)",
                sub: "MAXIMUM-SECURITY PRISON FORTRESS, 8 GUARD WATCHTOWERS, ORANGE-JUMPSUIT INMATES & EXERCISE YARD!",
                district: "LEONIDA STATE PENITENTIARY",
                bx: 62.0,
                by: 75.2,
                x: 62.0 * TILE_SIZE,
                y: 75.2 * TILE_SIZE,
                color: "#f87171",
                perk: "ESTATE",
                visited: false
            },
            {
                id: "PORT_GELLHORN",
                short: "PT GELLHORN",
                shortName: "GELLHORN & SPEEDWAY",
                name: "🏁 PORT GELLHORN SUPER-SPEEDWAY & HANK'S",
                sub: "COLOSSAL 3D BANKED ASPHALT SUPER-OVAL, MEGA-GRANDSTANDS, 6-BAY PIT GARAGE & HANK'S — REPAIR & 0 WANTED!",
                district: "PORT GELLHORN SUPER-SPEEDWAY",
                bx: 84.5,
                by: 174.5,
                x: 84.5 * TILE_SIZE,
                y: 174.5 * TILE_SIZE,
                color: "#fb923c",
                perk: "REPAIR_CLEAR",
                visited: false
            },
            {
                id: "VCIA_AIRPORT",
                short: "VCIA AIRPORT",
                shortName: "VCIA INT'L AIRPORT",
                name: "✈️ VCIA INT'L AIRPORT (DUAL RUNWAYS & JET)",
                sub: "FENCED RESTRICTED TARMAC, SECURITY CHECKPOINTS, CROSSING RUNWAYS 18L/09 & 3D AIRLINERS!",
                district: "VCIA INTERNATIONAL AIRPORT",
                bx: 128.0,
                by: 297.5,
                x: 128.0 * TILE_SIZE,
                y: 297.5 * TILE_SIZE,
                color: "#38bdf8",
                perk: "HEAL",
                visited: false
            },
            {
                id: "GRASSRIVERS",
                short: "MUD PARK/KEYS",
                shortName: "MUD PARK & KEYS",
                name: "🐊 THRILLBILLY MUD PARK, EVERGLADES & KEYS",
                sub: "FIGURE-8 MUD TRACK, GATOR SWAMP & 6 LEONIDA KEYS WITH BROKEN BRIDGE JUMP — +50 ARMOR!",
                district: "GRASSRIVERS & THRILLBILLY MUD PARK",
                bx: mx256(58.0),
                by: my256(214.5),
                x: mx256(58.0) * TILE_SIZE,
                y: my256(214.5) * TILE_SIZE,
                color: "#4ade80",
                perk: "ARMOR",
                visited: false
            }
        ];

        // 8 Enterable Iconic GTA 6 Landmark Interiors (Press [E] at the door or click [🚪 Enter Interior]!)
        this.interiors = [
            {
                id: "HOTEL_DIXON",
                name: "🏨 HOTEL DIXON LOBBY & SAFEHOUSE SUITE",
                subtitle: "ART DECO TERRAZZO LOBBY, COCKTAIL BAR, LUCIA & JASON'S SUITE STASH & WARDROBE",
                theme: "ART_DECO_HOTEL",
                accent: "#f472b6",
                facing: "S",
                doorX: mx256(211.5) * TILE_SIZE,
                doorY: my256(147.5) * TILE_SIZE,
                w: 820,
                h: 560,
                npcs: [
                    { x: 410, y: 142, angle: Math.PI * 0.5, type: "civ2", label: "CONCIERGE", roleBehavior: "CLERK", dialog: "WELCOME BACK TO HOTEL DIXON! LUCIA & JASON'S SUITE IS UPSTAIRS." },
                    { x: 165, y: 245, angle: 0, type: "civ1", label: "GUEST", roleBehavior: "SHOPPER", patrolRadius: 34, dialog: "OCEAN DRIVE NEONS SHINE RIGHT THROUGH THE LOBBY GLASS!" },
                    { x: 665, y: 84, angle: Math.PI * 0.5, type: "civ3", label: "BARTENDER", roleBehavior: "BARTENDER", patrolSpan: 44, dialog: "COLDEST YERBA BUENA MOJITOS ON VICE BEACH!" },
                    { x: 675, y: 420, angle: -Math.PI * 0.5, type: "bikini_cyan", label: "SPA GUEST", roleBehavior: "DANCER", dancing: true, dialog: "NOTHING BEATS THE HOTEL DIXON JACUZZI AFTER MIDNIGHT." }
                ],
                stations: [
                    {
                        id: "DIXON_STASH",
                        x: 155,
                        y: 168,
                        color: "#39ff14",
                        label: "🔫 SUITE WEAPON STASH",
                        sub: "+100% HP, +100 ARMOR, UZI & SHOTGUN!",
                        rewardType: "ARSENAL"
                    },
                    {
                        id: "DIXON_WARDROBE",
                        x: 155,
                        y: 385,
                        color: "#38bdf8",
                        label: "👗 SAFEHOUSE WARDROBE",
                        sub: "CLEAR WANTED LEVEL + TOGGLE BANDANA + 100 ARMOR!",
                        rewardType: "WARDROBE"
                    },
                    {
                        id: "DIXON_BAR",
                        x: 665,
                        y: 182,
                        color: "#f472b6",
                        label: "🍹 NEON MOJITO LOUNGE",
                        sub: "FULL HEALTH + 18S ADRENALINE SPEED BOOST!",
                        rewardType: "LOUNGE"
                    }
                ]
            },
            {
                id: "CLUB_NINE1NINE",
                name: "💃 CLUB NINE1NINE VIP NIGHTCLUB",
                subtitle: "BOUNCER FOYER, PULSING LED DANCEFLOOR, DJ BOOTH, VIP BOTTLE WING & MANAGER VAULT",
                theme: "NEON_CLUB",
                accent: "#fb923c",
                facing: "S",
                doorX: mx256(211.5) * TILE_SIZE,
                doorY: my256(51.5) * TILE_SIZE,
                w: 820,
                h: 560,
                npcs: [
                    { x: 410, y: 94, z: 2.34, angle: Math.PI * 0.5, type: "gang", label: "RESIDENT DJ", roleBehavior: "BARTENDER", patrolSpan: 24, dialog: "CLUB NINE1NINE LIVE! ONLYRAW ANTHEMS ALL NIGHT!" },
                    { x: 355, y: 275, angle: 0.8, type: "bikini_pink", label: "DANCER", roleBehavior: "DANCER", dancing: true, dialog: "THIS BASSLINE IS SHAKING ALL OF CROSSTOWN!" },
                    { x: 465, y: 275, angle: -0.8, type: "bikini_cyan", label: "DANCER", roleBehavior: "DANCER", dancing: true },
                    { x: 410, y: 335, angle: -1.5, type: "civ3", label: "CLUBBER", roleBehavior: "DANCER", dancing: true },
                    { x: 645, y: 345, angle: Math.PI, type: "gang", label: "VIP BOUNCER", roleBehavior: "BOUNCER", armed: true, weapon: "UZI", dialog: "PRIVATE BOTTLE SERVICE WEST, MANAGER'S VAULT STRICTLY LOCKED." }
                ],
                stations: [
                    {
                        id: "NINE_DJ",
                        x: 410,
                        y: 185,
                        color: "#00f0ff",
                        label: "🎧 DJ TURNTABLE BOOTH",
                        sub: "DROP THE BASS! +1 MULTIPLIER (MAX x5) & 100% HP!",
                        rewardType: "MULTIPLIER_CASH"
                    },
                    {
                        id: "NINE_VIP",
                        x: 145,
                        y: 178,
                        color: "#f472b6",
                        label: "🍾 VIP BOTTLE SERVICE",
                        sub: "+100% HP, +100 ARMOR & UZI AMMO!",
                        rewardType: "ARSENAL"
                    },
                    {
                        id: "NINE_SAFE",
                        x: 655,
                        y: 178,
                        color: "#fde047",
                        label: "💰 NIGHTCLUB OFFICE VAULT",
                        sub: "CRACK THE SAFE FOR +$600 CASH (+3★ WANTED)!",
                        rewardType: "HEIST_SAFE"
                    }
                ]
            },
            {
                id: "JACK_OF_HEARTS",
                name: "💎 CLUB JACK OF HEARTS (BOOBIE IKE'S LOUNGE)",
                subtitle: "NEON STAGE RUNWAY, VELVET VIP BOOTHS & BOOBIE IKE'S BACKROOM COUNTING VAULT",
                theme: "STRIP_CLUB",
                accent: "#e879f9",
                facing: "S",
                doorX: mx256(111.5) * TILE_SIZE,
                doorY: my256(81.5) * TILE_SIZE,
                w: 820,
                h: 560,
                npcs: [
                    { x: 410, y: 262, z: 2.22, angle: Math.PI * 0.5, type: "bikini_pink", label: "STAGE PERFORMER", roleBehavior: "DANCER", dancing: true, dialog: "MAKE IT RAIN AT THE JACK OF HEARTS, BABY!" },
                    { x: 300, y: 295, angle: 0, type: "gang", label: "BOOBIE IKE", roleBehavior: "CLERK", armed: true, weapon: "UZI", dialog: "REAL ESTATE, STRIP CLUBS, ONLYRAW RECORDS — THIS EMPIRE IS MINE." },
                    { x: 520, y: 295, angle: Math.PI, type: "civ1", label: "HIGH ROLLER", roleBehavior: "SHOPPER", patrolRadius: 30, dialog: "COLLECTED 12 JACK OF HEARTS CARDS ALREADY!" },
                    { x: 645, y: 345, angle: Math.PI, type: "gang", label: "VAULT ENFORCER", roleBehavior: "GUARD", armed: true, weapon: "SHOTGUN", dialog: "STEP NEAR BOOBIE'S COUNTING ROOM AND YOU CATCH LEAD!" }
                ],
                stations: [
                    {
                        id: "JACK_STAGE",
                        x: 410,
                        y: 385,
                        color: "#e879f9",
                        label: "💃 MAIN NEON STAGE",
                        sub: "MAKE IT RAIN! +1 MULTIPLIER & 100% HP!",
                        rewardType: "MULTIPLIER_CASH"
                    },
                    {
                        id: "JACK_VAULT",
                        x: 655,
                        y: 178,
                        color: "#fde047",
                        label: "💼 BOOBIE IKE'S CASH VAULT",
                        sub: "+$600 CASH HEIST + SHOTGUN & UZI (+3★ WANTED)!",
                        rewardType: "HEIST_SAFE"
                    },
                    {
                        id: "JACK_BAR",
                        x: 155,
                        y: 178,
                        color: "#38bdf8",
                        label: "🥃 VELVET VIP BAR",
                        sub: "+100 ARMOR & CLEAR WANTED LEVEL!",
                        rewardType: "WARDROBE"
                    }
                ]
            },
            {
                id: "ESPANOLA_WAY",
                name: "🦩 THE MALIBU & ESPAÑOLA WAY ARCADE LOUNGE",
                subtitle: "CORAL HAVANA DANCE HALL, RETRO 1997 ARCADE CABINETS & SMUGGLER BACKROOM",
                theme: "MALIBU_CLUB",
                accent: "#fb7185",
                facing: "S",
                doorX: mx256(210.5) * TILE_SIZE,
                doorY: my256(105.5) * TILE_SIZE,
                w: 820,
                h: 560,
                npcs: [
                    { x: 375, y: 275, angle: 0.5, type: "civ1", label: "SALSA DANCER", dancing: true, dialog: "ESPAÑOLA WAY FEELS JUST LIKE HAVANA TONIGHT!" },
                    { x: 445, y: 275, angle: -2.5, type: "civ2", label: "SALSA DANCER", dancing: true },
                    { x: 125, y: 105, angle: Math.PI * 0.5, type: "gang", label: "SMUGGLER", dialog: "FRESH CRATE JUST CAME IN OFF A FAST BOAT FROM THE KEYS." }
                ],
                stations: [
                    {
                        id: "MALIBU_CRATE",
                        x: 155,
                        y: 178,
                        color: "#f97316",
                        label: "📦 SMUGGLER'S HEAVY CRATE",
                        sub: "FLAMETHROWER + ROCKET LAUNCHER + 100 ARMOR!",
                        rewardType: "HEAVY_WEAPONS"
                    },
                    {
                        id: "MALIBU_ARCADE",
                        x: 655,
                        y: 178,
                        color: "#39ff14",
                        label: "🕹️ 1997 GTA ARCADE CABINET",
                        sub: "+1 EXTRA LIFE (MAX 9) & 100% HP!",
                        rewardType: "EXTRA_LIFE"
                    },
                    {
                        id: "MALIBU_BAR",
                        x: 655,
                        y: 365,
                        color: "#fb7185",
                        label: "🍸 HAVANA MOJITO COUNTER",
                        sub: "100% HEALTH + 18S ADRENALINE SPEED BOOST!",
                        rewardType: "LOUNGE"
                    }
                ]
            },
            {
                id: "STAR_ISLAND",
                name: "🏛️ STAR ISLAND MANSION ('THE WORLD IS YOURS' PALAZZO)",
                subtitle: "GRAND CARRARA MARBLE FOYER, SCARFACE SECURITY OFFICE, INDOOR JACUZZI & GOLDEN VAULT",
                theme: "MANSION",
                accent: "#c084fc",
                facing: "S",
                doorX: mx256(176.5) * TILE_SIZE,
                doorY: my256(104.5) * TILE_SIZE,
                w: 820,
                h: 560,
                npcs: [
                    { x: 410, y: 84, angle: Math.PI * 0.5, type: "gang", label: "CARTEL BOSS", roleBehavior: "CLERK", armed: true, weapon: "UZI", dialog: "THE WORLD IS YOURS... IF YOU CAN HOLD ON TO IT." },
                    { x: 315, y: 268, angle: 0, type: "gang", label: "SICARIO GUARD", roleBehavior: "GUARD", armed: true, weapon: "SHOTGUN", patrolRadius: 36, dialog: "EYES OFF THE DESK, PAL. BOSS IS COUNTING." },
                    { x: 505, y: 268, angle: Math.PI, type: "bikini_pink", label: "VIP GUEST", roleBehavior: "SHOPPER", patrolRadius: 32, dialog: "HAVE YOU SEEN THAT GOLDEN GLOBE FOUNTAIN?!" }
                ],
                stations: [
                    {
                        id: "MANSION_DESK",
                        x: 410,
                        y: 175,
                        color: "#fde047",
                        label: "🖥️ SCARFACE OFFICE & SAFE",
                        sub: "+$600 CARTEL PAYROLL + UZI & SHOTGUN (+3★ WANTED)!",
                        rewardType: "HEIST_SAFE"
                    },
                    {
                        id: "MANSION_ARMORY",
                        x: 155,
                        y: 185,
                        color: "#f97316",
                        label: "🚀 GOLDEN HEAVY ARMORY",
                        sub: "ROCKET + FLAMETHROWER + UZI + SHOTGUN + 100 ARMOR!",
                        rewardType: "HEAVY_WEAPONS"
                    },
                    {
                        id: "MANSION_POOL",
                        x: 665,
                        y: 282,
                        color: "#22d3ee",
                        label: "🌊 INDOOR MARBLE JACUZZI",
                        sub: "100% HEALTH + +1 SCORE MULTIPLIER!",
                        rewardType: "MULTIPLIER_CASH"
                    }
                ]
            },
            {
                id: "SERA_SPACE",
                name: "🚀 SERA SPACE CENTER MISSION CONTROL BUNKER",
                subtitle: "ORBITAL TELEMETRY SCREENS, APOLLO LAUNCH DIRECTOR CONSOLE & PROTOTYPE LAB",
                theme: "SPACE_BUNKER",
                accent: "#38bdf8",
                facing: "S",
                doorX: 463.5 * TILE_SIZE,
                doorY: 28.55 * TILE_SIZE,
                w: 820,
                h: 560,
                npcs: [
                    { x: 410, y: 92, angle: Math.PI * 0.5, type: "civ1", label: "FLIGHT DIRECTOR", dialog: "PAD 39A TELEMETRY IS GREEN! READY FOR ORBITAL IGNITION." },
                    { x: 315, y: 335, angle: 0, type: "civ0", label: "ENGINEER", dialog: "BOOSTER FUEL PRESSURE STABLE AT 104 PERCENT." },
                    { x: 505, y: 335, angle: Math.PI, type: "civ3", label: "ASTRONAUT", dialog: "NEXT STOP: LOW LEONIDA ORBIT!" }
                ],
                stations: [
                    {
                        id: "SERA_LAUNCH",
                        x: 410,
                        y: 192,
                        color: "#ef4444",
                        label: "🔴 [LAUNCH CAPE LEONIDA ROCKET!]",
                        sub: "IGNITE PAD 39A! +$1,000, +1 MULTIPLIER & +4★ ALERT!",
                        rewardType: "ROCKET_LAUNCH"
                    },
                    {
                        id: "SERA_ORDNANCE",
                        x: 165,
                        y: 265,
                        color: "#38bdf8",
                        label: "⚡ ORBITAL ORDNANCE LOCKER",
                        sub: "ROCKET LAUNCHER + FLAMETHROWER + 100 ARMOR!",
                        rewardType: "HEAVY_WEAPONS"
                    },
                    {
                        id: "SERA_MEDPOD",
                        x: 655,
                        y: 255,
                        color: "#39ff14",
                        label: "🧬 ZERO-G BIO-MEDPOD",
                        sub: "+1 EXTRA LIFE & 100% HEALTH!",
                        rewardType: "EXTRA_LIFE"
                    }
                ]
            },
            {
                id: "PENITENTIARY",
                name: "🚨 LEONIDA STATE PENITENTIARY CELLBLOCK B & ARMORY",
                subtitle: "LUCIA'S OLD CELL #06, RIOT SWAT WEAPON LOCKER & WARDEN'S PAROLE SAFE",
                theme: "PRISON_BLOCK",
                accent: "#f87171",
                facing: "S",
                doorX: 62.5 * TILE_SIZE,
                doorY: 93.5 * TILE_SIZE,
                w: 820,
                h: 560,
                npcs: [
                    { x: 400, y: 78, angle: Math.PI * 0.5, type: "police", label: "WARDEN", roleBehavior: "GUARD", armed: true, weapon: "PISTOL", dialog: "BAD LUCK, I GUESS? STAY CLEAN ON PAROLE, CAMINOS!" },
                    { x: 165, y: 112, angle: Math.PI * 0.5, type: "monk", label: "INMATE #09", roleBehavior: "SHOPPER", patrolRadius: 24, dialog: "LUCIA LEFT HER OLD CONTRABAND UNDER BUNK #06..." },
                    { x: 505, y: 275, angle: Math.PI, type: "police", label: "DOC OFFICER", roleBehavior: "GUARD", armed: true, weapon: "SHOTGUN", patrolRadius: 46, dialog: "CELLBLOCK B LOCKDOWN IN TEN MINUTES! KEEP MOVING!" }
                ],
                stations: [
                    {
                        id: "PRISON_PAROLE",
                        x: 400,
                        y: 168,
                        color: "#fde047",
                        label: "🗝️ WARDEN'S PAROLE SAFE",
                        sub: "+1 GET OUT OF JAIL FREE CARD & 0 WANTED!",
                        rewardType: "JAIL_CARDS"
                    },
                    {
                        id: "PRISON_ARMORY",
                        x: 635,
                        y: 168,
                        color: "#38bdf8",
                        label: "🛡️ SWAT RIOT ARMORY",
                        sub: "SHOTGUN + UZI + ROCKET + 100 SWAT ARMOR!",
                        rewardType: "HEAVY_WEAPONS"
                    },
                    {
                        id: "PRISON_CELL06",
                        x: 180,
                        y: 168,
                        color: "#f87171",
                        label: "🛏️ LUCIA'S CELL #06 STASH",
                        sub: "+$600 CONTRABAND STASH & 100% HP (+3★ WANTED)!",
                        rewardType: "HEIST_SAFE"
                    }
                ]
            },
            {
                id: "PORT_GELLHORN",
                name: "🍔 HANK'S WAFFLES & UNCLE JACK'S PAWN / LIQUOR",
                subtitle: "VICE CITY DINER HOLDUP REGISTER, WAFFLE COUNTER & BACKROOM GUN RACK",
                theme: "DINER_PAWN",
                accent: "#fb923c",
                facing: "S",
                doorX: 70.5 * TILE_SIZE,
                doorY: 211.5 * TILE_SIZE,
                w: 820,
                h: 560,
                npcs: [
                    { x: 345, y: 98, angle: Math.PI * 0.5, type: "civ0", label: "HANK'S CASHIER", roleBehavior: "CLERK", dialog: "WELCOME TO HANK'S WAFFLES! PLEASE DON'T POINT THAT AT ME!" },
                    { x: 220, y: 275, angle: Math.PI, type: "civ3", label: "CAL HAMPTON", roleBehavior: "SHOPPER", patrolRadius: 28, dialog: "COAST GUARD SCANNER IS GOING CRAZY TODAY, JASON!" },
                    { x: 635, y: 92, angle: Math.PI * 0.5, type: "gang", label: "PAWN BROKER", roleBehavior: "CLERK", armed: true, weapon: "SHOTGUN", dialog: "PAWN & GUN: SMASH MY GLASS CASES AND YOU MEET THIS 12-GAUGE!" }
                ],
                stations: [
                    {
                        id: "DINER_REGISTER",
                        x: 345,
                        y: 192,
                        color: "#fde047",
                        label: "💵 ROB DINER REGISTER (TRAILER 1!)",
                        sub: "STICK UP THE REGISTER FOR +$600 CASH (+3★ WANTED)!",
                        rewardType: "HEIST_SAFE"
                    },
                    {
                        id: "PAWN_GUNS",
                        x: 625,
                        y: 185,
                        color: "#f97316",
                        label: "🔫 UNCLE JACK'S GUN WALL",
                        sub: "SHOTGUN + UZI + FLAMETHROWER + 100 ARMOR!",
                        rewardType: "HEAVY_WEAPONS"
                    },
                    {
                        id: "HANK_WAFFLES",
                        x: 225,
                        y: 355,
                        color: "#39ff14",
                        label: "🧇 HANK'S WAFFLE BOOTH",
                        sub: "100% HEALTH + +1 MULTIPLIER!",
                        rewardType: "MULTIPLIER_CASH"
                    }
                ]
            }
        ];

        // Template-based shop interiors (restaurants, hotels, gun shops, bars, stores...) on real storefronts
        try {
            if (window.ShopInteriors) {
                window.ShopInteriors.snapLandmarkDoors(this);
                const shops = window.ShopInteriors.generate(this);
                for (const s of shops) this.interiors.push(s);
            }
        } catch (e) {
            console.warn("Shop interior generation failed:", e);
        }

        // 5 Iconic, Strategically Positioned Unique Stunt Jump Ramps across Vice City & Leonida!
        this.stuntRamps = [
            { id: "RAMP_PIER", name: "VICE PIER OCEAN LAUNCH", x: 475.6 * TILE_SIZE, y: 196.15 * TILE_SIZE, angle: 0 },
            { id: "RAMP_STADIUM", name: "MAMBAS FIELD-GOAL SUPERJUMP", x: 188.5 * TILE_SIZE, y: 169.4 * TILE_SIZE, angle: -Math.PI * 0.5 },
            { id: "RAMP_AIRPORT", name: "VCIA RUNWAY JET OVERPASS JUMP", x: 110.5 * TILE_SIZE, y: 302.5 * TILE_SIZE, angle: -Math.PI * 0.5 },
            { id: "RAMP_KEYS", name: "SEVEN MILE BROKEN BRIDGE JUMP", x: 201.2 * TILE_SIZE, y: 478.6 * TILE_SIZE, angle: 0 },
            { id: "RAMP_SPEEDWAY", name: "GELLHORN SPEEDWAY INFIELD LAUNCH", x: 57.0 * TILE_SIZE, y: 162.5 * TILE_SIZE, angle: 0 }
        ];
        return landmarksList;
    }

    getBlockIndex(coordx, coordy, layer) {
        if (!this.cmpLoaded) return 0;
        const l = Math.max(0, Math.min(MAP_LAYERS - 1, layer | 0));
        const cx = Math.max(0, Math.min(MAP_COLS - 1, coordx | 0));
        const cy = Math.max(0, Math.min(MAP_ROWS - 1, coordy | 0));
        return this.voxelGrid[(l * MAP_ROWS + cy) * MAP_COLS + cx];
    }

    getBlockInfo(coordxOrIdx, coordy, layer) {
        if (!this.cmpLoaded) return EMPTY_BLOCK;
        if (coordy === undefined) {
            return this.blocksData[coordxOrIdx] || EMPTY_BLOCK;
        }
        const l = Math.max(0, Math.min(MAP_LAYERS - 1, layer | 0));
        const cx = Math.max(0, Math.min(MAP_COLS - 1, coordxOrIdx | 0));
        const cy = Math.max(0, Math.min(MAP_ROWS - 1, coordy | 0));
        const idx = this.voxelGrid[(l * MAP_ROWS + cy) * MAP_COLS + cx];
        return this.blocksData[idx] || EMPTY_BLOCK;
    }

    // Raw surface eGroundType (GROUND_TYPE.*) at a world pixel position
    getGroundTypeAt(px, py) {
        const cx = Math.max(0, Math.min(MAP_COLS - 1, Math.floor(px / TILE_SIZE)));
        const cy = Math.max(0, Math.min(MAP_ROWS - 1, Math.floor(py / TILE_SIZE)));
        return this.surfaceGround[cy * MAP_COLS + cx];
    }

    getGroundTypeAtBlock(bx, by, bz = 0) {
        const cx = Math.max(0, Math.min(MAP_COLS - 1, bx | 0));
        const cy = Math.max(0, Math.min(MAP_ROWS - 1, by | 0));
        const gt = this.surfaceGround[cy * MAP_COLS + cx];
        if (gt === GROUND_TYPE.ROAD) return 1;
        if (gt === GROUND_TYPE.PAWEMENT) return 2;
        if (gt === GROUND_TYPE.FIELD) return 3;
        return 0;
    }

    /* ========================================================================
       AUTHENTIC NYC.CMP ROAD ARROW & LANE NAVIGATION GRAPH (1997 GTA 1)
       Uses BlockStyle directional bitmask (up/down/left/right) & trafficHint
       ======================================================================== */
    isRestrictedNoTrafficZone(bx, by) {
        // VCIA International Airport Fenced Tarmac & Runways (c = 64..165, r = 299..368)
        if (bx >= 64 && bx <= 165 && by >= 299 && by <= 368) return true;
        // Leonida State Penitentiary Fenced Compound (c = 56..68, r = 76..146)
        if (bx >= 56 && bx <= 68 && by >= 76 && by <= 146) return true;
        // SERA Space Center Fenced Federal Launch Complex (c = 458..481, r = 21..45)
        if (bx >= 458 && bx <= 481 && by >= 21 && by <= 45) return true;
        // Port Gellhorn International Super-Speedway Complex (c = 26..87, r = 149..200)
        if (bx >= 26 && bx <= 87 && by >= 149 && by <= 200) return true;
        if (bx >= 74 && bx <= 86 && by >= 452 && by <= 468) return true;
        return false;
    }

    getNavigationBlock(bx, by, zBlocks = 2.0) {
        const cx = Math.max(0, Math.min(MAP_COLS - 1, bx | 0));
        const cy = Math.max(0, Math.min(MAP_ROWS - 1, by | 0));
        if (!this.cmpLoaded) {
            return {
                up: false,
                down: false,
                left: false,
                right: false,
                groundType: GROUND_TYPE.ROAD,
                trafficHint: 0,
                slopeType: 0
            };
        }

        const targetZ = Math.max(0, Math.min(MAP_LAYERS - 1, Math.round(zBlocks)));
        const blkAtZ = this.getBlockInfo(cx, cy, targetZ);
        if (blkAtZ && blkAtZ.groundType !== GROUND_TYPE.AIR) {
            return blkAtZ;
        }
        const surfZ = this.surfaceLayer[cy * MAP_COLS + cx];
        return this.getBlockInfo(cx, cy, surfZ);
    }

    getAllowedRoadDirections(bx, by, zBlocks = 2.0) {
        if (!this._cardinals) {
            const u = Object.freeze({ key: "U", dx: 0, dy: -1, angle: -Math.PI * 0.5 });
            const d = Object.freeze({ key: "D", dx: 0, dy: 1, angle: Math.PI * 0.5 });
            const l = Object.freeze({ key: "L", dx: -1, dy: 0, angle: Math.PI });
            const r = Object.freeze({ key: "R", dx: 1, dy: 0, angle: 0 });
            this._cardinals = Object.freeze({ u, d, l, r, list: Object.freeze([u, d, l, r]) });
        }
        const blk = this.getNavigationBlock(bx, by, zBlocks);
        const dirs = [];
        if (!blk || blk.isParkingBay) return dirs;
        const c = this._cardinals;
        if (blk.up) dirs.push(c.u);
        if (blk.down) dirs.push(c.d);
        if (blk.left) dirs.push(c.l);
        if (blk.right) dirs.push(c.r);

        // Fallback if a road tile has no explicit arrow bitmask: check adjacent road tiles
        if (dirs.length === 0) {
            const cardList = c.list;
            for (let i = 0; i < 4; i++) {
                const cd = cardList[i];
                const nb = this.getNavigationBlock(bx + cd.dx, by + cd.dy, zBlocks);
                if (nb && nb.groundType === GROUND_TYPE.ROAD && !nb.isParkingBay) {
                    dirs.push(cd);
                }
            }
        }
        return dirs;
    }

    normalizeAngleDiff(a, b) {
        let diff = a - b;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        return diff;
    }

    getAlignedRoadAngle(bx, by, fallbackAngle = Math.PI * 0.5, zBlocks = 2.0) {
        const dirs = this.getAllowedRoadDirections(bx, by, zBlocks);
        if (dirs.length === 0) return fallbackAngle;
        let bestAngle = dirs[0].angle;
        let bestDiff = Math.abs(this.normalizeAngleDiff(dirs[0].angle, fallbackAngle));
        for (let i = 1; i < dirs.length; i++) {
            const d = Math.abs(this.normalizeAngleDiff(dirs[i].angle, fallbackAngle));
            if (d < bestDiff) {
                bestDiff = d;
                bestAngle = dirs[i].angle;
            }
        }
        return bestAngle;
    }

    doesRoadExitIntersection(bx, by, dx, dy, zBlocks = 2.0) {
        const startInRestricted = this.isRestrictedNoTrafficZone(bx, by);
        for (let step = 1; step <= 6; step++) {
            const tx = bx + dx * step;
            const ty = by + dy * step;
            if (tx < 1 || tx >= MAP_COLS - 1 || ty < 1 || ty >= MAP_ROWS - 1) return false;
            if (!startInRestricted && this.isRestrictedNoTrafficZone(tx, ty)) return false;
            const tb = this.getNavigationBlock(tx, ty, zBlocks);
            if (!tb || tb.groundType !== GROUND_TYPE.ROAD || tb.isParkingBay) return false;
            const tlid = this.getBlockInfo(tx, ty, 1).lid;
            if (tlid !== 25) {
                // Verify that the outgoing lane after the intersection actually flows in direction (dx, dy)
                // so a car never turns into an oncoming lane!
                const hasAnyArrow = Boolean(tb.up || tb.down || tb.left || tb.right);
                if (!hasAnyArrow) return false;
                if (dx === 1) return Boolean(tb.right);
                if (dx === -1) return Boolean(tb.left);
                if (dy === 1) return Boolean(tb.down);
                if (dy === -1) return Boolean(tb.up);
                return true;
            }
        }
        return true;
    }

    doesStraightLeadToValidExit(bx, by, dx, dy, zBlocks = 2.0, turnedInIntersection = false, entryAngle = null) {
        const startInRestricted = this.isRestrictedNoTrafficZone(bx, by);
        const dirAngle = Math.atan2(dy, dx);
        const isOppositeToEntry = typeof entryAngle === "number" &&
            Math.abs(this.normalizeAngleDiff(dirAngle, entryAngle)) > 2.4;
        if (!isOppositeToEntry && this.doesRoadExitIntersection(bx, by, dx, dy, zBlocks)) {
            return true;
        }
        if (turnedInIntersection) {
            return false;
        }
        for (let step = 1; step <= 4; step++) {
            const tx = bx + dx * step;
            const ty = by + dy * step;
            if (tx < 1 || tx >= MAP_COLS - 1 || ty < 1 || ty >= MAP_ROWS - 1) return false;
            if (!startInRestricted && this.isRestrictedNoTrafficZone(tx, ty)) return false;
            const tb = this.getNavigationBlock(tx, ty, zBlocks);
            if (!tb || tb.groundType !== GROUND_TYPE.ROAD || tb.isParkingBay) return false;
            const tlid = this.getBlockInfo(tx, ty, 1).lid;
            if (tlid !== 25) return false;
            const subDirs = this.getAllowedRoadDirections(tx, ty, zBlocks);
            for (const sd of subDirs) {
                if ((sd.dx === dx && sd.dy === dy) || (sd.dx === -dx && sd.dy === -dy)) continue;
                if (typeof entryAngle === "number" && Math.abs(this.normalizeAngleDiff(sd.angle, entryAngle)) > 2.4) {
                    continue;
                }
                if (this.doesRoadExitIntersection(tx, ty, sd.dx, sd.dy, zBlocks)) {
                    return true;
                }
            }
        }
        return false;
    }

    hasClearLineOfSightForVehicle(x1, y1, x2, y2, zBlocks = 2.0) {
        const dist = Math.hypot(x2 - x1, y2 - y1);
        if (dist < 24) return true;
        const steps = Math.min(16, Math.ceil(dist / 24));
        for (let i = 1; i < steps; i++) {
            const t = i / steps;
            const sx = x1 + (x2 - x1) * t;
            const sy = y1 + (y2 - y1) * t;
            if (this.isWaterAtPixel(sx, sy)) return false;
            if (this.resolveCircleBuildingCollision(sx, sy, 14, zBlocks).hit) return false;
        }
        return true;
    }

    isStopLineBlock(bx, by) {
        if (bx < 0 || bx >= MAP_COLS || by < 0 || by >= MAP_ROWS) return false;
        if (this.stopLineMask && this.stopLineMask[by * MAP_COLS + bx] === 1) return true;
        const blk = this.getBlockInfo(bx, by, 1);
        return Boolean(blk && (blk.lid === 24 || blk.trafficHint === 1));
    }

    _ensureCrosswalkDirMask() {
        if (this._crosswalkDirMask) return this._crosswalkDirMask;
        const mask = new Int8Array(MAP_COLS * MAP_ROWS);
        mask.fill(-1);
        if (this.stopLineMask) {
            const isBox = (x, y) => {
                if (x < 0 || x >= MAP_COLS || y < 0 || y >= MAP_ROWS) return false;
                const b = this.getBlockInfo(x, y, 1);
                return Boolean(b && b.lid === 25);
            };
            for (let y = 1; y < MAP_ROWS - 1; y++) {
                const rowOff = y * MAP_COLS;
                for (let x = 1; x < MAP_COLS - 1; x++) {
                    if (this.stopLineMask[rowOff + x] !== 1) continue;
                    const b = this.getBlockInfo(x, y, 1);
                    if (!b || b.lid === 25) continue;
                    if (isBox(x, y - 1)) mask[rowOff + x] = 0;      // Junction box North
                    else if (isBox(x, y + 1)) mask[rowOff + x] = 1; // Junction box South
                    else if (isBox(x - 1, y)) mask[rowOff + x] = 2; // Junction box West
                    else if (isBox(x + 1, y)) mask[rowOff + x] = 3; // Junction box East
                }
            }
        }
        this._crosswalkDirMask = mask;
        return mask;
    }

    getCrosswalkBoxDir(bx, by) {
        if (bx < 0 || bx >= MAP_COLS || by < 0 || by >= MAP_ROWS) return -1;
        return this._ensureCrosswalkDirMask()[by * MAP_COLS + bx];
    }

    doesVehicleOverlapCrosswalkOrBox(vx, vy, vang, halfL, halfW, includeBox = false) {
        const cwMask = this._ensureCrosswalkDirMask();
        const cbx = vx >> 6;
        const cby = vy >> 6;
        const c = Math.cos(vang || 0);
        const s = Math.sin(vang || 0);
        const ac = Math.abs(c);
        const as = Math.abs(s);
        const KEEP_CLEAR_DEPTH = 29.0; // Covers painted FDOT Zebra Bars (2..19.2px) + Transverse White Stop Bar (24..28.2px)
        for (let dy = -1; dy <= 1; dy++) {
            const ty = cby + dy;
            if (ty < 1 || ty >= MAP_ROWS - 1) continue;
            const rowOff = ty * MAP_COLS;
            for (let dx = -1; dx <= 1; dx++) {
                const tx = cbx + dx;
                if (tx < 1 || tx >= MAP_COLS - 1) continue;
                const cwDir = cwMask[rowOff + tx];
                if (cwDir >= 0) {
                    let rx0 = tx * TILE_SIZE + 3, rx1 = (tx + 1) * TILE_SIZE - 3;
                    let ry0 = ty * TILE_SIZE + 3, ry1 = (ty + 1) * TILE_SIZE - 3;
                    if (cwDir === 0) { ry0 = ty * TILE_SIZE; ry1 = ty * TILE_SIZE + KEEP_CLEAR_DEPTH; }
                    else if (cwDir === 1) { ry0 = (ty + 1) * TILE_SIZE - KEEP_CLEAR_DEPTH; ry1 = (ty + 1) * TILE_SIZE; }
                    else if (cwDir === 2) { rx0 = tx * TILE_SIZE; rx1 = tx * TILE_SIZE + KEEP_CLEAR_DEPTH; }
                    else if (cwDir === 3) { rx0 = (tx + 1) * TILE_SIZE - KEEP_CLEAR_DEPTH; rx1 = (tx + 1) * TILE_SIZE; }
                    const rcx = (rx0 + rx1) * 0.5, rcy = (ry0 + ry1) * 0.5;
                    const rhl = (rx1 - rx0) * 0.5, rhw = (ry1 - ry0) * 0.5;
                    const odx = vx - rcx, ody = vy - rcy;
                    if (
                        Math.abs(odx) <= rhl + halfL * ac + halfW * as &&
                        Math.abs(ody) <= rhw + halfL * as + halfW * ac &&
                        Math.abs(odx * c + ody * s) <= halfL + rhl * ac + rhw * as &&
                        Math.abs(-odx * s + ody * c) <= halfW + rhl * as + rhw * ac
                    ) {
                        return true;
                    }
                } else if (includeBox) {
                    const blk = this.getBlockInfo(tx, ty, 1);
                    if (blk && blk.lid === 25) {
                        const rcx = (tx + 0.5) * TILE_SIZE, rcy = (ty + 0.5) * TILE_SIZE;
                        const rhl = 29.5, rhw = 29.5;
                        const odx = vx - rcx, ody = vy - rcy;
                        if (
                            Math.abs(odx) <= rhl + halfL * ac + halfW * as &&
                            Math.abs(ody) <= rhw + halfL * as + halfW * ac &&
                            Math.abs(odx * c + ody * s) <= halfL + rhl * ac + rhw * as &&
                            Math.abs(-odx * s + ody * c) <= halfW + rhl * as + rhw * ac
                        ) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }

    isRedLightForApproach(bx, by, hdx, hdy, trafficLightTimer = 0, zBlocks = 2.0) {
        if (bx < 1 || bx >= MAP_COLS - 1 || by < 1 || by >= MAP_ROWS - 1) return false;
        const curLid = this.getBlockInfo(bx, by, 1).lid;
        if (curLid === 25) return false;
        const nextBx = bx + hdx;
        const nextBy = by + hdy;
        const nextLid = this.getBlockInfo(nextBx, nextBy, 1).lid;
        if (nextLid !== 25 && !this.isStopLineBlock(bx, by)) return false;
        const px = (bx + 0.5) * TILE_SIZE;
        const py = (by + 0.5) * TILE_SIZE;
        if (!this.hasTrafficSignalNear(px, py, 380)) return false;
        const ph = ((trafficLightTimer % 12.0) + 12.0) % 12.0;
        const isNS = Math.abs(hdy) >= Math.abs(hdx);
        const state = isNS
            ? (ph < 4.6 ? "GREEN" : (ph < 6.0 ? "AMBER" : (ph < 10.6 ? "RED" : "AMBER")))
            : (ph < 4.6 ? "RED" : (ph < 6.0 ? "AMBER" : (ph < 10.6 ? "GREEN" : "AMBER")));
        return state !== "GREEN";
    }

    hasTrafficSignalNear(x, y, maxDist = 360) {
        if (!Array.isArray(this.trafficSignals) || this.trafficSignals.length === 0) return false;
        if (maxDist <= 420) {
            if (!this._signalNearDistMap || this._signalNearSrcLen !== this.trafficSignals.length) {
                const dMap = new Uint8Array(MAP_COLS * MAP_ROWS);
                dMap.fill(255);
                const rTiles = 7; // 7 * 64 = 448px cover
                for (let i = 0; i < this.trafficSignals.length; i++) {
                    const ts = this.trafficSignals[i];
                    const sbx = ts.headX >> 6;
                    const sby = ts.headY >> 6;
                    const x0 = Math.max(0, sbx - rTiles);
                    const x1 = Math.min(MAP_COLS - 1, sbx + rTiles);
                    const y0 = Math.max(0, sby - rTiles);
                    const y1 = Math.min(MAP_ROWS - 1, sby + rTiles);
                    for (let ty = y0; ty <= y1; ty++) {
                        const cy = (ty << 6) + 32;
                        const dy = ts.headY - cy;
                        const rowOff = ty * MAP_COLS;
                        for (let tx = x0; tx <= x1; tx++) {
                            const cx = (tx << 6) + 32;
                            const dx = ts.headX - cx;
                            const distQ = (Math.hypot(dx, dy) * 0.5) | 0; // 2px quantization (0..224)
                            const idx = rowOff + tx;
                            if (distQ < dMap[idx]) dMap[idx] = distQ;
                        }
                    }
                }
                this._signalNearDistMap = dMap;
                this._signalNearSrcLen = this.trafficSignals.length;
            }
            const bx = x >> 6;
            const by = y >> 6;
            if (bx >= 0 && bx < MAP_COLS && by >= 0 && by < MAP_ROWS) {
                // Add 23 (46px half-diagonal of a 64px tile) for conservative tile-center bound
                const q = this._signalNearDistMap[by * MAP_COLS + bx];
                const thrQ = (maxDist * 0.5) | 0;
                if (q + 23 <= thrQ) return true;
                if (q - 23 > thrQ) return false;
            }
        }
        const maxD2 = maxDist * maxDist;
        for (let i = 0; i < this.trafficSignals.length; i++) {
            const ts = this.trafficSignals[i];
            const dx = ts.headX - x;
            const dy = ts.headY - y;
            if (dx * dx + dy * dy <= maxD2) return true;
        }
        return false;
    }

    getLaneCongestionScore(bx, by, dx, dy, lookaheadTiles = 6) {
        if (!this.laneCongestionMap || this.laneCongestionMap.size === 0) return 0;
        let score = 0;
        for (let s = 1; s <= lookaheadTiles; s++) {
            const tx = bx + dx * s;
            const ty = by + dy * s;
            if (tx < 0 || tx >= MAP_COLS || ty < 0 || ty >= MAP_ROWS) break;
            const key = (ty << 16) | (tx & 0xffff);
            const w = this.laneCongestionMap.get(key) || 0;
            if (w > 0) {
                score += w * (1.15 - s * 0.12);
            }
        }
        return score;
    }

    chooseDirectedRoadBlock(bx, by, currentAngle, targetX, targetY, zBlocks = 2.0, turnedInIntersection = false, entryAngle = null) {
        return this.chooseTargetGuidedRoadBlock(bx, by, currentAngle, targetX, targetY, zBlocks, turnedInIntersection, entryAngle);
    }

    chooseTargetGuidedRoadBlock(bx, by, currentAngle, targetX, targetY, zBlocks = 2.0, turnedInIntersection = false, entryAngle = null) {
        const dirs = this.getAllowedRoadDirections(bx, by, zBlocks);
        const cardinals = [
            { key: "U", dx: 0, dy: -1, angle: -Math.PI * 0.5 },
            { key: "D", dx: 0, dy: 1, angle: Math.PI * 0.5 },
            { key: "L", dx: -1, dy: 0, angle: Math.PI },
            { key: "R", dx: 1, dy: 0, angle: 0 }
        ];
        const sourceDirs = dirs.length > 0 ? dirs : cardinals;
        const candidates = [];

        const startInRestricted = this.isRestrictedNoTrafficZone(bx, by);
        for (const d of sourceDirs) {
            const nx = bx + d.dx;
            const ny = by + d.dy;
            if (nx < 1 || nx >= MAP_COLS - 1 || ny < 1 || ny >= MAP_ROWS - 1) continue;
            if (!startInRestricted && this.isRestrictedNoTrafficZone(nx, ny)) continue;
            const nb = this.getNavigationBlock(nx, ny, zBlocks);
            if (!nb || nb.groundType !== GROUND_TYPE.ROAD || nb.isRailway || nb.isParkingBay) {
                continue;
            }
            if (this.surfaceGround && this.surfaceGround[ny * MAP_COLS + nx] !== GROUND_TYPE.ROAD) {
                continue;
            }
            const nextDirs = this.getAllowedRoadDirections(nx, ny, zBlocks);
            if (nextDirs.length === 0) {
                continue;
            }
            const absDiff = Math.abs(this.normalizeAngleDiff(d.angle, currentAngle));
            const isTurn = absDiff > 0.45;
            const isEntryUturn = typeof entryAngle === "number" && Math.abs(this.normalizeAngleDiff(d.angle, entryAngle)) > 2.4;
            const isUturn = absDiff > 2.4 || isEntryUturn;
            const exitsIntersection = isTurn
                ? (!isEntryUturn && this.doesRoadExitIntersection(bx, by, d.dx, d.dy, zBlocks))
                : this.doesStraightLeadToValidExit(bx, by, d.dx, d.dy, zBlocks, turnedInIntersection, entryAngle);

            // Project 4 blocks ahead along (d.dx, d.dy) to score how well this road approaches (targetX, targetY)
            const lookX = (bx + d.dx * 4 + 0.5) * TILE_SIZE;
            const lookY = (by + d.dy * 4 + 0.5) * TILE_SIZE;
            const distToTarget = Math.hypot(targetX - lookX, targetY - lookY);
            const congestionPenalty = distToTarget > 320
                ? Math.min(420, this.getLaneCongestionScore(bx, by, d.dx, d.dy, 5) * 6.5)
                : 0;
            const penalty =
                (exitsIntersection ? 0 : 25000) +
                (isUturn ? 50000 : 0) +
                (isTurn && turnedInIntersection ? 35000 : 0) +
                congestionPenalty;

            candidates.push({
                ...d,
                bx: nx,
                by: ny,
                absDiff,
                isTurn,
                isUturn,
                exitsIntersection,
                score: -distToTarget - penalty
            });
        }

        if (candidates.length === 0) {
            return this.chooseNextRoadBlock(bx, by, currentAngle, zBlocks, 0.2, turnedInIntersection, entryAngle);
        }
        const validFiltered = candidates.filter((c) => !c.isUturn && c.exitsIntersection && !(c.isTurn && turnedInIntersection));
        const pool = validFiltered.length > 0 ? validFiltered : candidates;
        pool.sort((a, b) => b.score - a.score);
        return pool[0];
    }

    chooseNextRoadBlock(bx, by, currentAngle, zBlocks = 2.0, turnSeed = 0.5, turnedInIntersection = false, entryAngle = null) {
        const normSeed = ((turnSeed % 1.0) + 1.0) % 1.0;
        const dirs = this.getAllowedRoadDirections(bx, by, zBlocks);
        if (dirs.length === 0) {
            const snapAngle = Math.round(currentAngle / (Math.PI * 0.5)) * (Math.PI * 0.5);
            const cands = [
                snapAngle,
                snapAngle + Math.PI * 0.5,
                snapAngle - Math.PI * 0.5,
                snapAngle + Math.PI
            ];
            for (const ca of cands) {
                const cdx = Math.round(Math.cos(ca));
                const cdy = Math.round(Math.sin(ca));
                const nbx = bx + cdx, nby = by + cdy;
                if (nbx < 1 || nbx >= MAP_COLS - 1 || nby < 1 || nby >= MAP_ROWS - 1) continue;
                const nb = this.getNavigationBlock(nbx, nby, zBlocks);
                const surfOk = !this.surfaceGround || this.surfaceGround[nby * MAP_COLS + nbx] === GROUND_TYPE.ROAD;
                if (nb && nb.groundType === GROUND_TYPE.ROAD && !nb.isParkingBay && !nb.isRailway && surfOk) {
                    return { dx: cdx, dy: cdy, bx: nbx, by: nby, angle: ca, isTurn: Math.abs(this.normalizeAngleDiff(ca, currentAngle)) > 0.45 };
                }
            }
            const curSurfRoad = this.surfaceGround ? this.surfaceGround[by * MAP_COLS + bx] === GROUND_TYPE.ROAD : true;
            if (!curSurfRoad) {
                for (const ca of cands) {
                    const cdx = Math.round(Math.cos(ca));
                    const cdy = Math.round(Math.sin(ca));
                    const nbx = bx + cdx, nby = by + cdy;
                    if (nbx < 1 || nbx >= MAP_COLS - 1 || nby < 1 || nby >= MAP_ROWS - 1) continue;
                    const nb = this.getNavigationBlock(nbx, nby, zBlocks);
                    if (nb && nb.groundType !== GROUND_TYPE.BUILDING && nb.groundType !== GROUND_TYPE.WATER && nb.groundType !== GROUND_TYPE.AIR) {
                        return { dx: cdx, dy: cdy, bx: nbx, by: nby, angle: ca, isTurn: Math.abs(this.normalizeAngleDiff(ca, currentAngle)) > 0.45 };
                    }
                }
            }
            const dx = Math.round(Math.cos(snapAngle));
            const dy = Math.round(Math.sin(snapAngle));
            return {
                dx,
                dy,
                bx: bx + dx,
                by: by + dy,
                angle: snapAngle,
                isTurn: false
            };
        }

        const startInRestricted = this.isRestrictedNoTrafficZone(bx, by);
        const curOnTrueRoad = !this.surfaceGround || this.surfaceGround[by * MAP_COLS + bx] === GROUND_TYPE.ROAD;
        const roadCandidates = [];
        const anyDrivable = [];
        for (const d of dirs) {
            const nx = bx + d.dx;
            const ny = by + d.dy;
            if (nx < 1 || nx >= MAP_COLS - 1 || ny < 1 || ny >= MAP_ROWS - 1) continue;
            if (!startInRestricted && this.isRestrictedNoTrafficZone(nx, ny)) continue;
            const nb = this.getNavigationBlock(nx, ny, zBlocks);
            const nextSurfRoad = !this.surfaceGround || this.surfaceGround[ny * MAP_COLS + nx] === GROUND_TYPE.ROAD;
            const absDiff = Math.abs(this.normalizeAngleDiff(d.angle, currentAngle));
            const isTurn = absDiff > 0.45;
            const isEntryUturn = typeof entryAngle === "number" && Math.abs(this.normalizeAngleDiff(d.angle, entryAngle)) > 2.4;
            const isUturn = absDiff > 2.4 || isEntryUturn;
            const exitsIntersection = this.doesRoadExitIntersection(bx, by, d.dx, d.dy, zBlocks);
            const straightValid = !isTurn
                ? this.doesStraightLeadToValidExit(bx, by, d.dx, d.dy, zBlocks, turnedInIntersection, entryAngle)
                : false;
            const congestionScore = this.getLaneCongestionScore(bx, by, d.dx, d.dy, 6);
            const entry = { ...d, bx: nx, by: ny, absDiff, isTurn, isUturn, exitsIntersection, straightValid, congestionScore };
            if (nb && nb.groundType === GROUND_TYPE.ROAD && !nb.isParkingBay && !nb.isRailway && nextSurfRoad) {
                roadCandidates.push(entry);
            } else if (!curOnTrueRoad && nb && nb.groundType !== GROUND_TYPE.BUILDING && nb.groundType !== GROUND_TYPE.WATER) {
                anyDrivable.push(entry);
            }
        }

        let pool = roadCandidates.length > 0 ? roadCandidates : (anyDrivable.length > 0 ? anyDrivable : dirs.map((d) => ({
            ...d,
            bx: bx + d.dx,
            by: by + d.dy,
            absDiff: Math.abs(this.normalizeAngleDiff(d.angle, currentAngle)),
            isTurn: Math.abs(this.normalizeAngleDiff(d.angle, currentAngle)) > 0.45,
            isUturn: Math.abs(this.normalizeAngleDiff(d.angle, currentAngle)) > 2.4,
            exitsIntersection: true,
            straightValid: true,
            congestionScore: 0
        })));

        const nonUturn = pool.filter((c) => !c.isUturn);
        if (nonUturn.length > 0) pool = nonUturn;

        // Filter out:
        // 1) straight steps inside an intersection that only lead to a wall/dead-end/oncoming lane,
        // 2) turns after the car already turned once inside this intersection, OR
        // 3) turns into an oncoming lane or dead-end stub
        const validFiltered = pool.filter((c) => {
            if (!c.isTurn) return Boolean(c.straightValid);
            if (turnedInIntersection) return false;
            return Boolean(c.exitsIntersection);
        });
        if (validFiltered.length > 0) {
            pool = validFiltered;
        } else {
            // If car was nudged laterally inside a multi-lane box after turning, allow a corrective legal exit rather than entering a wrong-way lane!
            const legalExitFallback = pool.filter((c) => c.isTurn ? Boolean(c.exitsIntersection) : Boolean(c.straightValid));
            if (legalExitFallback.length > 0) {
                pool = legalExitFallback;
            }
        }

        if (pool.length === 1) {
            return pool[0];
        }

        // Navigable Lane Flow Tracker Detour:
        // If one or more outgoing road branches ahead are congested/obstructed (congestionScore >= 12)
        // and an alternative legal outgoing branch is clear, divert ambient traffic onto the clear branch!
        let minCongestion = Infinity;
        let maxCongestion = 0;
        for (let i = 0; i < pool.length; i++) {
            const cs = pool[i].congestionScore || 0;
            if (cs < minCongestion) minCongestion = cs;
            if (cs > maxCongestion) maxCongestion = cs;
        }
        if (maxCongestion >= 12 && minCongestion <= maxCongestion * 0.45) {
            const clearBranches = pool.filter((c) => (c.congestionScore || 0) <= minCongestion + 6);
            if (clearBranches.length > 0) {
                this.totalIntersectionDetours = (this.totalIntersectionDetours || 0) + 1;
                clearBranches.sort((a, b) => a.absDiff - b.absDiff);
                return clearBranches[0];
            }
        }

        // Sort by closeness to current heading (straight first, 90-deg turns second)
        pool.sort((a, b) => a.absDiff - b.absDiff);
        // At intersections, continue straight 82% of the time, or take a clean 90-degree right-hand lane turn 18% of the time
        if (normSeed < 0.82) {
            return pool[0];
        }
        return pool[Math.min(pool.length - 1, 1 + Math.floor((normSeed - 0.82) * 5.5 * (pool.length - 1)))];
    }

    // Checks whether a candidate tile (nx, ny) is completely obstructed by a 3D building/warehouse OBB or stopped vehicle.
    // Small sidewalk props (payphones, benches at the tile edge, buskers) do NOT block the entire 64x64 tile because
    // pedestrians automatically shift their lateral lane offset (±18..25px) around small props!
    isTileBlockedForPed(nx, ny, zBlocks = 2.0, vehicles = null) {
        const cx = (nx + 0.5) * TILE_SIZE;
        const cy = (ny + 0.5) * TILE_SIZE;
        // Swimming pools are never walkable: a tile that any part of a pool overlaps is closed to pedestrians
        if (this.isSwimmingPoolAt(cx, cy) ||
            this.isSwimmingPoolAt(cx - 24, cy - 24) || this.isSwimmingPoolAt(cx + 24, cy - 24) ||
            this.isSwimmingPoolAt(cx - 24, cy + 24) || this.isSwimmingPoolAt(cx + 24, cy + 24) ||
            this.isSwimmingPoolAt(cx - 26, cy) || this.isSwimmingPoolAt(cx + 26, cy) ||
            this.isSwimmingPoolAt(cx, cy - 26) || this.isSwimmingPoolAt(cx, cy + 26)) {
            return true;
        }
        if (this.resolveCircleBuildingCollision(cx, cy, 13, zBlocks).hit) {
            const westBlocked = this.resolveCircleBuildingCollision(cx - 19, cy, 9, zBlocks).hit;
            const eastBlocked = this.resolveCircleBuildingCollision(cx + 19, cy, 9, zBlocks).hit;
            const northBlocked = this.resolveCircleBuildingCollision(cx, cy - 19, 9, zBlocks).hit;
            const southBlocked = this.resolveCircleBuildingCollision(cx, cy + 19, 9, zBlocks).hit;
            if ((westBlocked && eastBlocked) || (northBlocked && southBlocked)) {
                return true;
            }
        }
        if (Array.isArray(vehicles)) {
            const g = this.game || (typeof window !== "undefined" ? window.game : null);
            if (g && vehicles === g.vehicles && g._vehGridHead && g._vehGridNext) {
                const gHead = g._vehGridHead;
                const gNext = g._vehGridNext;
                const gx0 = Math.max(0, (cx - 56) >> 8);
                const gx1 = Math.min(127, (cx + 56) >> 8);
                const gy0 = Math.max(0, (cy - 56) >> 8);
                const gy1 = Math.min(127, (cy + 56) >> 8);
                for (let gy = gy0; gy <= gy1; gy++) {
                    const rowOff = gy << 7;
                    for (let gx = gx0; gx <= gx1; gx++) {
                        for (let i = gHead[rowOff | gx]; i !== -1; i = gNext[i]) {
                            const v = vehicles[i];
                            if (!v || Math.abs(v.speed || 0) > 28) continue;
                            const dx = cx - v.x;
                            if (dx > 52 || dx < -52) continue;
                            const dy = cy - v.y;
                            if (dy > 52 || dy < -52) continue;
                            if (dx * dx + dy * dy > 2704) continue;
                            const cosA = Math.cos(v.angle || 0);
                            const sinA = Math.sin(v.angle || 0);
                            const lx = Math.abs(dx * cosA + dy * sinA);
                            const ly = Math.abs(-dx * sinA + dy * cosA);
                            if (lx < (v.w || 54) * 0.5 + 12 && ly < (v.h || 26) * 0.5 + 12) return true;
                        }
                    }
                }
                return false;
            }
            for (let i = 0; i < vehicles.length; i++) {
                const v = vehicles[i];
                if (!v || Math.abs(v.speed || 0) > 28) continue;
                const dx = cx - v.x;
                if (dx > 52 || dx < -52) continue;
                const dy = cy - v.y;
                if (dy > 52 || dy < -52) continue;
                if (dx * dx + dy * dy > 52 * 52) continue;
                const cosA = Math.cos(v.angle || 0);
                const sinA = Math.sin(v.angle || 0);
                const lx = Math.abs(dx * cosA + dy * sinA);
                const ly = Math.abs(-dx * sinA + dy * cosA);
                const hw = (v.w || 54) * 0.5 + 12;
                const hh = (v.h || 26) * 0.5 + 12;
                if (lx < hw && ly < hh) return true;
            }
        }
        return false;
    }

    // Exact port of AiCharacterController::ChooseWalkWaypoint (AiCharacterController.cpp lines 287-345)
    // Enhanced with 3D structure OBB, Lummus Park lawn, stopped-vehicle avoidance, directional threat fleeing, and signalized zebra crosswalk crossing
    chooseNextSidewalkBlock(bx, by, currentAngle, zBlocks = 2.0, turnSeed = 0.5, isPanic = false, vehicles = null, avoidBx = -1, avoidBy = -1, navContext = null) {
        const normSeed = turnSeed > 1.0 ? (((turnSeed * 0.6180339887) % 1.0) + 1.0) % 1.0 : (((turnSeed % 1.0) + 1.0) % 1.0);
        const curBlk = this.getNavigationBlock(bx, by, zBlocks);
        const onRoadNow = curBlk && curBlk.groundType === GROUND_TYPE.ROAD;
        const curLid1 = this.getBlockInfo(bx, by, 1)?.lid || 0;
        const onLummusGrassNow = (bx >= 449 && bx <= 464 && by >= 46 && by <= 362 && curLid1 === 10);

        // 0. If pedestrian is actively crossing a zebra crosswalk, keep stepping straight along (crossDirX, crossDirY) until reaching the opposite sidewalk!
        if (navContext && navContext.isCrossingRoad && (navContext.crossDirX || navContext.crossDirY)) {
            const cdx = navContext.crossDirX || 0;
            const cdy = navContext.crossDirY || 0;
            const nbx = bx + cdx;
            const nby = by + cdy;
            const nb = this.getNavigationBlock(nbx, nby, zBlocks);
            if (nb && (nb.groundType === GROUND_TYPE.ROAD || nb.groundType === GROUND_TYPE.PAWEMENT || nb.groundType === GROUND_TYPE.FIELD)) {
                return {
                    dx: cdx,
                    dy: cdy,
                    bx: nbx,
                    by: nby,
                    angle: Math.atan2(cdy, cdx),
                    isCrosswalkStep: nb.groundType === GROUND_TYPE.ROAD,
                    reachedOppositeSidewalk: (nb.groundType === GROUND_TYPE.PAWEMENT || nb.groundType === GROUND_TYPE.FIELD)
                };
            }
        }

        const cardinals = [
            { key: "U", dx: 0, dy: -1, angle: -Math.PI * 0.5 },
            { key: "D", dx: 0, dy: 1, angle: Math.PI * 0.5 },
            { key: "L", dx: -1, dy: 0, angle: Math.PI },
            { key: "R", dx: 1, dy: 0, angle: 0 }
        ];

        const sidewalkDirs = [];
        const roadDirs = [];
        const inPrisonYardNow = (bx >= 57 && bx <= 67 && by >= 77 && by <= 145);

        for (const c of cardinals) {
            const nx = bx + c.dx;
            const ny = by + c.dy;
            if (nx < 1 || nx >= MAP_COLS - 1 || ny < 1 || ny >= MAP_ROWS - 1) continue;
            if (inPrisonYardNow) {
                if (nx < 57 || nx > 67 || ny < 77 || ny > 145) continue;
                if (ny === 103 && nx !== 61 && nx !== 62) continue;
            } else if (nx >= 56 && nx <= 68 && ny >= 76 && ny <= 146) {
                continue;
            }
            // Never allow sidewalk/beach pedestrians to walk into Port Gellhorn Super-Speedway, VCIA Airport tarmac, or Vice Port interior container/warehouse yards
            if (nx >= 26 && nx <= 87 && ny >= 149 && ny <= 200) continue;
            if (nx >= 64 && nx <= 165 && ny >= 299 && ny <= 368) continue;
            if (nx >= 331 && nx <= 360 && ny >= 299 && ny <= 336 && nx !== 342 && nx !== 345) continue;
            const nb = this.getNavigationBlock(nx, ny, zBlocks);
            if (!nb || nb.groundType === GROUND_TYPE.BUILDING || nb.groundType === GROUND_TYPE.WATER || nb.groundType === GROUND_TYPE.AIR) {
                continue;
            }
            const nextLid1 = this.getBlockInfo(nx, ny, 1)?.lid || 0;
            const isLummusGrass = (nx >= 449 && nx <= 464 && ny >= 46 && ny <= 362 && nextLid1 === 10);
            // Promenade pedestrians mostly stay on paved walkways (col 447..448), while ~12% stroll into Lummus Park and park strollers walk freely!
            if (isLummusGrass && !onLummusGrassNow && !isPanic && normSeed >= 0.12) {
                continue;
            }
            const absDiff = Math.abs(this.normalizeAngleDiff(c.angle, currentAngle));
            const blocked = this.isTileBlockedForPed(nx, ny, zBlocks, vehicles);
            const isAvoided = (nx === avoidBx && ny === avoidBy);
            const entry = {
                ...c,
                bx: nx,
                by: ny,
                absDiff,
                isUturn: absDiff > 2.4,
                groundType: nb.groundType,
                isLummusGrass,
                blocked,
                isAvoided
            };
            if (nb.groundType === GROUND_TYPE.PAWEMENT || nb.groundType === GROUND_TYPE.FIELD) {
                sidewalkDirs.push(entry);
            } else if (nb.groundType === GROUND_TYPE.ROAD) {
                roadDirs.push(entry);
            }
        }

        // 1. If a pedestrian ever ends up on a ROAD block (e.g. ejected driver on a 4-lane road),
        //    scan up to 4 blocks in each cardinal direction to walk shortest-path onto the nearest PAWEMENT/FIELD sidewalk!
        if (onRoadNow) {
            if (sidewalkDirs.length > 0) {
                const clearSw = sidewalkDirs.filter((d) => !d.blocked);
                const swPool = clearSw.length > 0 ? clearSw : sidewalkDirs;
                swPool.sort((a, b) => a.absDiff - b.absDiff);
                return swPool[0];
            }
            let bestExit = null;
            let bestSteps = 99;
            for (const c of cardinals) {
                for (let step = 1; step <= 4; step++) {
                    const tx = bx + c.dx * step;
                    const ty = by + c.dy * step;
                    if (tx < 1 || tx >= MAP_COLS - 1 || ty < 1 || ty >= MAP_ROWS - 1) break;
                    const tb = this.getNavigationBlock(tx, ty, zBlocks);
                    if (!tb || tb.groundType === GROUND_TYPE.BUILDING || tb.groundType === GROUND_TYPE.WATER || tb.groundType === GROUND_TYPE.AIR) {
                        break;
                    }
                    if (tb.groundType === GROUND_TYPE.PAWEMENT || tb.groundType === GROUND_TYPE.FIELD) {
                        if (step < bestSteps) {
                            bestSteps = step;
                            bestExit = { ...c, bx: bx + c.dx, by: by + c.dy };
                        }
                        break;
                    }
                }
            }
            if (bestExit) {
                return bestExit;
            }
            const forwardRoad = roadDirs.filter((d) => !d.isUturn);
            if (forwardRoad.length > 0) {
                forwardRoad.sort((a, b) => a.absDiff - b.absDiff);
                return forwardRoad[0];
            }
        }

        // 1B. Signalized Zebra Crosswalk Crossing & Curb Waiting at Intersections:
        //     When a calm pedestrian on a sidewalk corner is adjacent to a stop-line/zebra crosswalk tile:
        //     - If the traffic signal for vehicles on that road axis is RED (pedestrian WALK phase) and no car is charging through,
        //       step onto the zebra crosswalk and cross straight to the opposite sidewalk!
        //     - If the vehicle light is GREEN (DON'T WALK phase) or a car is passing through, the pedestrian can stop at the curb
        //       and wait for the light to change (`isWaitingAtCurb: true`), glancing left and right before crossing!
        const forceCross = navContext && navContext.forceCrossDir ? navContext.forceCrossDir : null;
        if (!isPanic && !onRoadNow && navContext && navContext.allowCrosswalk && (normSeed > 0.60 || forceCross)) {
            for (const rDir of roadDirs) {
                if ((rDir.isUturn && !(navContext.forceCrossDir)) || rDir.blocked) continue;
                if (navContext.forceCrossDir && (rDir.dx !== navContext.forceCrossDir.dx || rDir.dy !== navContext.forceCrossDir.dy)) continue;
                if (!this.isStopLineBlock(rDir.bx, rDir.by)) continue;
                // Walking horizontally (dx !== 0) crosses a North/South road -> safe when NS light is RED (ewGreen)
                // Walking vertically (dy !== 0) crosses an East/West road -> safe when EW light is RED (nsGreen)
                const walkSignalGreen = (rDir.dx !== 0) ? Boolean(navContext.ewGreen) : Boolean(navContext.nsGreen);

                // Verify that walking 2..3 tiles straight along (rDir.dx, rDir.dy) lands on a valid, unblocked opposite sidewalk
                let oppositeSidewalk = null;
                let roadGeometryValid = true;
                let roadTrafficClear = true;
                for (let step = 1; step <= 3; step++) {
                    const tx = bx + rDir.dx * step;
                    const ty = by + rDir.dy * step;
                    if (tx < 2 || tx >= MAP_COLS - 2 || ty < 2 || ty >= MAP_ROWS - 2) {
                        roadGeometryValid = false;
                        break;
                    }
                    const tb = this.getNavigationBlock(tx, ty, zBlocks);
                    if (!tb) {
                        roadGeometryValid = false;
                        break;
                    }
                    if (tb.groundType === GROUND_TYPE.PAWEMENT || tb.groundType === GROUND_TYPE.FIELD) {
                        if (step >= 2 && !this.isTileBlockedForPed(tx, ty, zBlocks, vehicles)) {
                            oppositeSidewalk = { bx: tx, by: ty, steps: step };
                        }
                        break;
                    }
                    if (tb.groundType !== GROUND_TYPE.ROAD || this.getBlockInfo(tx, ty, 1)?.lid === 25) {
                        roadGeometryValid = false;
                        break;
                    }
                    // Ensure no moving or stopped vehicle is blocking or charging toward this crosswalk tile
                    if (Array.isArray(vehicles)) {
                        const cx = (tx + 0.5) * TILE_SIZE;
                        const cy = (ty + 0.5) * TILE_SIZE;
                        const g = this.game || (typeof window !== "undefined" ? window.game : null);
                        if (g && vehicles === g.vehicles && g._vehGridHead && g._vehGridNext) {
                            const gHead = g._vehGridHead;
                            const gNext = g._vehGridNext;
                            const gx0 = Math.max(0, (cx - 148) >> 8);
                            const gx1 = Math.min(127, (cx + 148) >> 8);
                            const gy0 = Math.max(0, (cy - 148) >> 8);
                            const gy1 = Math.min(127, (cy + 148) >> 8);
                            for (let gy = gy0; gy <= gy1 && roadTrafficClear; gy++) {
                                const rowOff = gy << 7;
                                for (let gx = gx0; gx <= gx1 && roadTrafficClear; gx++) {
                                    for (let vi = gHead[rowOff | gx]; vi !== -1; vi = gNext[vi]) {
                                        const v = vehicles[vi];
                                        if (!v || v.destroyed) continue;
                                        if (Math.abs(v.x - cx) > 145 || Math.abs(v.y - cy) > 145) continue;
                                        const d = Math.hypot(v.x - cx, v.y - cy);
                                        const vSpd = Math.abs(v.speed || 0);
                                        if (d < 46 || (vSpd > 24 && d < 105) || (v.sirenActive && d < 145)) {
                                            roadTrafficClear = false;
                                            break;
                                        }
                                    }
                                }
                            }
                        } else {
                            for (let vi = 0; vi < vehicles.length; vi++) {
                                const v = vehicles[vi];
                                if (!v || v.destroyed) continue;
                                if (Math.abs(v.x - cx) > 145 || Math.abs(v.y - cy) > 145) continue;
                                const d = Math.hypot(v.x - cx, v.y - cy);
                                const vSpd = Math.abs(v.speed || 0);
                                if (d < 46 || (vSpd > 24 && d < 105) || (v.sirenActive && d < 145)) {
                                    roadTrafficClear = false;
                                    break;
                                }
                            }
                        }
                    }
                }
                if (roadGeometryValid && oppositeSidewalk) {
                    if (walkSignalGreen && roadTrafficClear) {
                        return {
                            ...rDir,
                            isCrosswalkEntry: true,
                            crossDirX: rDir.dx,
                            crossDirY: rDir.dy,
                            crossDestBx: oppositeSidewalk.bx,
                            crossDestBy: oppositeSidewalk.by
                        };
                    } else if (normSeed > 0.70 || forceCross) {
                        return {
                            dx: 0,
                            dy: 0,
                            bx,
                            by,
                            angle: rDir.angle,
                            isWaitingAtCurb: true,
                            crossStartBx: rDir.bx,
                            crossStartBy: rDir.by,
                            crossDirX: rDir.dx,
                            crossDirY: rDir.dy,
                            crossDestBx: oppositeSidewalk.bx,
                            crossDestBy: oppositeSidewalk.by
                        };
                    }
                }
            }
        }

        // 2. AiCharacterController::ChooseWalkWaypoint:
        //    Pedestrians NEVER step from a sidewalk (PAWEMENT/FIELD) onto a ROAD block (except via valid signalized crosswalk above),
        //    and always prefer unblocked tiles clear of 3D structures & stopped vehicles!
        let pool = sidewalkDirs;
        const clearPool = pool.filter((d) => !d.blocked && !d.isAvoided);
        if (clearPool.length > 0) {
            pool = clearPool;
        } else {
            const nonBlockedPool = pool.filter((d) => !d.blocked);
            if (nonBlockedPool.length > 0) pool = nonBlockedPool;
        }

        if (pool.length === 0) {
            // Reached dead-end or corner of sidewalk: U-turn back along sidewalk, NEVER step onto road!
            const revAngle = this.normalizeAngleDiff(currentAngle + Math.PI, 0);
            const dx = Math.round(Math.cos(revAngle));
            const dy = Math.round(Math.sin(revAngle));
            return {
                dx,
                dy,
                bx: bx + dx,
                by: by + dy,
                angle: revAngle
            };
        }

        // 2B. Directional Threat Evasion (Gunfire, Explosions, Car Crashes):
        //     When panicked by a known threat source (threatX, threatY), pick the sidewalk direction that flees AWAY from the threat!
        if (isPanic && navContext && typeof navContext.threatX === "number" && typeof navContext.threatY === "number") {
            const curPx = (bx + 0.5) * TILE_SIZE;
            const curPy = (by + 0.5) * TILE_SIZE;
            const awayAng = Math.atan2(curPy - navContext.threatY, curPx - navContext.threatX);
            pool.sort((a, b) => {
                const diffA = Math.abs(this.normalizeAngleDiff(a.angle, awayAng));
                const diffB = Math.abs(this.normalizeAngleDiff(b.angle, awayAng));
                return diffA - diffB;
            });
            return pool[0];
        }

        const nonUturn = pool.filter((d) => !d.isUturn);
        if (nonUturn.length > 0) pool = nonUturn;

        pool.sort((a, b) => a.absDiff - b.absDiff);
        if (pool.length === 1 || normSeed < 0.84) {
            return pool[0];
        }
        return pool[Math.min(pool.length - 1, 1 + Math.floor((normSeed - 0.84) * 6.25 * (pool.length - 1)))];
    }

    /* ========================================================================
       EXACT 44-SLOPE ELEVATION SOLVER (GameMapHelpers::GetSlopeHeight)
       ======================================================================== */
    getSlopeHeight(slopeType, coordX, coordY) {
        if (!slopeType) return 0.0;
        const cx = Math.max(0.0, Math.min(1.0, coordX));
        const cy = Math.max(0.0, Math.min(1.0, coordY));

        let minElev = 0.0;
        let maxElev = 0.0;
        let lerpFactor = 0.0;

        if (slopeType >= 1 && slopeType <= 2) {
            minElev = 0.5 * (slopeType - 1 + 1);
            maxElev = 0.5 * (slopeType - 1);
            lerpFactor = cy;
        } else if (slopeType >= 3 && slopeType <= 4) {
            minElev = 0.5 * (slopeType - 3);
            maxElev = 0.5 * (slopeType - 3 + 1);
            lerpFactor = cy;
        } else if (slopeType >= 5 && slopeType <= 6) {
            minElev = 0.5 * (slopeType - 5 + 1);
            maxElev = 0.5 * (slopeType - 5);
            lerpFactor = cx;
        } else if (slopeType >= 7 && slopeType <= 8) {
            minElev = 0.5 * (slopeType - 7);
            maxElev = 0.5 * (slopeType - 7 + 1);
            lerpFactor = cx;
        } else if (slopeType >= 9 && slopeType <= 16) {
            minElev = 0.125 * (slopeType - 9 + 1);
            maxElev = 0.125 * (slopeType - 9);
            lerpFactor = cy;
        } else if (slopeType >= 17 && slopeType <= 24) {
            minElev = 0.125 * (slopeType - 17);
            maxElev = 0.125 * (slopeType - 17 + 1);
            lerpFactor = cy;
        } else if (slopeType >= 25 && slopeType <= 32) {
            minElev = 0.125 * (slopeType - 25 + 1);
            maxElev = 0.125 * (slopeType - 25);
            lerpFactor = cx;
        } else if (slopeType >= 33 && slopeType <= 40) {
            minElev = 0.125 * (slopeType - 33);
            maxElev = 0.125 * (slopeType - 33 + 1);
            lerpFactor = cx;
        } else if (slopeType === 41) {
            minElev = 1.0;
            maxElev = 0.0;
            lerpFactor = cy;
        } else if (slopeType === 42) {
            minElev = 0.0;
            maxElev = 1.0;
            lerpFactor = cy;
        } else if (slopeType === 43) {
            minElev = 1.0;
            maxElev = 0.0;
            lerpFactor = cx;
        } else if (slopeType === 44) {
            minElev = 0.0;
            maxElev = 1.0;
            lerpFactor = cx;
        } else if (slopeType >= 49 && slopeType <= 52) {
            // BilinearLid (gta2-rtx-remix dll/src/ground.cpp): 4-corner bilinear interpolation for corner ramps (49..52)
            const hNW = slopeType === 49 ? 0.0 : 1.0;
            const hNE = slopeType === 50 ? 0.0 : 1.0;
            const hSW = slopeType === 51 ? 0.0 : 1.0;
            const hSE = slopeType === 52 ? 0.0 : 1.0;
            const north = hNW + (hNE - hNW) * cx;
            const south = hSW + (hSE - hSW) * cx;
            return north + (south - north) * cy;
        } else {
            return 0.0;
        }

        return minElev + (maxElev - minElev) * lerpFactor;
    }

    /* ========================================================================
       EXACT 3D HEIGHT AT POSITION (GameMapManager::GetHeightAtPosition)
       Returns height in block units (0.0 .. 6.0; multiply by 4.0 for meters)
       ======================================================================== */
    getBridgeElevationOffset(px, py) {
        if (!this.bridgeMask || !this.bridgeRampMask) return 0.0;
        const mapX = px / TILE_SIZE;
        const mapY = py / TILE_SIZE;
        const bx = Math.floor(mapX);
        const by = Math.floor(mapY);
        if (bx < 0 || bx >= MAP_COLS || by < 0 || by >= MAP_ROWS) return 0.0;
        const idx = by * MAP_COLS + bx;
        if (this.bridgeMask[idx] > 0) return 0.36;
        if (this.bridgeRampMask[idx] > 0) {
            const fx = Math.max(0.0, Math.min(1.0, mapX - bx));
            const fy = Math.max(0.0, Math.min(1.0, mapY - by));
            const nw = this.bridgeCornerNW[idx];
            const ne = this.bridgeCornerNE[idx];
            const sw = this.bridgeCornerSW[idx];
            const se = this.bridgeCornerSE[idx];
            const top = nw + (ne - nw) * fx;
            const bot = sw + (se - sw) * fx;
            return top + (bot - top) * fy;
        }
        return 0.0;
    }

    getHeightAtPixel(px, py, currentZBlocks = 4.5, excludeWater = true) {
        if (!this.cmpLoaded) return 2.0;
        const mapX = px / TILE_SIZE;
        const mapY = py / TILE_SIZE;
        const bx = Math.max(0, Math.min(MAP_COLS - 1, Math.floor(mapX)));
        const by = Math.max(0, Math.min(MAP_ROWS - 1, Math.floor(mapY)));
        const idx = by * MAP_COLS + bx;

        // Boats and swimmers passing underneath an overwater bridge stay on the water surface (z = 2.0)
        if (!excludeWater && this.bridgeMask && this.bridgeMask[idx] > 0) {
            return 2.0;
        }

        let layer = Math.max(0, Math.min(MAP_LAYERS - 1, Math.floor(currentZBlocks + 0.15)));
        let currentHeight = layer;

        while (currentHeight > 0) {
            const blockData = this.getBlockInfo(bx, by, layer);
            if (blockData.slopeType > 0) {
                const fx = mapX - bx;
                const fy = mapY - by;
                currentHeight = layer + this.getSlopeHeight(blockData.slopeType, fx, fy);
                break;
            }
            if (
                blockData.groundType === GROUND_TYPE.AIR ||
                (blockData.groundType === GROUND_TYPE.WATER && excludeWater)
            ) {
                currentHeight -= 1.0;
                layer -= 1;
                continue;
            }
            break;
        }
        if (excludeWater && currentHeight <= 2.05) {
            currentHeight += this.getBridgeElevationOffset(px, py);
            const tbX = 82.0 * TILE_SIZE, tbY = 455.0 * TILE_SIZE;
            if (Math.abs(py - tbY) <= 16.0) {
                if (px >= tbX - 104 && px <= tbX - 52) currentHeight += ((px - (tbX - 104)) / 52.0) * 0.30;
                else if (px >= tbX + 52 && px <= tbX + 104) currentHeight += (((tbX + 104) - px) / 52.0) * 0.30;
            }
        }
        return Math.max(0.0, currentHeight);
    }

    getGroundTypeNameAtPixel(px, py, zBlocks = 2.0) {
        if (!this.cmpLoaded) return "pawement";
        const bx = Math.floor(px / TILE_SIZE);
        const by = Math.floor(py / TILE_SIZE);
        const bz = Math.max(0, Math.min(MAP_LAYERS - 1, Math.floor(zBlocks + 0.1)));
        const blk = this.getBlockInfo(bx, by, bz);
        switch (blk.groundType) {
            case GROUND_TYPE.AIR: return "air";
            case GROUND_TYPE.WATER: return "water";
            case GROUND_TYPE.ROAD: return "road";
            case GROUND_TYPE.PAWEMENT: return "pawement";
            case GROUND_TYPE.FIELD: return "field";
            case GROUND_TYPE.BUILDING: return "building";
            default: return "pawement";
        }
    }

    initWorldFeatures() {
        // --------------------------------------------------------------------
        // 6 PAY 'N' SPRAY SHOPS ("VICE CUSTOMS") ON STATE OF LEONIDA ROADS
        // --------------------------------------------------------------------
        this.payNSprays = [
            { id: "pns_oceandrive", name: "VICE CUSTOMS (COLLINS AVE / SOUTH BEACH)", x: 434.5 * TILE_SIZE, y: 287.0 * TILE_SIZE, w: 2 * TILE_SIZE, h: 1.5 * TILE_SIZE },
            { id: "pns_northbeach", name: "VICE CUSTOMS (NORTH BEACH / 919)", x: 434.5 * TILE_SIZE, y: 75.5 * TILE_SIZE, w: 2 * TILE_SIZE, h: 1.5 * TILE_SIZE },
            { id: "pns_downtown", name: "VICE CUSTOMS (BISCAYNE BLVD)", x: 285.0 * TILE_SIZE, y: 179.0 * TILE_SIZE, w: 2 * TILE_SIZE, h: 1.5 * TILE_SIZE },
            { id: "pns_wynwood", name: "WYNWOOD CUSTOMS (MAMBAS STADIUM)", x: 188.5 * TILE_SIZE, y: 159.0 * TILE_SIZE, w: 2 * TILE_SIZE, h: 1.5 * TILE_SIZE },
            { id: "pns_gellhorn", name: "GELLHORN SPEEDWAY CUSTOMS", x: 66.5 * TILE_SIZE, y: 213.5 * TILE_SIZE, w: 2 * TILE_SIZE, h: 1.5 * TILE_SIZE },
            { id: "pns_vcia", name: "VCIA AIRPORT CUSTOMS", x: 161.0 * TILE_SIZE, y: 295.5 * TILE_SIZE, w: 2 * TILE_SIZE, h: 1.5 * TILE_SIZE }
        ];

        // --------------------------------------------------------------------
        // 4 BOMB SHOPS
        // --------------------------------------------------------------------
        this.bombShops = [
            { id: "bomb_vcia", name: "8-BALL'S ORDNANCE (VCIA CARGO)", x: 123.5 * TILE_SIZE, y: 295.5 * TILE_SIZE, w: 1.5 * TILE_SIZE, h: 1.5 * TILE_SIZE },
            { id: "bomb_littlehaiti", name: "AMBROSIA BOMB SHOP (LAKE LEONIDA)", x: 168.5 * TILE_SIZE, y: 110.5 * TILE_SIZE, w: 1.5 * TILE_SIZE, h: 1.5 * TILE_SIZE },
            { id: "bomb_sera", name: "SERA ROCKET ORDNANCE (CAPE LEONIDA)", x: 445.0 * TILE_SIZE, y: 28.0 * TILE_SIZE, w: 1.5 * TILE_SIZE, h: 1.5 * TILE_SIZE },
            { id: "bomb_gellhorn", name: "PAWN & GUN ORDNANCE (PORT GELLHORN)", x: 74.5 * TILE_SIZE, y: 213.5 * TILE_SIZE, w: 1.5 * TILE_SIZE, h: 1.5 * TILE_SIZE }
        ];

        // --------------------------------------------------------------------
        // DOCKYARD MAGNETIC CRANES & CAR CRUSHERS
        // --------------------------------------------------------------------
        this.cranes = [
            {
                id: "crane_viceport",
                name: "VICE PORT CONTAINER CRANE",
                x: 333.2 * TILE_SIZE,
                y: 306.5 * TILE_SIZE,
                w: 2.5 * TILE_SIZE,
                h: 2.4 * TILE_SIZE,
                armAngle: 0,
                crushingVehicle: null,
                crushProgress: 0
            },
            {
                id: "crane_docks",
                name: "PORT GELLHORN MAGNETIC CRANE",
                x: mx256(29.5) * TILE_SIZE,
                y: my256(132.5) * TILE_SIZE,
                w: 2.6 * TILE_SIZE,
                h: 2.4 * TILE_SIZE,
                armAngle: 0,
                crushingVehicle: null,
                crushProgress: 0
            }
        ];

        // --------------------------------------------------------------------
        // PERSISTENT WORLD MUNICIPAL HQ BUILDINGS (1 CENTRAL BUILDING PER SERVICE FOR THE MAP)
        // --------------------------------------------------------------------
        this.emergencyStations = [
            // 1 CENTRAL VCPD POLICE PRECINCT (West South Beach / Alton Avenue Precinct Gate — ~1745px NW of Ocean Drive)
            { id: "vcpd_hq", type: "POLICE", name: "VCPD CENTRAL PRECINCT HQ", shortName: "VCPD CENTRAL HQ", x: 425.5 * TILE_SIZE, y: 266.5 * TILE_SIZE },

            // 1 CENTRAL HOSPITAL (Leonida General Hospital — ~1840px SW of Ocean Drive)
            { id: "ems_hq", type: "MEDIC", name: "LEONIDA GENERAL HOSPITAL", shortName: "LEONIDA HOSPITAL", x: 425.5 * TILE_SIZE, y: 309.5 * TILE_SIZE },

            // 1 CENTRAL VCFD FIRE STATION (VCFD Central Station — ~1300px W-SW of Ocean Drive)
            { id: "vcfd_hq", type: "FIRE", name: "VCFD CENTRAL FIRE STATION", shortName: "VCFD CENTRAL STATION", x: 425.5 * TILE_SIZE, y: 296.5 * TILE_SIZE },

            // 1 CENTRAL MUNICIPAL IMPOUND YARD (Vice Port Municipal Impound)
            { id: "tow_hq", type: "TOW", name: "VICE CITY MUNICIPAL IMPOUND", shortName: "MUNICIPAL IMPOUND", x: 333.2 * TILE_SIZE, y: 306.5 * TILE_SIZE }
        ];

        // --------------------------------------------------------------------
        // 8 GTA 1 "KILL FRENZY!" RAMPAGE TOKENS ACROSS ALL REGIONS
        // --------------------------------------------------------------------
        this.killFrenzies = [
            {
                id: "kf_oceandrive",
                title: "OCEAN DRIVE FLAME FRENZY!",
                x: mx256(218.5) * TILE_SIZE,
                y: my256(145.5) * TILE_SIZE,
                weapon: "FLAMETHROWER",
                targetKills: 5,
                timeLimit: 35,
                reward: 30000,
                cooldown: 0
            },
            {
                id: "kf_starisland",
                title: "STAR ISLAND ROCKET RAMPAGE!",
                x: mx256(173.0) * TILE_SIZE,
                y: my256(103.5) * TILE_SIZE,
                weapon: "ROCKET",
                targetKills: 6,
                timeLimit: 40,
                reward: 50000,
                cooldown: 0
            },
            {
                id: "kf_stadium",
                title: "MAMBAS STADIUM BOWL RAMPAGE!",
                x: 188.5 * TILE_SIZE,
                y: 172.5 * TILE_SIZE,
                weapon: "SHOTGUN",
                targetKills: 6,
                timeLimit: 40,
                reward: 45000,
                cooldown: 0
            },
            {
                id: "kf_sera",
                title: "SERA SPACEPORT LAUNCH PAD RAMPAGE!",
                x: mx256(228.5) * TILE_SIZE,
                y: my256(20.5) * TILE_SIZE,
                weapon: "ROCKET",
                targetKills: 5,
                timeLimit: 40,
                reward: 60000,
                cooldown: 0
            },
            {
                id: "kf_prison",
                title: "LEONIDA PENITENTIARY RIOT FRENZY!",
                x: mx256(31.5) * TILE_SIZE,
                y: my256(67.5) * TILE_SIZE,
                weapon: "SHOTGUN",
                targetKills: 6,
                timeLimit: 40,
                reward: 50000,
                cooldown: 0
            },
            {
                id: "kf_gellhorn",
                title: "PORT GELLHORN SPEEDWAY UZI RAMPAGE!",
                x: mx256(47.0) * TILE_SIZE,
                y: my256(106.0) * TILE_SIZE,
                weapon: "UZI",
                targetKills: 6,
                timeLimit: 35,
                reward: 40000,
                cooldown: 0
            },
            {
                id: "kf_vcia",
                title: "VCIA TARMAC JETLINER RAMPAGE!",
                x: mx256(62.5) * TILE_SIZE,
                y: my256(156.0) * TILE_SIZE,
                weapon: "ROCKET",
                targetKills: 5,
                timeLimit: 40,
                reward: 55000,
                cooldown: 0
            },
            {
                id: "kf_mudpark",
                title: "THRILLBILLY MUD PARK FLAME FRENZY!",
                x: mx256(58.0) * TILE_SIZE,
                y: my256(216.0) * TILE_SIZE,
                weapon: "FLAMETHROWER",
                targetKills: 5,
                timeLimit: 40,
                reward: 45000,
                cooldown: 0
            }
        ];

        this.landmarks = this.buildGta6Landmarks();

        this.initPickups();
        this.initStreetProps();
        // Kill-frenzy tokens were street pickups too: removed
        this.killFrenzies = [];
    }

    initPickups() {
        // Street bonuses were removed: everything is bought in shops (see interiors.js)
        this.pickups = [];
    }

    initStreetProps() {
        // Street crates removed: all upgrades are sold in shops
        this.crates = [];

        this.infoSigns = [
            { x: 443.5 * TILE_SIZE, y: 288.2 * TILE_SIZE, z: 2.0, text: "STATE OF LEONIDA (512x512 MEGA-MAP): VICE BEACH, MAMBAS STADIUM, SERA SPACEPORT, PENITENTIARY, SPEEDWAY & KEYS! PRESS [M] OR USE [C] TOUR!" },
            { x: mx256(218.5) * TILE_SIZE, y: my256(152.5) * TILE_SIZE, z: 2.0, text: "LUMMUS PARK & VICE BEACH: WIPE OUT ALL 7 MONKS FOR A GOURANGA! BONUS, OR CLICK ANY OF THE 16 LANDMARKS IN THE TOP-LEFT [C] WINDOW!" }
        ];

        // Atmospheric street fires in Port Gellhorn & Thrillbilly Mud Park
        this.streetFires = [
            { x: 64.8 * TILE_SIZE, y: 211.2 * TILE_SIZE, z: 2.05, size: 0.85 },
            { x: mx256(54.0) * TILE_SIZE, y: my256(216.0) * TILE_SIZE, z: 2.05, size: 0.85 }
        ];
    }

    getTileAtPixel(px, py) {
        const c = Math.floor(px / TILE_SIZE);
        const r = Math.floor(py / TILE_SIZE);
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return TILE.WATER_DEEP;
        const idx = r * this.cols + c;
        const gt = this.surfaceGround[idx];
        if (gt === GROUND_TYPE.WATER) return TILE.WATER_SHALLOW;
        if (gt === GROUND_TYPE.ROAD) return TILE.ROAD_CROSS;
        if (gt === GROUND_TYPE.BUILDING) return TILE.BUILDING;
        if (this.coastalSandMask[idx]) return TILE.SAND;
        if (gt === GROUND_TYPE.FIELD) return TILE.GRASS;
        return TILE.SIDEWALK;
    }

    isWaterAtPixel(px, py) {
        const c = Math.floor(px / TILE_SIZE);
        const r = Math.floor(py / TILE_SIZE);
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return true;
        return this.surfaceGround[r * this.cols + c] === GROUND_TYPE.WATER;
    }

    isBoatNavigableWater(px, py) {
        const c = Math.floor(px / TILE_SIZE);
        const r = Math.floor(py / TILE_SIZE);
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return true;
        const idx = r * this.cols + c;
        if (this.surfaceGround[idx] === GROUND_TYPE.WATER) return true;
        return Boolean(this.bridgeMask && this.bridgeMask[idx] > 0);
    }

    isSwimmingPoolAt(px, py) {
        const tc = px >> 6;
        const tr = py >> 6;
        if (tc < 0 || tc >= this.cols || tr < 0 || tr >= this.rows) return false;
        const instArr = (this.objectEngine && Array.isArray(this.objectEngine.instances)) ? this.objectEngine.instances : null;
        const instLen = instArr ? instArr.length : 0;
        const rpLen = Array.isArray(this.rooftopParties) ? this.rooftopParties.length : 0;
        if (!this._poolTileMask || this._poolInstCacheLen !== instLen || this._poolRpCacheLen !== rpLen) {
            this._poolInstCache = instArr ? instArr.filter((q) => q && q.pool) : [];
            this._poolInstCacheLen = instLen;
            this._poolRpCacheLen = rpLen;
            if (!this._poolTileMask || this._poolTileMask.length !== this.cols * this.rows) {
                this._poolTileMask = new Uint8Array(this.cols * this.rows);
            } else {
                this._poolTileMask.fill(0);
            }
            const mask = this._poolTileMask;
            for (let i = 0; i < this._poolInstCache.length; i++) {
                const inst = this._poolInstCache[i];
                const ic = inst.x >> 6, ir = inst.y >> 6;
                const r0 = Math.max(0, ir - 3), r1 = Math.min(this.rows - 1, ir + 3);
                const c0 = Math.max(0, ic - 3), c1 = Math.min(this.cols - 1, ic + 3);
                for (let rr = r0; rr <= r1; rr++) {
                    const rowOff = rr * this.cols;
                    for (let cc = c0; cc <= c1; cc++) mask[rowOff + cc] = 1;
                }
            }
            if (rpLen > 0) {
                for (let i = 0; i < rpLen; i++) {
                    const rp = this.rooftopParties[i];
                    const rc = rp.x >> 6, rr0 = rp.y >> 6;
                    for (let dr = -1; dr <= 1; dr++) {
                        const ry = rr0 + dr;
                        if (ry < 0 || ry >= this.rows) continue;
                        for (let dc = -1; dc <= 1; dc++) {
                            const rx = rc + dc;
                            if (rx >= 0 && rx < this.cols) mask[ry * this.cols + rx] = 1;
                        }
                    }
                }
            }
        }
        if (this._poolTileMask[tr * this.cols + tc] === 0) return false;
        if (this._poolInstCache && this._poolInstCache.length > 0) {
            const poolInsts = this._poolInstCache;
            for (let i = 0; i < poolInsts.length; i++) {
                const inst = poolInsts[i];
                if (!inst || !inst.pool) continue;
                const dx = px - inst.x;
                const dy = py - inst.y;
                if (dx * dx + dy * dy > 28900) continue; // > 170px away from house center
                const pl = inst.pool;
                const pSc = pl.scale || 0.90;
                const cosA = Math.cos(inst.ang || 0);
                const sinA = Math.sin(inst.ang || 0);
                const lx = dx * cosA + dy * sinA;
                const ly = -dx * sinA + dy * cosA;
                const wOffX = (pl.dx || 0) + 16 * pSc;
                const wOffY = pl.dy || 0;
                if (Math.abs(lx - wOffX) <= 52 * pSc && Math.abs(ly - wOffY) <= 32 * pSc) {
                    return true;
                }
            }
        }
        if (Array.isArray(this.rooftopParties)) {
            for (let i = 0; i < this.rooftopParties.length; i++) {
                const rp = this.rooftopParties[i];
                if (Math.abs(px - rp.x) <= 13 && Math.abs(py - rp.y) <= 13) {
                    return true;
                }
            }
        }
        return false;
    }

    getWaterOffshoreInfo(px, py, allowUnderBridge = false) {
        const fx = px / TILE_SIZE;
        const fy = py / TILE_SIZE;
        const bx = Math.floor(fx);
        const by = Math.floor(fy);
        if (by < 0 || by >= this.rows || bx < 0 || bx >= this.cols) {
            return { inWater: true, distBlocks: 22.0, shoreDirX: -1, shoreDirY: 0, isOpenOcean: true };
        }
        const idx = by * this.cols + bx;
        if (this.surfaceGround[idx] !== GROUND_TYPE.WATER) {
            if (allowUnderBridge && this.bridgeMask && this.bridgeMask[idx] > 0) {
                return { inWater: true, distBlocks: 1.15, shoreDirX: 0, shoreDirY: -1, isOpenOcean: false, underBridge: true };
            }
            if (this.isSwimmingPoolAt(px, py)) {
                return { inWater: true, distBlocks: 0.65, shoreDirX: 0, shoreDirY: -1, isOpenOcean: false, isPool: true };
            }
            return { inWater: false, distBlocks: 0.0, shoreDirX: 0, shoreDirY: 0, isOpenOcean: false };
        }
        let bestDistSq = 9999.0;
        let bestDx = -1.0;
        let bestDy = 0.0;
        const maxR = 22;
        for (let r = 1; r <= maxR; r++) {
            if ((r - 1) * (r - 1) >= bestDistSq) break;
            const yMin = Math.max(0, by - r);
            const yMax = Math.min(this.rows - 1, by + r);
            const xMin = Math.max(0, bx - r);
            const xMax = Math.min(this.cols - 1, bx + r);
            for (let ty = yMin; ty <= yMax; ty++) {
                const rowOff = ty * this.cols;
                const isTopOrBot = (ty === by - r || ty === by + r);
                for (let tx = xMin; tx <= xMax; tx++) {
                    if (!isTopOrBot && tx !== bx - r && tx !== bx + r) {
                        tx = Math.max(tx, bx + r - 1);
                        continue;
                    }
                    if (this.surfaceGround[rowOff + tx] !== GROUND_TYPE.WATER) {
                        const clX = Math.max(tx, Math.min(fx, tx + 1.0));
                        const clY = Math.max(ty, Math.min(fy, ty + 1.0));
                        const dx = clX - fx;
                        const dy = clY - fy;
                        const dSq = dx * dx + dy * dy;
                        if (dSq < bestDistSq) {
                            bestDistSq = dSq;
                            bestDx = (tx + 0.5) - fx;
                            bestDy = (ty + 0.5) - fy;
                        }
                    }
                }
            }
        }
        const distBlocks = bestDistSq < 9000.0 ? Math.sqrt(bestDistSq) : 22.0;
        if (bestDistSq >= 9000.0) {
            bestDx = 256.0 - fx;
            bestDy = 256.0 - fy;
        }
        const dirLen = Math.hypot(bestDx, bestDy) || 1.0;
        return {
            inWater: true,
            distBlocks,
            shoreDirX: bestDx / dirLen,
            shoreDirY: bestDy / dirLen,
            isOpenOcean: distBlocks > 11.5
        };
    }

    isRoadAtPixel(px, py, z = 2.0) {
        const c = Math.floor(px / TILE_SIZE);
        const r = Math.floor(py / TILE_SIZE);
        if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return false;
        if (this.surfaceGround && this.surfaceGround[r * this.cols + c] === GROUND_TYPE.ROAD) return true;
        const nb = this.getNavigationBlock ? this.getNavigationBlock(c, r, z) : null;
        return Boolean(nb && nb.groundType === GROUND_TYPE.ROAD && !nb.isRailway);
    }

    /* ========================================================================
       EXACT WATER LEVEL AT POSITION (GameMapManager::GetWaterLevelAtPosition2)
       Returns water height in block units (0.0 .. 5.0)
       ======================================================================== */
    getWaterLevelAtPosition2(px, py) {
        const bx = Math.max(0, Math.min(MAP_COLS - 1, Math.floor(px / TILE_SIZE)));
        const by = Math.max(0, Math.min(MAP_ROWS - 1, Math.floor(py / TILE_SIZE)));
        for (let i = MAP_LAYERS_COUNT; i > 0; --i) {
            const blockData = this.getBlockInfo(bx, by, i - 1);
            if (blockData.groundType === GROUND_TYPE.WATER) {
                return i - 1.0;
            }
        }
        return 0.0;
    }

    /* ========================================================================
       EXACT 2D DDA SEGMENT RAYCASTER (GameMapManager::TraceSegment2D)
       Traces a 2D line segment in pixel coordinates at block height `heightZ`
       against solid eGroundType_Building blocks (up to 16 DDA steps).
       ======================================================================== */
    traceSegment2D(originPxX, originPxY, destPxX, destPxY, heightZ = 2.0) {
        if (!this.cmpLoaded) {
            return { hit: false, x: destPxX, y: destPxY };
        }
        const originX = originPxX / TILE_SIZE;
        const originY = originPxY / TILE_SIZE;
        const destX = destPxX / TILE_SIZE;
        const destY = destPxY / TILE_SIZE;

        const dx = destX - originX;
        const dy = destY - originY;
        const segLen = Math.hypot(dx, dy);
        if (segLen < 1e-5) {
            return { hit: false, x: destPxX, y: destPxY };
        }

        const dirX = dx / segLen;
        const dirY = dy / segLen;
        const mapZ = Math.max(1, Math.min(MAP_LAYERS - 1, Math.floor(heightZ + 0.25)));

        let currX = Math.floor(originX);
        let currY = Math.floor(originY);
        const endX = Math.floor(destX);
        const endY = Math.floor(destY);

        const deltaDistX = Math.abs(dirX) > 1e-6 ? Math.abs(1.0 / dirX) : 1e30;
        const deltaDistY = Math.abs(dirY) > 1e-6 ? Math.abs(1.0 / dirY) : 1e30;

        let stepX, sideDistX;
        if (dirX < 0.0) {
            stepX = -1;
            sideDistX = (originX - currX) * deltaDistX;
        } else {
            stepX = 1;
            sideDistX = (currX + 1.0 - originX) * deltaDistX;
        }

        let stepY, sideDistY;
        if (dirY < 0.0) {
            stepY = -1;
            sideDistY = (originY - currY) * deltaDistY;
        } else {
            stepY = 1;
            sideDistY = (currY + 1.0 - originY) * deltaDistY;
        }

        // Check starting cell if already inside a solid building block
        const startBlk = this.getBlockInfo(currX, currY, mapZ);
        if (startBlk.groundType === GROUND_TYPE.BUILDING && startBlk.slopeType === 0) {
            return { hit: true, x: originPxX, y: originPxY, bx: currX, by: currY };
        }
        if (currX === endX && currY === endY) {
            return { hit: false, x: destPxX, y: destPxY };
        }

        // Dynamic DDA step budget scaled to segment length so long-range rays (>1,024px / >16 tiles)
        // never prematurely terminate at 16 steps and return false line-of-sight through distant buildings.
        const MAX_STEPS = Math.max(24, Math.min(96, Math.ceil(segLen * 2.2) + 4));
        let side = 0;
        for (let istep = 0; istep < MAX_STEPS; ++istep) {
            if (sideDistX < sideDistY) {
                sideDistX += deltaDistX;
                currX += stepX;
                side = 0;
            } else {
                sideDistY += deltaDistY;
                currY += stepY;
                side = 1;
            }

            if (currX < 0 || currX >= MAP_COLS || currY < 0 || currY >= MAP_ROWS) {
                return { hit: true, x: destPxX, y: destPxY, bx: currX, by: currY };
            }

            let perpWallDist;
            if (side === 0) {
                perpWallDist = (currX - originX + (1 - stepX) * 0.5) / dirX;
            } else {
                perpWallDist = (currY - originY + (1 - stepY) * 0.5) / dirY;
            }

            if (perpWallDist > segLen) {
                return { hit: false, x: destPxX, y: destPxY };
            }

            const blockData = this.getBlockInfo(currX, currY, mapZ);
            if (blockData.groundType === GROUND_TYPE.BUILDING && blockData.slopeType === 0) {
                return {
                    hit: true,
                    x: (originX + dirX * perpWallDist) * TILE_SIZE,
                    y: (originY + dirY * perpWallDist) * TILE_SIZE,
                    bx: currX,
                    by: currY
                };
            }

            if (currX === endX && currY === endY) {
                break;
            }
        }
        return { hit: false, x: destPxX, y: destPxY };
    }

    /* ========================================================================
       EXACT ON-SCREEN MAP AREA FRUSTUM (RenderView::mOnScreenMapArea)
       Computes visible map block rectangle for camera frustum (fovy = 55 deg)
       Used by TrafficManager (GenerateTrafficCars / GenerateTrafficPeds)
       ======================================================================== */
    getOnScreenMapArea(camX, camY, camZBlocks = 2.0, canvasW = 1280, canvasH = 720, extraHeightBlocks = 5.0) {
        const aspect = Math.max(0.5, canvasW / Math.max(1, canvasH));
        const tanHalfFovy = Math.tan((55.0 * Math.PI) / 360.0); // ~0.520567
        const distBlocks = Math.max(2.2, extraHeightBlocks);
        const halfH = distBlocks * tanHalfFovy + 2.6;
        const halfW = (distBlocks * tanHalfFovy) * aspect + 3.2;

        const cx = camX / TILE_SIZE;
        const cy = camY / TILE_SIZE;
        const minX = Math.max(1, Math.floor(cx - halfW));
        const maxX = Math.min(MAP_COLS - 2, Math.ceil(cx + halfW));
        const minY = Math.max(1, Math.floor(cy - halfH));
        const maxY = Math.min(MAP_ROWS - 2, Math.ceil(cy + halfH));

        return {
            x: minX,
            y: minY,
            w: Math.max(1, maxX - minX),
            h: Math.max(1, maxY - minY),
            minX,
            minY,
            maxX,
            maxY
        };
    }

    getDistrictName(px, py) {
        const c = px / TILE_SIZE;
        const r = py / TILE_SIZE;
        if (this.districts && this.districts.length > 0) {
            for (const d of this.districts) {
                if (c >= d.x && c <= d.x + d.w && r >= d.y && r <= d.y + d.h) {
                    if (this.mapStyle === "NYC") {
                        return (d.orig || d.name).toUpperCase();
                    }
                    return d.name.toUpperCase();
                }
            }
        }
        return this.mapStyle === "NYC" ? "LIBERTY CITY" : "VICE BEACH - LEONIDA";
    }

    /* ========================================================================
       SPATIAL HASH GRIDS FOR SECURITY BARRIER BOXES & FENCE SPANS (128px CELLS)
       Eliminates ~800+ full-array iterations per collision call!
       ======================================================================== */
    ensureBarrierSpatialGrids() {
        const boxList = this.securityBarrierBoxes;
        if (boxList && boxList.length > 0 && (this._barrierGridCount !== boxList.length || !this.barrierBoxGrid)) {
            const grid = new Map();
            const pad = 28;
            for (let i = 0; i < boxList.length; i++) {
                const bb = boxList[i];
                const gx0 = Math.floor((bb.minX - pad) / 128);
                const gx1 = Math.floor((bb.maxX + pad) / 128);
                const gy0 = Math.floor((bb.minY - pad) / 128);
                const gy1 = Math.floor((bb.maxY + pad) / 128);
                for (let gy = gy0; gy <= gy1; gy++) {
                    for (let gx = gx0; gx <= gx1; gx++) {
                        const key = (gx << 16) | (gy & 0xffff);
                        let cell = grid.get(key);
                        if (!cell) {
                            cell = [];
                            grid.set(key, cell);
                        }
                        cell.push(bb);
                    }
                }
            }
            this.barrierBoxGrid = grid;
            this._barrierGridCount = boxList.length;
        }

        const spanList = this.securityFenceSpans;
        if (spanList && spanList.length > 0 && (this._fenceGridCount !== spanList.length || !this.fenceSpanGrid)) {
            const grid = new Map();
            const pad = 34;
            for (let i = 0; i < spanList.length; i++) {
                const sp = spanList[i];
                const minX = Math.min(sp.xA, sp.xB);
                const maxX = Math.max(sp.xA, sp.xB);
                const minY = Math.min(sp.yA, sp.yB);
                const maxY = Math.max(sp.yA, sp.yB);
                const gx0 = Math.floor((minX - pad) / 128);
                const gx1 = Math.floor((maxX + pad) / 128);
                const gy0 = Math.floor((minY - pad) / 128);
                const gy1 = Math.floor((maxY + pad) / 128);
                for (let gy = gy0; gy <= gy1; gy++) {
                    for (let gx = gx0; gx <= gx1; gx++) {
                        const key = (gx << 16) | (gy & 0xffff);
                        let cell = grid.get(key);
                        if (!cell) {
                            cell = [];
                            grid.set(key, cell);
                        }
                        cell.push(sp);
                    }
                }
            }
            this.fenceSpanGrid = grid;
            this._fenceGridCount = spanList.length;
        }

        const evCount = (Array.isArray(this.streetEvents) ? this.streetEvents.length : 0) +
                        (Array.isArray(this.viceStreetDetails) ? this.viceStreetDetails.length : 0);
        if (evCount > 0 && (this._furnGridCount !== evCount || !this.furnitureBoxGrid)) {
            const grid = new Map();
            const pad = 28;
            const addFurnBox = (bb) => {
                const gx0 = Math.floor((bb.minX - pad) / 128);
                const gx1 = Math.floor((bb.maxX + pad) / 128);
                const gy0 = Math.floor((bb.minY - pad) / 128);
                const gy1 = Math.floor((bb.maxY + pad) / 128);
                for (let gy = gy0; gy <= gy1; gy++) {
                    for (let gx = gx0; gx <= gx1; gx++) {
                        const key = (gx << 16) | (gy & 0xffff);
                        let cell = grid.get(key);
                        if (!cell) {
                            cell = [];
                            grid.set(key, cell);
                        }
                        cell.push(bb);
                    }
                }
            };
            if (Array.isArray(this.streetEvents)) {
                for (let i = 0; i < this.streetEvents.length; i++) {
                    const ev = this.streetEvents[i];
                    if (!ev) continue;
                    if (ev.kind === "PROMENADE_BENCH") {
                        const ang = ev.angle !== undefined ? ev.angle : 0;
                        const cosA = Math.cos(ang), sinA = Math.sin(ang);
                        const cx = ev.x - cosA * 1.0, cy = ev.y - sinA * 1.0;
                        const hw = 6.5, hh = 21.0;
                        const extX = Math.abs(cosA) * hw + Math.abs(sinA) * hh;
                        const extY = Math.abs(sinA) * hw + Math.abs(cosA) * hh;
                        addFurnBox({ cx, cy, hw, hh, cosA, sinA, minX: cx - extX, maxX: cx + extX, minY: cy - extY, maxY: cy + extY, propRef: ev });
                    } else if (ev.kind === "OCEAN_DRIVE_CROWD") {
                        addFurnBox({ minX: ev.x - 8.5, maxX: ev.x + 8.5, minY: ev.y - 21.0, maxY: ev.y + 21.0, propRef: ev });
                    } else if (ev.kind === "LITTLE_CUBA_CROWD") {
                        addFurnBox({ minX: ev.x - 14.5, maxX: ev.x + 14.5, minY: ev.y - 14.5, maxY: ev.y + 14.5, propRef: ev });
                    }
                }
            }
            if (Array.isArray(this.viceStreetDetails)) {
                for (let i = 0; i < this.viceStreetDetails.length; i++) {
                    const vd = this.viceStreetDetails[i];
                    if (vd && vd.kind === "CAFE_TABLE") {
                        addFurnBox({ minX: vd.x - 8.5, maxX: vd.x + 8.5, minY: vd.y - 21.0, maxY: vd.y + 21.0, propRef: vd });
                    }
                }
            }
            this.furnitureBoxGrid = grid;
            this._furnGridCount = evCount;
        }
    }

    /* ========================================================================
       3D VOXEL BUILDING & SEAWALL / BRIDGE GUARDRAIL COLLISION SOLVER
       Checks solid building blocks AND blocks non-amphibious entities from
       crossing from roads, bridges, or sidewalks into WATER tiles.
       ======================================================================== */
    resolveCircleBuildingCollision(x, y, radius, currentZBlocks = null, isAmphibious = false, isUnderBridgeWater = false) {
        let nx = x;
        let ny = y;
        let hit = false;

        if (this.cmpLoaded) {
            const cx = Math.floor(nx / TILE_SIZE);
            const cy = Math.floor(ny / TILE_SIZE);
            const curClampedX = Math.max(0, Math.min(MAP_COLS - 1, cx));
            const curClampedY = Math.max(0, Math.min(MAP_ROWS - 1, cy));
            const curIdx = curClampedY * MAP_COLS + curClampedX;
            const curGround = this.surfaceGround[curIdx];
            const curBridge = this.bridgeMask ? this.bridgeMask[curIdx] : 0;
            const curRamp = this.bridgeRampMask ? this.bridgeRampMask[curIdx] : 0;
            const baseZ = currentZBlocks !== null
                ? Math.max(1, Math.min(MAP_LAYERS - 1, Math.floor(currentZBlocks + 0.25)))
                : (this.surfaceLayer[curIdx] || 2);

            const localX = nx - cx * TILE_SIZE;
            const localY = ny - cy * TILE_SIZE;
            const dx0 = localX <= radius + 0.5 ? -1 : 0;
            const dx1 = localX >= TILE_SIZE - radius - 0.5 ? 1 : 0;
            const dy0 = localY <= radius + 0.5 ? -1 : 0;
            const dy1 = localY >= TILE_SIZE - radius - 0.5 ? 1 : 0;

            for (let dy = dy0; dy <= dy1; dy++) {
                for (let dx = dx0; dx <= dx1; dx++) {
                    const tx = cx + dx;
                    const ty = cy + dy;
                    if (tx < 0 || tx >= MAP_COLS || ty < 0 || ty >= MAP_ROWS) continue;

                    const nbIdx = ty * MAP_COLS + tx;
                    const nbGround = this.surfaceGround[nbIdx];
                    const nbBridge = this.bridgeMask ? this.bridgeMask[nbIdx] : 0;
                    const nbRamp = this.bridgeRampMask ? this.bridgeRampMask[nbIdx] : 0;
                    const blk = this.getBlockInfo(tx, ty, baseZ);
                    const isSolidBuilding = (blk.groundType === GROUND_TYPE.BUILDING && blk.slopeType === 0);

                    let isWaterOrBridgeBarrier = false;
                    if (isUnderBridgeWater) {
                        // Boats & swimmers in the water channel underneath bridges pass freely under bridgeMask > 0,
                        // but are blocked by non-water, non-bridge land tiles (riverbanks, bridge abutments, docks)
                        if (!isAmphibious && nbGround !== GROUND_TYPE.WATER && nbBridge === 0) {
                            isWaterOrBridgeBarrier = true;
                        }
                    } else {
                        // 1) Standard water barrier for non-amphibious entities OR any entity on an asphalt ROAD tile (seawall)
                        if (nbGround === GROUND_TYPE.WATER && (!isAmphibious || curGround === GROUND_TYPE.ROAD)) {
                            isWaterOrBridgeBarrier = true;
                        }
                        // 2) Elevated Bridge & Approach Ramp Parapet Guardrails:
                        //    When on an E-W bridge/ramp (1), block N/S sides that aren't part of the bridge/ramp (and aren't an intersecting road).
                        //    When on a N-S bridge/ramp (2), block E/W sides that aren't part of the bridge/ramp (and aren't an intersecting road).
                        const isRoadToRoad = (curGround === GROUND_TYPE.ROAD && nbGround === GROUND_TYPE.ROAD);
                        const activeSpanType = curBridge || curRamp;
                        if (activeSpanType === 1) {
                            if (nbGround === GROUND_TYPE.WATER || (!isRoadToRoad && dy !== 0 && nbBridge === 0 && nbRamp === 0)) {
                                isWaterOrBridgeBarrier = true;
                            }
                        } else if (activeSpanType === 2) {
                            if (nbGround === GROUND_TYPE.WATER || (!isRoadToRoad && dx !== 0 && nbBridge === 0 && nbRamp === 0)) {
                                isWaterOrBridgeBarrier = true;
                            }
                        } else if (!isRoadToRoad) {
                            // 3) On lower ground (docks, boardwalks, beaches) next to a bridge or ramp:
                            //    block walking sideways through the concrete retaining wall of the bridge/ramp!
                            const nbSpanType = nbBridge || nbRamp;
                            if (nbSpanType === 1 && dy !== 0) {
                                isWaterOrBridgeBarrier = true;
                            } else if (nbSpanType === 2 && dx !== 0) {
                                isWaterOrBridgeBarrier = true;
                            }
                        }
                    }

                    // Solid obstacle if 3D building OR water/bridge parapet barrier
                    if (isSolidBuilding || isWaterOrBridgeBarrier) {
                        const bx = tx * TILE_SIZE;
                        const by = ty * TILE_SIZE;
                        const closestX = Math.max(bx, Math.min(nx, bx + TILE_SIZE));
                        const closestY = Math.max(by, Math.min(ny, by + TILE_SIZE));
                        const ddx = nx - closestX;
                        const ddy = ny - closestY;
                        const distSq = ddx * ddx + ddy * ddy;

                        if (distSq < radius * radius) {
                            hit = true;
                            const dist = Math.sqrt(distSq) || 0.001;
                            const overlap = radius - dist;
                            if (dist > 0.01) {
                                nx += (ddx / dist) * overlap;
                                ny += (ddy / dist) * overlap;
                            } else {
                                nx += radius;
                            }
                        }
                    }
                }
            }
        }

        if (currentZBlocks === null || currentZBlocks < 2.8) {
            this.ensureBarrierSpatialGrids();
            const cellKey = (Math.floor(nx / 128) << 16) | (Math.floor(ny / 128) & 0xffff);

            // Physical collision against Solid Security Barrier Boxes & Street Furniture (Park Benches, Bistro Tables, Domino Tables)
            const cellBoxes = this.barrierBoxGrid ? this.barrierBoxGrid.get(cellKey) : null;
            const furnBoxes = (radius >= 6 && this.furnitureBoxGrid) ? this.furnitureBoxGrid.get(cellKey) : null;
            if (cellBoxes || furnBoxes) {
                for (let pass = 0; pass < 2; pass++) {
                    for (let listIdx = 0; listIdx < 2; listIdx++) {
                        const activeList = listIdx === 0 ? cellBoxes : furnBoxes;
                        if (!activeList) continue;
                        for (let i = 0; i < activeList.length; i++) {
                            const bb = activeList[i];
                            if (bb.vehiclesOnly && radius < 11.5) continue;
                            if (bb.pedsOnly && radius >= 11.5) continue;
                            if (nx + radius < bb.minX || nx - radius > bb.maxX || ny + radius < bb.minY || ny - radius > bb.maxY) continue;

                        if (bb.cx !== undefined) {
                            const relX = nx - bb.cx;
                            const relY = ny - bb.cy;
                            const lx = relX * bb.cosA + relY * bb.sinA;
                            const ly = -relX * bb.sinA + relY * bb.cosA;
                            const clX = Math.max(-bb.hw, Math.min(lx, bb.hw));
                            const clY = Math.max(-bb.hh, Math.min(ly, bb.hh));
                            const dlx = lx - clX;
                            const dly = ly - clY;
                            const distSq = dlx * dlx + dly * dly;
                            if (distSq < radius * radius) {
                                hit = true;
                                let pushLX = 0;
                                let pushLY = 0;
                                if (distSq > 0.0001) {
                                    const dist = Math.sqrt(distSq);
                                    const overlap = radius - dist;
                                    pushLX = (dlx / dist) * overlap;
                                    pushLY = (dly / dist) * overlap;
                                } else {
                                    const dLeft = lx + bb.hw;
                                    const dRight = bb.hw - lx;
                                    const dTop = ly + bb.hh;
                                    const dBot = bb.hh - ly;
                                    const m = Math.min(dLeft, dRight, dTop, dBot);
                                    if (m === dLeft) pushLX = -(dLeft + radius);
                                    else if (m === dRight) pushLX = dRight + radius;
                                    else if (m === dTop) pushLY = -(dTop + radius);
                                    else pushLY = dBot + radius;
                                }
                                nx += pushLX * bb.cosA - pushLY * bb.sinA;
                                ny += pushLX * bb.sinA + pushLY * bb.cosA;
                            }
                        } else {
                            const clX = Math.max(bb.minX, Math.min(nx, bb.maxX));
                            const clY = Math.max(bb.minY, Math.min(ny, bb.maxY));
                            const ddx = nx - clX;
                            const ddy = ny - clY;
                            const distSq = ddx * ddx + ddy * ddy;

                            if (distSq < radius * radius) {
                                hit = true;
                                if (distSq > 0.0001) {
                                    const dist = Math.sqrt(distSq);
                                    const overlap = radius - dist;
                                    nx += (ddx / dist) * overlap;
                                    ny += (ddy / dist) * overlap;
                                } else {
                                    const dLeft = nx - bb.minX;
                                    const dRight = bb.maxX - nx;
                                    const dTop = ny - bb.minY;
                                    const dBot = bb.maxY - ny;
                                    const m = Math.min(dLeft, dRight, dTop, dBot);
                                    if (m === dLeft) nx = bb.minX - radius;
                                    else if (m === dRight) nx = bb.maxX + radius;
                                    else if (m === dTop) ny = bb.minY - radius;
                                    else ny = bb.maxY + radius;
                                }
                            }
                        }
                        }
                    }
                }
            }

            // Physical collision against 3D Perimeter Security Fences (O(1) spatial cell lookup!)
            const cellSpans = this.fenceSpanGrid ? this.fenceSpanGrid.get(cellKey) : null;
            if (cellSpans) {
                const fenceRadius = radius + 6.5;
                const fenceRadSq = fenceRadius * fenceRadius;
                for (let pass = 0; pass < 2; pass++) {
                    for (let i = 0; i < cellSpans.length; i++) {
                        const sp = cellSpans[i];
                        const minX = Math.min(sp.xA, sp.xB) - fenceRadius;
                        const maxX = Math.max(sp.xA, sp.xB) + fenceRadius;
                        const minY = Math.min(sp.yA, sp.yB) - fenceRadius;
                        const maxY = Math.max(sp.yA, sp.yB) + fenceRadius;
                        if (nx < minX || nx > maxX || ny < minY || ny > maxY) continue;

                        const vx = sp.xB - sp.xA;
                        const vy = sp.yB - sp.yA;
                        const lenSq = vx * vx + vy * vy;
                        const t = lenSq > 0.001 ? Math.max(0.0, Math.min(1.0, ((nx - sp.xA) * vx + (ny - sp.yA) * vy) / lenSq)) : 0.0;
                        const cx = sp.xA + t * vx;
                        const cy = sp.yA + t * vy;
                        const ddx = nx - cx;
                        const ddy = ny - cy;
                        const distSq = ddx * ddx + ddy * ddy;
                        if (distSq < fenceRadSq) {
                            hit = true;
                            const dist = Math.sqrt(distSq) || 0.001;
                            const overlap = fenceRadius - dist;
                            if (dist > 0.01) {
                                nx += (ddx / dist) * overlap;
                                ny += (ddy / dist) * overlap;
                            } else {
                                nx += fenceRadius;
                            }
                        }
                    }
                }
            }
        }

        // Physical collision against Solid Tree & Palm Trunks (for vehicles radius >= 11; pedestrians walk freely under canopies/bushes!)
        if (radius >= 11 && (currentZBlocks === null || currentZBlocks < 2.8)) {
            const floraCol = this.resolveCircleFloraCollision(nx, ny, radius);
            if (floraCol.hit) {
                nx = floraCol.x;
                ny = floraCol.y;
                hit = true;
            }
        }

        nx = Math.max(TILE_SIZE * 1.5, Math.min(this.width - TILE_SIZE * 1.5, nx));
        ny = Math.max(TILE_SIZE * 1.5, Math.min(this.height - TILE_SIZE * 1.5, ny));

        return { x: nx, y: ny, hit };
    }

    resolveCircleFloraCollision(x, y, radius = 8) {
        const out = this._floraColOut || (this._floraColOut = { hit: false, x: 0, y: 0 });
        if (!this.floraGrid || this.floraGrid.size === 0) {
            out.hit = false;
            out.x = x;
            out.y = y;
            return out;
        }
        const cx = Math.floor(x / TILE_SIZE);
        const cy = Math.floor(y / TILE_SIZE);
        let nx = x;
        let ny = y;
        let hit = false;

        const localX = x - cx * TILE_SIZE;
        const localY = y - cy * TILE_SIZE;
        const maxTrunkReach = radius + 16;
        const dx0 = localX <= maxTrunkReach ? -1 : 0;
        const dx1 = localX >= TILE_SIZE - maxTrunkReach ? 1 : 0;
        const dy0 = localY <= maxTrunkReach ? -1 : 0;
        const dy1 = localY >= TILE_SIZE - maxTrunkReach ? 1 : 0;

        for (let dy = dy0; dy <= dy1; dy++) {
            for (let dx = dx0; dx <= dx1; dx++) {
                const key = ((cy + dy) << 16) | ((cx + dx) & 0xffff);
                const cell = this.floraGrid.get(key);
                if (!cell) continue;
                for (let i = 0; i < cell.length; i++) {
                    const pm = cell[i];
                    // Soft ferns (fan_palm), bushes, shrubs, mangroves & reeds allow smooth 100% pass-through without snagging
                    if (
                        !pm.kind ||
                        (this.isSolidTrunkFloraKind && !this.isSolidTrunkFloraKind(pm.kind))
                    ) {
                        continue;
                    }
                    // Solid trunk collision: Royal Palm, Bald Cypress, Slash Pine, Live Oak & Banyan
                    const trunkR = Math.max(9, Math.min(14, 11 * (pm.scale || 1.0)));
                    const ex = nx - pm.x;
                    const ey = ny - pm.y;
                    const dist2 = ex * ex + ey * ey;
                    const minDist = radius + trunkR;
                    if (dist2 < minDist * minDist) {
                        if (dist2 > 0.0001) {
                            const dist = Math.sqrt(dist2);
                            const push = minDist - dist;
                            nx += (ex / dist) * push;
                            ny += (ey / dist) * push;
                        } else {
                            nx += minDist;
                        }
                        hit = true;
                    }
                }
            }
        }
        out.hit = hit;
        out.x = nx;
        out.y = ny;
        return out;
    }

    /**
     * Non-physical spawn-exclusion check for open-air animated pedestrian/biker scenes
     * (streetEvents, streetTakeovers, bikerRallies, beachParties, volleyball, gyms, camps, golfGreens).
     * Keeps vehicle spawners clear of living animations WITHOUT placing any solid OBB wall around them!
     */
    isInsideLivingEventZone(x, y, extraMargin = 32) {
        const srcSum =
            (Array.isArray(this.streetEvents) ? this.streetEvents.length : 0) +
            (Array.isArray(this.streetTakeovers) ? this.streetTakeovers.length : 0) +
            (this.industrialAndParkDetails && Array.isArray(this.industrialAndParkDetails.bikerRallies) ? this.industrialAndParkDetails.bikerRallies.length : 0) +
            (Array.isArray(this.beachParties) ? this.beachParties.length : 0) +
            (Array.isArray(this.beachVolleyballCourts) ? this.beachVolleyballCourts.length : 0) +
            (Array.isArray(this.muscleBeachGyms) ? this.muscleBeachGyms.length : 0) +
            (Array.isArray(this.wildernessCamps) ? this.wildernessCamps.length : 0) +
            (Array.isArray(this.golfGreens) ? this.golfGreens.length : 0);
        if (srcSum === 0) return false;

        if (!this._livingEventGrid || this._livingEventGridSum !== srcSum) {
            const grid = new Map();
            const addZone = (zx, zy, baseR) => {
                const pad = baseR + 64;
                const x0 = (zx - pad) >> 8;
                const x1 = (zx + pad) >> 8;
                const y0 = (zy - pad) >> 8;
                const y1 = (zy + pad) >> 8;
                const item = { x: zx, y: zy, r: baseR };
                for (let cy = y0; cy <= y1; cy++) {
                    for (let cx = x0; cx <= x1; cx++) {
                        const key = (cx << 16) | (cy & 0xffff);
                        let list = grid.get(key);
                        if (!list) {
                            list = [];
                            grid.set(key, list);
                        }
                        list.push(item);
                    }
                }
            };
            if (Array.isArray(this.streetEvents)) {
                for (let i = 0; i < this.streetEvents.length; i++) addZone(this.streetEvents[i].x, this.streetEvents[i].y, 34);
            }
            if (Array.isArray(this.streetTakeovers)) {
                for (let i = 0; i < this.streetTakeovers.length; i++) addZone(this.streetTakeovers[i].x, this.streetTakeovers[i].y, 46);
            }
            if (this.industrialAndParkDetails && Array.isArray(this.industrialAndParkDetails.bikerRallies)) {
                const brs = this.industrialAndParkDetails.bikerRallies;
                for (let i = 0; i < brs.length; i++) addZone(brs[i].x, brs[i].y, (brs[i].count || 4) * 10 + 18);
            }
            if (Array.isArray(this.beachParties)) {
                for (let i = 0; i < this.beachParties.length; i++) addZone(this.beachParties[i].x, this.beachParties[i].y, 34);
            }
            if (Array.isArray(this.beachVolleyballCourts)) {
                for (let i = 0; i < this.beachVolleyballCourts.length; i++) addZone(this.beachVolleyballCourts[i].x, this.beachVolleyballCourts[i].y, 36);
            }
            if (Array.isArray(this.muscleBeachGyms)) {
                for (let i = 0; i < this.muscleBeachGyms.length; i++) addZone(this.muscleBeachGyms[i].x, this.muscleBeachGyms[i].y, 34);
            }
            if (Array.isArray(this.wildernessCamps)) {
                for (let i = 0; i < this.wildernessCamps.length; i++) addZone(this.wildernessCamps[i].x, this.wildernessCamps[i].y, 34);
            }
            if (Array.isArray(this.golfGreens)) {
                for (let i = 0; i < this.golfGreens.length; i++) addZone(this.golfGreens[i].x, this.golfGreens[i].y, 28);
            }
            this._livingEventGrid = grid;
            this._livingEventGridSum = srcSum;
        }

        const cellKey = ((x >> 8) << 16) | ((y >> 8) & 0xffff);
        const bucket = this._livingEventGrid.get(cellKey);
        if (!bucket) return false;
        for (let i = 0; i < bucket.length; i++) {
            const z = bucket[i];
            const dx = x - z.x;
            const dy = y - z.y;
            const rad = z.r + extraMargin;
            if (dx * dx + dy * dy < rad * rad) return true;
        }
        return false;
    }
}

window.Convert = Convert;
window.TILE = TILE;
window.GROUND_TYPE = GROUND_TYPE;
window.BLOCK_FACE = BLOCK_FACE;
window.TRAFFIC_HINT = TRAFFIC_HINT;
window.TILE_SIZE = TILE_SIZE;
window.PIXELS_PER_MAP_UNIT = PIXELS_PER_MAP_UNIT;
window.METERS_PER_MAP_UNIT = METERS_PER_MAP_UNIT;
window.MAP_COLS = MAP_COLS;
window.MAP_ROWS = MAP_ROWS;
window.MAP_LAYERS = MAP_LAYERS;
window.MAP_X_256 = MAP_X_256;
window.MAP_Y_256 = MAP_Y_256;
window.mx256 = mx256;
window.my256 = my256;
window.LeonidaMap = LeonidaMap;
