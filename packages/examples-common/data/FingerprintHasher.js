/** @import { Demo, EntityMutationEvent, MessagePacket } from '@deademx/engine' */

const STRING_CACHE_LIMIT = 1_000_000;

/**
 * Turns parsed values into 32-bit hashes.
 */
class FingerprintHasher {
    /** @private @type {BigInt64Array} */
    _bigInt64;

    /** @private @type {Float64Array} */
    _float64;

    /** @private @type {Map<string, number>} */
    _stringHashes;

    /** @private @type {Uint32Array} */
    _uint32;

    /**
     * @public
     * @constructor
     */
    constructor() {
        const buffer = new ArrayBuffer(8);

        this._bigInt64 = new BigInt64Array(buffer);
        this._float64 = new Float64Array(buffer);
        this._stringHashes = new Map();
        this._uint32 = new Uint32Array(buffer);
    }

    /**
     * @public
     * @param {Demo} demo
     * @returns {FingerprintState}
     */
    hashDemo(demo) {
        /** @type {Map<string, number>} */
        const classSums = new Map();

        for (const entity of demo.getEntityIterator()) {
            const className = entity.class.name;
            const entityKey = this.mix(this.mix(this.mix(entity.index, entity.serial), this.hashString(className)), this.hashValue(entity.active));

            let entitySum = entityKey;

            for (const [ name, value ] of entity.fieldEntries()) {
                entitySum = (entitySum + this.mix(this.mix(entityKey, this.hashString(name)), this.hashValue(value))) >>> 0;
            }

            classSums.set(className, ((classSums.get(className) ?? 0) + entitySum) >>> 0);
        }

        let stringTablesSum = 0;

        for (const table of demo.stringTableContainer.getTables()) {
            const tableKey = this.mix(table.id, this.hashString(table.type.name));

            stringTablesSum = (stringTablesSum + tableKey) >>> 0;

            for (const entry of table.getEntries()) {
                const entryHash = this.mix(this.mix(tableKey, entry.id), this.mix(this.hashString(entry.key), this.hashValue(entry.value)));

                stringTablesSum = (stringTablesSum + entryHash) >>> 0;
            }
        }

        let userCommandsSum = 0;

        for (const command of demo.getUserCommands()) {
            const commandHash = this.mix(this.mix(command.slot, command.number), this.hashValue(command.state));

            userCommandsSum = (userCommandsSum + commandHash) >>> 0;
        }

        return { stringTables: stringTablesSum, userCommands: userCommandsSum, classes: Object.fromEntries(Array.from(classSums).sort()) };
    }

    /**
     * @public
     * @param {EntityMutationEvent} event
     * @returns {number}
     */
    hashEntityEvent(event) {
        const entity = event.entity;
        const serializer = entity.class.serializer;
        const batch = event.batch;
        const entityKey = this.mix(
            this.mix(this.mix(entity.index, entity.serial), this.hashString(entity.class.name)),
            this.hashString(event.operation.code)
        );

        let sum = entityKey;

        for (let i = 0; i < batch.ids.length; i++) {
            const fieldName = serializer.getNameForFieldPathId(batch.ids[i]);

            sum = (sum + this.mix(this.mix(entityKey, this.hashString(fieldName)), this.hashValue(batch.values[i]))) >>> 0;
        }

        return sum;
    }

    /**
     * @public
     * @param {MessagePacket} messagePacket
     * @returns {number}
     */
    hashMessage(messagePacket) {
        return this.mix(this.hashString(messagePacket.type.code), this.hashValue(messagePacket.data));
    }

    /**
     * @public
     * @param {string} text
     * @returns {number}
     */
    hashString(text) {
        let hash = this._stringHashes.get(text);

        if (hash === undefined) {
            hash = 0x811c9dc5;

            for (let i = 0; i < text.length; i++) {
                hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
            }

            hash >>>= 0;

            if (this._stringHashes.size < STRING_CACHE_LIMIT) {
                this._stringHashes.set(text, hash);
            }
        }

        return hash;
    }

    /**
     * @public
     * @param {unknown} value
     * @returns {number}
     */
    hashValue(value) {
        switch (typeof value) {
            case 'number': {
                if (Number.isNaN(value)) {
                    return this.mix(1, 0x7ff80000);
                }

                this._float64[0] = value;

                return this.mix(this.mix(2, this._uint32[0]), this._uint32[1]);
            }
            case 'boolean':
                return value ? 3 : 4;
            case 'string':
                return this.mix(5, this.hashString(value));
            case 'bigint': {
                this._bigInt64[0] = value;

                return this.mix(this.mix(value < 0n ? 12 : 6, this._uint32[0]), this._uint32[1]);
            }
            case 'undefined':
                return 7;
            default: {
                if (value === null) {
                    return 8;
                }

                if (value instanceof Uint8Array) {
                    let hash = 0x811c9dc5;

                    for (let i = 0; i < value.length; i++) {
                        hash = Math.imul(hash ^ value[i], 0x01000193);
                    }

                    return this.mix(this.mix(9, value.length), hash >>> 0);
                }

                if (Array.isArray(value) || ArrayBuffer.isView(value)) {
                    const list = /** @type {Array<unknown>|Float32Array|Int32Array|Uint32Array} */ (value);

                    let hash = this.mix(Array.isArray(value) ? 10 : 9, list.length);

                    for (let i = 0; i < list.length; i++) {
                        hash = this.mix(hash, this.hashValue(list[i]));
                    }

                    return hash;
                }

                const record = /** @type {Record<string, unknown>} */ (value);
                const keys = Object.keys(record).sort();

                let hash = this.mix(11, keys.length);

                for (let i = 0; i < keys.length; i++) {
                    const key = keys[i];

                    hash = this.mix(this.mix(hash, this.hashString(key)), this.hashValue(record[key]));
                }

                return hash;
            }
        }
    }

    /**
     * Adds the value to the hash. The order matters: `mix(a, b)` differs from `mix(b, a)`.
     *
     * @public
     * @param {number} hash
     * @param {number} value
     * @returns {number}
     */
    mix(hash, value) {
        let mixed = Math.imul(hash, 0x9e3779b1) ^ value;

        mixed ^= mixed >>> 15;

        return Math.imul(mixed, 0x85ebca6b) >>> 0;
    }
}

/**
 * @typedef {{ classes: Record<string, number>, stringTables: number, userCommands: number }} FingerprintState
 */

export default FingerprintHasher;
