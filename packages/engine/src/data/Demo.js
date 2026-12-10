/** @import LegacyGameEventDescriptor from './LegacyGameEventDescriptor.js' */
/** @import StringTable from './tables/string/StringTable.js' */
/** @import StringTableEntry from './tables/string/StringTableEntry.js' */
/** @import StringTableMutationEvent from './tables/string/StringTableMutationEvent.js' */

import Assert from '../core/Assert.js';

import Class from './Class.js';
import ClassBaseline from './ClassBaseline.js';
import Server from './Server.js';
import UserCommand from './UserCommand.js';

import Entity from './entity/Entity.js';

import StringTableOperation from './enums/StringTableOperation.js';
import StringTableType from './enums/StringTableType.js';

import Serializer from './fields/Serializer.js';
import SerializerKey from './fields/SerializerKey.js';

import StringTableContainer from './tables/string/StringTableContainer.js';

class Demo {
    /**
     * @public
     * @constructor
     */
    constructor() {
        /** @private @type {Map<number, Map<number, ClassBaseline>>} */
        this._alternateBaselines = new Map();

        /** @private @type {Map<number, ClassBaseline>} */
        this._classBaselines = new Map();

        /** @private @type {{ byId: Map<number, Class>, byName: Map<string, Class> }} */
        this._classes = {
            byId: new Map(),
            byName: new Map()
        };

        /** @private @type {{ byIndex: Array<Entity|undefined>, byClassName: Map<string, Set<Entity>>, count: number }} */
        this._entities = {
            byIndex: [ ],
            byClassName: new Map(),
            count: 0
        };

        /** @private @type {Map<number, LegacyGameEventDescriptor>} */
        this._legacyGameEventDescriptors = new Map();

        /** @private @type {Map<string, Serializer>} */
        this._serializers = new Map();

        /** @private @type {Server|null} */
        this._server = null;

        /** @private @type {number|null} */
        this._serverTick = null;

        /** @private */
        this._stringTableContainer = new StringTableContainer();

        /** @private */
        this._userCommands = new Map();
    }

    /**
     * @public
     * @returns {Server|null}
     */
    get server() {
        return this._server;
    }

    /**
     * Latest server simulation tick from `NET_TICK`, or `null` before the first tick message.
     *
     * @public
     * @returns {number|null}
     */
    get serverTick() {
        return this._serverTick;
    }

    /**
     * @public
     * @returns {StringTableContainer}
     */
    get stringTableContainer() {
        return this._stringTableContainer;
    }

    /**
     * @internal
     * @public
     * @param {Array<StringTableMutationEvent>} events
     */
    applyStringTableEvents(events) {
        for (let i = 0; i < events.length; i++) {
            const event = events[i];

            if (event.operation === StringTableOperation.REMOVE) {
                this._handleTableRemoved(event.table);
            } else {
                this._handleTableChanged(event.table, event.entries);
            }
        }
    }

    /**
     * @internal
     * @public
     * @param {number} index
     * @returns {Entity|null}
     */
    deleteEntity(index) {
        Assert.isTrue(Number.isInteger(index));

        const entity = this._entities.byIndex[index];

        if (entity === undefined) {
            return null;
        }

        this._entities.byIndex[index] = undefined;
        this._entities.count--;

        this._removeEntityFromClassIndex(entity);

        return entity;
    }

    /**
     * @internal
     * @public
     * @param {number} slot
     * @returns {UserCommand|null}
     */
    deleteUserCommand(slot) {
        Assert.isTrue(Number.isInteger(slot));

        const command = this._userCommands.get(slot) || null;

        this._userCommands.delete(slot);

        return command;
    }

    /**
     * @public
     * @param {number} classId
     * @param {number} index
     * @returns {ClassBaseline|null}
     */
    getAlternateBaseline(classId, index) {
        Assert.isTrue(Number.isInteger(classId));
        Assert.isTrue(Number.isInteger(index));

        return this._alternateBaselines.get(classId)?.get(index) || null;
    }

    /**
     * @public
     * @param {number} id
     * @returns {ClassBaseline|null}
     */
    getClassBaseline(id) {
        Assert.isTrue(Number.isInteger(id));

        return this._classBaselines.get(id) || null;
    }

    /**
     * @public
     * @param {number} id
     * @returns {Class|null}
     */
    getClassById(id) {
        Assert.isTrue(Number.isInteger(id));

        return this._classes.byId.get(id) || null;
    }

    /**
     * @public
     * @param {string} name
     * @returns {Class|null}
     */
    getClassByName(name) {
        Assert.isTrue(typeof name === 'string' && name.length > 0);

        return this._classes.byName.get(name) || null;
    }

