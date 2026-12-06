import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

import Assert from '../core/Assert.js';

import Workspace from '../enums/Workspace.js';

const EARLY_TICK_OFFSET = 500;

/**
 * @typedef {object} UserCommandSnapshot
 * @property {boolean} active
 * @property {number} number
 * @property {string} state
 */

/**
 * @typedef {object} DemoSnapshot
 * @property {number|null} serverTick
 * @property {Map<string, string>} stringTables
 * @property {Map<number, UserCommandSnapshot>} userCommands
 */

/**
 * @typedef {object} PlayerParityResult
 * @property {Array<number>} ticks
 * @property {Array<string>} mismatches
 */

/**
 * Verifies Parser vs Player state parity (string tables, user commands, serverTick and tick boundaries)
 * across seek checkpoints of a demo file.
 */
class PlayerParityChecker {
    /**
     * @constructor
     * @param {Workspace} workspace
     * @param {string} filePath
     */
    constructor(workspace, filePath) {
        Assert.isTrue(workspace instanceof Workspace && workspace.game, 'Invalid workspace: expected a game workspace');
        Assert.isTrue(typeof filePath === 'string' && filePath.length > 0, 'Invalid filePath: expected a non-empty string');

        /** @private */
        this._filePath = filePath;
        /** @private */
        this._workspace = workspace;
    }

    /**
     * @public
     * @returns {Promise<PlayerParityResult>}
     */
    async run() {
        Assert.isTrue(fs.existsSync(this._filePath), `Demo file not found [ ${this._filePath} ]`);

        const gamePackage = await import(pathToFileURL(this._workspace.entryFile).href);

        const playerSnapshots = await this._collectPlayerSnapshots(gamePackage);
        const parserSnapshots = await this._collectParserSnapshots(gamePackage, new Set(playerSnapshots.keys()));

        const ticks = Array.from(playerSnapshots.keys()).sort((a, b) => a - b);
        const mismatches = this._compare(ticks, parserSnapshots, playerSnapshots);

        return { ticks, mismatches };
    }

    /**
     * @private
     * @param {*} gamePackage
     * @param {Set<number>} targetTicks
     * @returns {Promise<Map<number, DemoSnapshot>>}
     */
    async _collectParserSnapshots(gamePackage, targetTicks) {
        const { DemoPacketType, InterceptorStage, Logger, MessagePacketType, Parser, ParserConfiguration } = gamePackage;

        const configuration = new ParserConfiguration({
            messagePacketTypes: getMessagePacketTypes(MessagePacketType)
        });

        const parser = new Parser(configuration, Logger.NOOP);

        /** @type {Map<number, DemoSnapshot>} */
        const snapshots = new Map();
        /** @type {Map<number, number>} */
        const keyframeCommandNumbers = new Map();

        const firstTick = Math.min(...targetTicks);

        parser.registerPreInterceptor(InterceptorStage.DEMO_PACKET, (demoPacket) => {
            if (demoPacket.type === DemoPacketType.DEM_FULL_PACKET && demoPacket.tick > firstTick) {
                keyframeCommandNumbers.clear();

                for (const command of parser.getDemo().getUserCommands()) {
                    keyframeCommandNumbers.set(command.slot, command.number);
                }
            }
        });

        parser.registerPostInterceptor(InterceptorStage.DEMO_PACKET, (demoPacket) => {
            if (targetTicks.has(demoPacket.tick)) {
                snapshots.set(demoPacket.tick, captureSnapshot(parser.getDemo(), keyframeCommandNumbers));
            }
        });

        try {
            await parser.parse(fs.createReadStream(this._filePath));
        } finally {
            await parser.dispose();
        }

        return snapshots;
    }

    /**
     * @private
     * @param {*} gamePackage
     * @returns {Promise<Map<number, DemoSnapshot>>}
     */
    async _collectPlayerSnapshots(gamePackage) {
        const { Logger, MessagePacketType, Player, PlayerConfiguration } = gamePackage;

        const configuration = new PlayerConfiguration({
            messagePacketTypes: getMessagePacketTypes(MessagePacketType)
        });

        const player = new Player(configuration, Logger.NOOP);

        /** @type {Map<number, DemoSnapshot>} */
        const snapshots = new Map();

        try {
            await player.load(fs.createReadStream(this._filePath));

            const firstTick = player.getFirstTick();
            const lastTick = player.getLastTick();

            Assert.isTrue(firstTick >= 0, `Expected non-negative firstTick, got [ ${firstTick} ]`);
            Assert.isTrue(lastTick >= firstTick, `Expected lastTick [ ${lastTick} ] >= firstTick [ ${firstTick} ]`);
            Assert.isTrue(player.getCurrentTick() === firstTick, `Expected currentTick [ ${player.getCurrentTick()} ] === firstTick [ ${firstTick} ]`);
            Assert.isTrue(await player.prevTick() === false, `Expected prevTick() at firstTick [ ${firstTick} ] to return false`);

            snapshots.set(firstTick, captureSnapshot(player.getDemo()));

            const earlyTick = firstTick + Math.min(EARLY_TICK_OFFSET, Math.floor((lastTick - firstTick) / 4));
            const middleTick = Math.floor((firstTick + lastTick) / 2);

            for (const target of [ lastTick, earlyTick, middleTick ]) {
                await player.seekToTick(target);

                snapshots.set(player.getCurrentTick(), captureSnapshot(player.getDemo()));
            }

            if (player.getCurrentTick() > firstTick) {
                const beforeTick = player.getCurrentTick();
                const retreated = await player.prevTick();

                Assert.isTrue(retreated && player.getCurrentTick() < beforeTick, `Expected prevTick() from [ ${beforeTick} ] to step back`);

                snapshots.set(player.getCurrentTick(), captureSnapshot(player.getDemo()));
            }
        } finally {
            await player.dispose();
        }

        return snapshots;
    }

