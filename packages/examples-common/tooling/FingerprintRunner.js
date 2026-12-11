/** @import { Demo, Logger as LoggerType, Parser, ParserConfiguration as ParserConfigurationType } from '@deademx/engine' */
/** @import { FingerprintState } from './FingerprintHasher.js' */

import fs from 'node:fs';
import { inspect } from 'node:util';

import { InterceptorStage, Logger, ParserConfiguration } from '@deademx/engine';

import Assert from '../core/Assert.js';
import DemoFile from '../demos/DemoFile.js';
import DemoProvider from '../demos/DemoProvider.js';
import FingerprintComparator from './FingerprintComparator.js';
import FingerprintHasher from './FingerprintHasher.js';

const INSPECT_OPTIONS = { breakLength: Infinity, compact: true, depth: null, maxArrayLength: null, maxStringLength: null, sorted: true };

/**
 * Checks that a change in the parser does not change what it reads from a demo.
 */
class FingerprintRunner {
    /** @private @type {Array<string>} */
    _classNames;

    /** @private @type {DemoFile} */
    _demoFile;

    /** @private @type {FingerprintHasher} */
    _hasher = new FingerprintHasher();

    /** @private @type {ParserClass} */
    _Parser;

    /** @private @type {number} */
    _windowTicks;

    /**
     * @public
     * @constructor
     * @param {ParserClass} Parser
     * @param {DemoFile} demoFile
     * @param {Array<string>} classNames - Entity classes of the pass with a filter.
     * @param {number} windowTicks - How often the state is hashed.
     */
    constructor(Parser, demoFile, classNames, windowTicks) {
        Assert.isTrue(typeof Parser === 'function', 'Invalid Parser: expected a constructor');
        Assert.isTrue(demoFile instanceof DemoFile, 'Invalid demoFile: expected an instance of DemoFile');
        Assert.isTrue(Array.isArray(classNames) && classNames.length > 0, 'Invalid classNames: expected a non-empty array');
        Assert.isTrue(Number.isInteger(windowTicks) && windowTicks > 0, 'Invalid windowTicks: expected a positive integer');

        this._classNames = classNames;
        this._demoFile = demoFile;
        this._Parser = Parser;
        this._windowTicks = windowTicks;
    }

    /**
     * Parses the demo three times: plainly, with interceptors and with a class filter. The state must be the same.
     * - `--save=<file>` saves the fingerprint.
     * - `--compare=<file>` compares the fingerprint with a saved one.
     * - `--dump=<tick>` only prints the state at the end of the tick.
     *
     * @public
     * @returns {Promise<void>}
     */
    async run() {
        const dumpTick = getArgument('dump');

        if (dumpTick !== null) {
            process.stdout.write(await this._dump(Number(dumpTick)));

            return;
        }

        const plain = await this._capture(ParserConfiguration.DEFAULT, false);
        const intercepted = await this._capture(ParserConfiguration.DEFAULT, true);
        const filtered = await this._capture(new ParserConfiguration({ entityClasses: this._classNames }), false);

        this._verify('interceptors', FingerprintComparator.compare(plain, intercepted));
        this._verify('filter', FingerprintComparator.compare(plain, filtered, this._classNames));

        const comparePath = getArgument('compare');
        const savePath = getArgument('save');

        if (comparePath !== null) {
            this._verify(comparePath, FingerprintComparator.compare(JSON.parse(fs.readFileSync(comparePath, 'utf8')), intercepted));
        }

        if (savePath !== null) {
            fs.writeFileSync(savePath, JSON.stringify(intercepted, null, 2));
        }
    }