    /**
     * @public
     * @returns {Array<Class>}
     */
    getClasses() {
        return Array.from(this._classes.byId.values());
    }

    /**
     * @public
     * @returns {IterableIterator<Class>}
     */
    getClassIterator() {
        return this._classes.byId.values();
    }

    /**
     * @public
     * @returns {Array<Entity>}
     */
    getEntities() {
        return Array.from(this.getEntityIterator());
    }

    /**
     * @public
     * @returns {number}
     */
    getEntityCount() {
        return this._entities.count;
    }

    /**
     * @public
     * @param {string} className
     * @returns {Array<Entity>}
     */
    getEntitiesByClassName(className) {
        const entities = this._entities.byClassName.get(className) || EMPTY_ENTITY_SET;

        return Array.from(entities.values());
    }

    /**
     * @public
     * @param {string} className
     * @returns {IterableIterator<Entity>}
     */
    getEntitiesByClassNameIterator(className) {
        const entities = this._entities.byClassName.get(className) || EMPTY_ENTITY_SET;

        return entities.values();
    }

    /**
     * @public
     * @param {number} index
     * @returns {Entity|null}
     */
    getEntity(index) {
        Assert.isTrue(Number.isInteger(index));

        return this._entities.byIndex[index] || null;
    }

    /**
     * @public
     * @param {number} handle
     * @returns {Entity|null}
     */
    getEntityByHandle(handle) {
        Assert.isTrue(Number.isInteger(handle));

        const entity = this._entities.byIndex[handle & Entity.INDEX_MASK] || null;

        if (entity === null || entity.handle !== handle) {
            return null;
        }

        return entity;
    }

    /**
     * Iterates live entities in ascending index order, skipping freed slots.
     *
     * @public
     * @returns {IterableIterator<Entity>}
     */
    * getEntityIterator() {
        const byIndex = this._entities.byIndex;

        for (let i = 0; i < byIndex.length; i++) {
            const entity = byIndex[i];

            if (entity !== undefined) {
                yield entity;
            }
        }
    }

    /**
     * @public
     * @param {number} id
     * @returns {LegacyGameEventDescriptor|null}
     */
    getLegacyGameEventDescriptor(id) {
        Assert.isTrue(Number.isInteger(id));

        return this._legacyGameEventDescriptors.get(id) || null;
    }

    /**
     * @public
     * @returns {Array<LegacyGameEventDescriptor>}
     */
    getLegacyGameEventDescriptors() {
        return Array.from(this._legacyGameEventDescriptors.values());
    }

    /**
     * @internal
     * @public
     * @param {SerializerKey} key
     * @returns {Serializer|null}
     */
    getSerializerByKey(key) {
        Assert.isTrue(key instanceof SerializerKey);

        return this._serializers.get(key.toString()) || null;
    }

    /**
     * @public
     * @returns {{ classBaselines: number, classes: number, entities: number, serializers: number }}
     */
    getStats() {
        return {
            classBaselines: this._classBaselines.size,
            classes: this._classes.byId.size,
            entities: this._entities.count,
            serializers: this._serializers.size
        };
    }

    /**
     * @public
     * @param {number} slot
     * @returns {UserCommand|null}
     */
    getUserCommand(slot) {
        Assert.isTrue(Number.isInteger(slot));

        return this._userCommands.get(slot) || null;
    }

    /**
     * @public
     * @returns {Array<UserCommand>}
     */
    getUserCommands() {
        return Array.from(this._userCommands.values()).sort((left, right) => left.slot - right.slot);
    }

    /**
     * @internal
     * @public
     * @param {Class} clazz
     */
    registerClass(clazz) {
        Assert.isTrue(clazz instanceof Class);

        this._classes.byId.set(clazz.id, clazz);
        this._classes.byName.set(clazz.name, clazz);
    }

    /**
     * @internal
     * @public
     * @param {Entity} entity
     */
    registerEntity(entity) {
        Assert.isTrue(entity instanceof Entity);

        const previous = this._entities.byIndex[entity.index] ?? null;

        if (previous !== null) {
            this._removeEntityFromClassIndex(previous);
        } else {
            this._entities.count++;
        }

        this._entities.byIndex[entity.index] = entity;
        this._addEntityToClassIndex(entity);
    }

    /**
     * @internal
     * @public
     * @param {Serializer} serializer
     */
    registerSerializer(serializer) {
        Assert.isTrue(serializer instanceof Serializer);

        this._serializers.set(serializer.key.toString(), serializer);
    }