    /**
     * @private
     * @param {Array<number>} ticks
     * @param {Map<number, DemoSnapshot>} parserSnapshots
     * @param {Map<number, DemoSnapshot>} playerSnapshots
     * @returns {Array<string>}
     */
    _compare(ticks, parserSnapshots, playerSnapshots) {
        const mismatches = [ ];

        for (let i = 0; i < ticks.length; i++) {
            const tick = ticks[i];
            const expected = parserSnapshots.get(tick);
            const actual = playerSnapshots.get(tick);

            if (!expected) {
                mismatches.push(`Tick [ ${tick} ]: Parser never emitted tick`);

                continue;
            }

            if (expected.serverTick !== actual.serverTick) {
                mismatches.push(`Tick [ ${tick} ]: serverTick mismatch (parser [ ${expected.serverTick} ], player [ ${actual.serverTick} ])`);
            }

            this._compareStringTables(tick, expected.stringTables, actual.stringTables, mismatches);
            this._compareUserCommands(tick, expected.userCommands, actual.userCommands, mismatches);
        }

        return mismatches;
    }

    /**
     * @private
     * @param {number} tick
     * @param {Map<string, string>} expected
     * @param {Map<string, string>} actual
     * @param {Array<string>} mismatches
     */
    _compareStringTables(tick, expected, actual, mismatches) {
        const names = new Set([ ...expected.keys(), ...actual.keys() ]);

        for (const name of names) {
            if (expected.get(name) !== actual.get(name)) {
                mismatches.push(`Tick [ ${tick} ]: string table mismatch [ ${name} ]`);
            }
        }
    }

    /**
     * @private
     * @param {number} tick
     * @param {Map<number, UserCommandSnapshot>} expected
     * @param {Map<number, UserCommandSnapshot>} actual
     * @param {Array<string>} mismatches
     */
    _compareUserCommands(tick, expected, actual, mismatches) {
        const slots = new Set([ ...expected.keys(), ...actual.keys() ]);

        for (const slot of slots) {
            const expectedCommand = expected.get(slot);
            const actualCommand = actual.get(slot);

            if (!actualCommand) {
                if (expectedCommand.active) {
                    mismatches.push(`Tick [ ${tick} ]: user command missing for slot [ ${slot} ]`);
                }

                continue;
            }

            if (!expectedCommand) {
                mismatches.push(`Tick [ ${tick} ]: unexpected user command for slot [ ${slot} ] (number [ ${actualCommand.number} ])`);

                continue;
            }

            if (expectedCommand.number !== actualCommand.number || expectedCommand.state !== actualCommand.state) {
                mismatches.push(`Tick [ ${tick} ]: user command mismatch for slot [ ${slot} ] (parser [ ${expectedCommand.number} ], player [ ${actualCommand.number} ])`);
            }
        }
    }
}

/**
 * @param {*} demo
 * @param {Map<number, number>|null} [keyframeCommandNumbers=null]
 * @returns {DemoSnapshot}
 */
function captureSnapshot(demo, keyframeCommandNumbers = null) {
    /** @type {Map<string, string>} */
    const stringTables = new Map();

    for (const table of demo.stringTableContainer.getTables()) {
        const entries = table.getEntries().map(entry => [ entry.id, entry.key, normalizeValue(entry.value) ]);

        stringTables.set(table.type.code, JSON.stringify(entries));
    }

    /** @type {Map<number, UserCommandSnapshot>} */
    const userCommands = new Map();

    for (const command of demo.getUserCommands()) {
        const active = keyframeCommandNumbers === null
            || keyframeCommandNumbers.size === 0
            || keyframeCommandNumbers.get(command.slot) !== command.number;

        userCommands.set(command.slot, {
            active,
            number: command.number,
            state: JSON.stringify(normalizeValue(command.state))
        });
    }

    return {
        serverTick: demo.serverTick,
        stringTables,
        userCommands
    };
}

/**
 * @param {*} messagePacketType
 * @returns {Array<*>}
 */
function getMessagePacketTypes(messagePacketType) {
    return [
        messagePacketType.SVC_USER_COMMANDS,
        messagePacketType.SVC_USER_COMMAND_KEYFRAME
    ];
}

/**
 * Normalizes decoded proto values into a deterministic JSON-serializable shape,
 * reading prototype defaults so own vs inherited defaults compare equal.
 *
 * @param {*} value
 * @returns {*}
 */
function normalizeValue(value) {
    if (value === null || value === undefined) {
        return null;
    }

    if (typeof value === 'bigint') {
        return `${value}n`;
    }

    if (typeof value !== 'object') {
        return value;
    }

    if (value instanceof Uint8Array) {
        return Buffer.from(value.buffer, value.byteOffset, value.byteLength).toString('base64');
    }

    if (Array.isArray(value)) {
        return value.map(normalizeValue);
    }

    const keys = [ ];

    for (const key in value) {
        if (value[key] !== undefined && typeof value[key] !== 'function') {
            keys.push(key);
        }
    }

    keys.sort();

    /** @type {Record<string, *>} */
    const normalized = { };

    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];

        normalized[key] = normalizeValue(value[key]);
    }

    return normalized;
}

export default PlayerParityChecker;