    /**
     * @private
     * @param {ParserConfigurationType} configuration
     * @param {boolean} intercepted - Entity interceptors switch the parser to another way of reading entities.
     * @returns {Promise<Array<FingerprintWindow>>}
     */
    async _capture(configuration, intercepted) {
        const parser = new this._Parser(configuration, Logger.NOOP);

        /** @type {Array<FingerprintWindow>} */
        const windows = [ ];

        let events = 0;
        let messages = 0;
        let tick = -1;
        let windowTick = this._windowTicks;

        const closeWindow = () => {
            windows.push({
                tick,
                events: intercepted ? events : null,
                messages: intercepted ? messages : null,
                ...this._hasher.hashDemo(parser.getDemo())
            });

            windowTick = tick + this._windowTicks;
        };

        if (intercepted) {
            parser.registerPostInterceptor(InterceptorStage.ENTITY_PACKET, (demoPacket, messagePacket, entityEvents) => {
                for (let i = 0; i < entityEvents.length; i++) {
                    events = this._hasher.mix(events, this._hasher.hashEntityEvent(entityEvents[i]));
                }
            });

            parser.registerPostInterceptor(InterceptorStage.MESSAGE_PACKET, (demoPacket, messagePacket) => {
                messages = this._hasher.mix(messages, this._hasher.hashMessage(messagePacket));
            });
        }

        parser.registerPreInterceptor(InterceptorStage.DEMO_PACKET, (demoPacket) => {
            if (demoPacket.tick !== tick && tick >= windowTick) {
                closeWindow();
            }

            tick = demoPacket.tick;
        });

        await parser.parse(await DemoProvider.resolve(this._demoFile));

        closeWindow();

        await parser.dispose();

        return windows;
    }

    /**
     * @private
     * @param {number} tick
     * @returns {Promise<string>}
     */
    async _dump(tick) {
        const parser = new this._Parser(ParserConfiguration.DEFAULT, Logger.NOOP);

        /** @type {string|null} */
        let dump = null;

        parser.registerPreInterceptor(InterceptorStage.DEMO_PACKET, (demoPacket) => {
            if (dump === null && demoPacket.tick > tick) {
                dump = this._formatDemo(parser.getDemo());

                parser.abort();
            }
        });

        await parser.parse(await DemoProvider.resolve(this._demoFile));

        dump ??= this._formatDemo(parser.getDemo());

        await parser.dispose();

        return dump;
    }

    /**
     * @private
     * @param {Demo} demo
     * @returns {string}
     */
    _formatDemo(demo) {
        const lines = [ ];

        for (const entity of demo.getEntities().sort((left, right) => left.index - right.index)) {
            const { active, class: { name }, index, serial } = entity;

            lines.push(`entity ${index} ${name} ${inspect({ active, serial })}`);
            lines.push(...Array.from(entity.fieldEntries(), ([ field, value ]) => `  ${field} ${inspect(value, INSPECT_OPTIONS)}`).sort());
        }

        for (const table of demo.stringTableContainer.getTables()) {
            lines.push(`table ${table.type.name}`);
            lines.push(...table.getEntries().map(({ id, key, value }) => `  ${id} ${key} ${inspect(value, INSPECT_OPTIONS)}`));
        }

        for (const { number, slot, state } of demo.getUserCommands()) {
            lines.push(`command ${slot} ${number} ${inspect(state, INSPECT_OPTIONS)}`);
        }

        return `${lines.join('\n')}\n`;
    }

    /**
     * @private
     * @param {string} name
     * @param {string|null} difference
     */
    _verify(name, difference) {
        if (difference === null) {
            console.log(`[ ${name} ]: OK`);
        } else {
            console.error(`[ ${name} ]: ${difference}`);

            process.exitCode = 1;
        }
    }
}

/**
 * @param {string} name
 * @returns {string|null}
 */
function getArgument(name) {
    const prefix = `--${name}=`;

    return process.argv.find(argument => argument.startsWith(prefix))?.slice(prefix.length) ?? null;
}

/**
 * @typedef {new (configuration?: ParserConfigurationType, logger?: LoggerType) => Parser} ParserClass
 * @typedef {FingerprintState & { events: number|null, messages: number|null, tick: number }} FingerprintWindow
 */

export default FingerprintRunner;