    /**
     * @internal
     * @public
     * @param {Server} server
     */
    registerServer(server) {
        Assert.isTrue(server instanceof Server);

        this._server = server;
    }

    /**
     * @internal
     * @public
     * @param {UserCommand} command
     */
    registerUserCommand(command) {
        Assert.isTrue(command instanceof UserCommand);

        this._userCommands.set(command.slot, command);
    }

    /**
     * Resets all state to its initial values.
     *
     * @internal
     * @public
     */
    reset() {
        this._alternateBaselines.clear();
        this._classBaselines.clear();
        this._classes.byId.clear();
        this._classes.byName.clear();
        this._entities.byClassName.clear();
        this._entities.byIndex.length = 0;
        this._entities.count = 0;
        this._legacyGameEventDescriptors.clear();
        this._serializers.clear();
        this._server = null;
        this._serverTick = null;
        this._stringTableContainer.clear();
        this._userCommands.clear();
    }

    /**
     * @internal
     * @public
     * @param {Array<LegacyGameEventDescriptor>} descriptors
     */
    setLegacyGameEventDescriptors(descriptors) {
        this._legacyGameEventDescriptors.clear();

        for (const descriptor of descriptors) {
            this._legacyGameEventDescriptors.set(descriptor.id, descriptor);
        }
    }

    /**
     * @internal
     * @public
     * @param {number} tick
     */
    setServerTick(tick) {
        Assert.isTrue(Number.isInteger(tick), 'Invalid tick: expected an integer');

        this._serverTick = tick;
    }

    /**
     * @private
     * @param {Entity} entity
     */
    _addEntityToClassIndex(entity) {
        let entities = this._entities.byClassName.get(entity.class.name) || null;

        if (entities === null) {
            entities = new Set();

            this._entities.byClassName.set(entity.class.name, entities);
        }

        entities.add(entity);
    }

    /**
     * @protected
     * @param {StringTable} stringTable
     * @param {Array<StringTableEntry>} entries — the affected entries only
     */
    _handleTableChanged(stringTable, entries) {
        switch (stringTable.type) {
            case StringTableType.INSTANCE_BASE_LINE: {
                entries.forEach((entry) => {
                    const value = entry.value;

                    Assert.isTrue(value === null || value instanceof Uint8Array);

                    const alternate = ALTERNATE_BASELINE_KEY.exec(entry.key);

                    if (alternate !== null) {
                        this._registerAlternateBaseline(Number(alternate[1]), Number(alternate[2]), value);

                        return;
                    }

                    const classId = parseInt(entry.key);

                    if (Number.isNaN(classId)) {
                        throw new Error(`Unexpected classId [ ${entry.key} ] for table [ ${stringTable.type.code} ]`);
                    }

                    this._registerClassBaseline(classId, value);
                });

                break;
            }
            default: {
                break;
            }
        }
    }

    /**
     * @protected
     * @param {StringTable} stringTable
     */
    _handleTableRemoved(stringTable) {
        switch (stringTable.type) {
            case StringTableType.INSTANCE_BASE_LINE: {
                this._alternateBaselines.clear();
                this._classBaselines.clear();

                break;
            }
            default: {
                break;
            }
        }
    }

    /**
     * @protected
     * @param {number} classId
     * @param {number} index
     * @param {Uint8Array|null} raw
     */
    _registerAlternateBaseline(classId, index, raw) {
        let baselines = this._alternateBaselines.get(classId) || null;

        if (baselines === null) {
            baselines = new Map();

            this._alternateBaselines.set(classId, baselines);
        }

        const incoming = new ClassBaseline(classId, raw);
        const existing = baselines.get(index) || null;

        if (existing !== null && existing.compare(incoming)) {
            return;
        }

        baselines.set(index, incoming);
    }

    /**
     * @protected
     * @param {number} classId
     * @param {Uint8Array|null} raw
     */
    _registerClassBaseline(classId, raw) {
        const incoming = new ClassBaseline(classId, raw);
        const existing = this._classBaselines.get(classId) || null;

        if (existing !== null && existing.compare(incoming)) {
            return;
        }

        this._classBaselines.set(classId, incoming);
    }

    /**
     * @private
     * @param {Entity} entity
     */
    _removeEntityFromClassIndex(entity) {
        const entities = this._entities.byClassName.get(entity.class.name) || null;

        if (entities === null) {
            return;
        }

        entities.delete(entity);

        if (entities.size === 0) {
            this._entities.byClassName.delete(entity.class.name);
        }
    }
}

const EMPTY_ENTITY_SET = new Set();

const ALTERNATE_BASELINE_KEY = /^(\d+):(\d+)$/;

export default Demo;
