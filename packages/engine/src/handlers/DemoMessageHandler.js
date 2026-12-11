/** @import { LegacyGameEventListMessage, LegacyGameEventMessage } from '../data/LegacyGameEvent.js' */
/** @import MessagePacket from '../data/MessagePacket.js' */
/** @import MessagePacketType from '../data/enums/MessagePacketType.js' */
/** @import StringTableMutationEvent from '../data/tables/string/StringTableMutationEvent.js' */

import Assert from '../core/Assert.js';
import BitReader from '../core/BitReader.js';

import Demo from '../data/Demo.js';
import LegacyGameEvent from '../data/LegacyGameEvent.js';
import LegacyGameEventDescriptor from '../data/LegacyGameEventDescriptor.js';
import Server from '../data/Server.js';
import UserCommand from '../data/UserCommand.js';
import UserCommandEvent from '../data/UserCommandEvent.js';

import Entity from '../data/entity/Entity.js';
import EntityMutationBatch from '../data/entity/EntityMutationBatch.js';
import EntityMutationEvent from '../data/entity/EntityMutationEvent.js';

import EntityOperation from '../data/enums/EntityOperation.js';
import LegacyGameEventKeyType from '../data/enums/LegacyGameEventKeyType.js';

import EntityMutationExtractor from '../extractors/EntityMutationExtractor.js';
import EntityPayloadSizeExtractor from '../extractors/EntityPayloadSizeExtractor.js';

import StringTableHandler from './StringTableHandler.js';

import SchemaRegistry from '../schema/SchemaRegistry.js';

class DemoMessageHandler {
    /**
     * @constructor
     * @param {SchemaRegistry} registry
     * @param {Demo} demo
     * @param {StringTableHandler} stringTableHandler
     * @param {((className: string) => boolean)|null} [entityClassFilter=null]
     */
    constructor(registry, demo, stringTableHandler, entityClassFilter = null) {
        Assert.isTrue(registry instanceof SchemaRegistry);
        Assert.isTrue(demo instanceof Demo);
        Assert.isTrue(stringTableHandler instanceof StringTableHandler);
        Assert.isTrue(entityClassFilter === null || typeof entityClassFilter === 'function');

        /** @private */
        this._registry = registry;
        /** @private */
        this._demo = demo;
        /** @private */
        this._stringTableHandler = stringTableHandler;
        /** @private */
        this._entityClassFilter = entityClassFilter;
    }

    /**
     * Handles a {@link MessagePacketType.NET_TICK} (ID = 4).
     *
     * @public
     * @param {MessagePacket} messagePacket
     */
    handleNetTick(messagePacket) {
        /** @type {*} */
        const message = messagePacket.data;

        if (Number.isInteger(message?.tick)) {
            this._demo.setServerTick(message.tick);
        }
    }

    /**
     * Handles a {@link MessagePacketType.SVC_SERVER_INFO} (ID = 40).
     *
     * @public
     * @param {MessagePacket} messagePacket
     */
    handleSvcServerInfo(messagePacket) {
        /** @type {*} */
        const message = messagePacket.data;

        const server = new Server(message.maxClasses, message.maxClients, message.tickInterval);

        this._demo.registerServer(server);
    }

    /**
     * Handles a {@link MessagePacketType.SVC_CREATE_STRING_TABLE} (ID = 44).
     *
     * @public
     * @param {MessagePacket} messagePacket
     * @returns {Array<StringTableMutationEvent>}
     */
    handleSvcCreateStringTable(messagePacket) {
        return this._stringTableHandler.extractCreate(messagePacket.data);
    }

    /**
     * Handles a {@link MessagePacketType.SVC_UPDATE_STRING_TABLE} (ID = 45).
     *
     * @public
     * @param {MessagePacket} messagePacket
     * @returns {Array<StringTableMutationEvent>}
     */
    handleSvcUpdateStringTable(messagePacket) {
        return this._stringTableHandler.extractUpdate(messagePacket.data);
    }

    /**
     * Handles a {@link MessagePacketType.SVC_CLEAR_ALL_STRING_TABLES} (ID = 51).
     *
     * @public
     * @returns {Array<StringTableMutationEvent>}
     */
    handleSvcClearAllStringTables() {
        return this._stringTableHandler.extractClear();
    }

    /**
     * Applies string table events to the tables and to the baselines.
     *
     * @public
     * @param {Array<StringTableMutationEvent>} events
     */
    handleStringTableEvents(events) {
        this._stringTableHandler.applyEvents(events);

        this._demo.applyStringTableEvents(events);
    }

    /**
     * Handles a {@link MessagePacketType.SVC_PACKET_ENTITIES} (ID = 55).
     *
     * @public
     * @param {MessagePacket} messagePacket
     * @param {boolean} [snapshot=false] - `true` when the packet belongs to the snapshot.
     * @param {boolean} [direct=false]
     * @returns {Array<EntityMutationEvent>|null}
     */
    handleSvcPacketEntities(messagePacket, snapshot = false, direct = false) {
        /** @type {*} */
        const message = messagePacket.data;

        if (snapshot && this._demo.getEntityCount() > 0) {
            return null;
        }

        if (message.updateBaseline) {
            throw new Error('Unhandled CSVCMsg_PacketEntities.updateBaseline === true');
        }

        if (this._demo.server === null) {
            throw new Error('CSVCMsg_PacketEntities found, but server data is missing');
        }

        if (message.updatedEntries < 0) {
            throw new Error(`Invalid CSVCMsg_PacketEntities.updatedEntries [ ${message.updatedEntries} ]`);
        }

        const bitReader = new BitReader(message.entityData);

        const entityClassFilter = this._entityClassFilter;
        const payloadSizes = entityClassFilter !== null ? createPayloadIterator(message) : null;
        /** @type {Array<EntityMutationEvent>|null} */
        const events = direct ? null : [ ];
        const extractor = new EntityMutationExtractor(bitReader);
        const alternateBaselines = createAlternateBaselineIndex(message);

        let index = -1;

        for (let i = 0; i < message.updatedEntries; i++) {
            if (bitReader.getUnreadCount() <= 0) {
                throw new Error(`Unexpected end of entityData at entry [ ${i} ] of [ ${message.updatedEntries} ]`);
            }

            index += bitReader.readUVarInt() + 1;

            const command = bitReader.readBitsAsUInt(2);

            switch (command) {
                case EntityOperation.UPDATE.id: {
                    // For older game builds. 2 PVS bits per update; low bit = no field data.
                    if (message.hasPvsVisBitsDeprecated > 0 && (bitReader.readBitsAsUInt(2) & 1) !== 0) {
                        break;
                    }

                    const entity = this._demo.getEntity(index);

                    if (entity === null) {
                        throw new Error(`Unable to find an entity with index [ ${index} ]`);
                    }

                    extractor.serializer = entity.class.serializer;

                    const allowed = entityClassFilter === null || entityClassFilter(entity.class.name);
                    const payloadBits = payloadSizes !== null ? /** @type {number} */ (payloadSizes.next().value) : null;

                    if (allowed) {
                        if (events === null) {
                            if (!entity.active) {
                                entity.activate();
                            }

                            entity.applyFromExtractor(extractor);
                        } else {
                            events.push(new EntityMutationEvent(EntityOperation.UPDATE, entity, extractor.all()));
                        }
                    } else if (payloadBits !== null) {
                        bitReader.move(payloadBits);
                    } else {
                        extractor.skip();
                    }

                    break;
                }
                case EntityOperation.LEAVE.id: {
                    const entity = this._demo.getEntity(index);

                    if (entity === null) {
                        throw new Error(`Unable to find an entity with index [ ${index} ]`);
                    }

                    if (!entity.active) {
                        throw new Error(`Unable to leave entity with index [ ${index} ] - inactive`);
                    }

                    if (events === null || (entityClassFilter !== null && !entityClassFilter(entity.class.name))) {
                        entity.deactivate();
                    } else {
                        events.push(EntityMutationEvent.createEmpty(EntityOperation.LEAVE, entity));
                    }

                    break;
                }
                case EntityOperation.CREATE.id: {
                    const classIdSizeBits = this._demo.server.classIdSizeBits;

                    const classId = bitReader.readBitsAsUInt(classIdSizeBits);
                    const serial = bitReader.readBitsAsUInt(17);

                    bitReader.readUVarInt32();

                    const clazz = this._demo.getClassById(classId);

                    if (clazz === null) {
                        throw new Error(`Class not found [ ${classId} ]`);
                    }

                    const entity = new Entity(index, serial, clazz);

                    const allowed = entityClassFilter === null || entityClassFilter(clazz.name);
                    const payloadBits = payloadSizes !== null ? /** @type {number} */ (payloadSizes.next().value) : null;

                    extractor.serializer = entity.class.serializer;

                    if (allowed) {
                        const baselineIndex = alternateBaselines !== null ? alternateBaselines.get(index) : undefined;
                        const baseline = baselineIndex === undefined ? this._demo.getClassBaseline(classId) : this._demo.getAlternateBaseline(classId, baselineIndex);

                        if (baseline === null) {
                            throw new Error(`Baseline not found [ ${baselineIndex === undefined ? classId : `${classId}:${baselineIndex}`} ]`);
                        }

                        const baselineBatch = baseline.getBatch(entity.class.serializer);

                        if (events === null) {
                            this._demo.registerEntity(entity);

                            entity.applyFromBatch(baselineBatch);
                            entity.applyFromExtractor(extractor);
                        } else {
                            const packetBatch = extractor.all();

                            events.push(new EntityMutationEvent(
                                EntityOperation.CREATE,
                                entity,
                                EntityMutationBatch.concat([ baselineBatch, packetBatch ])
                            ));
                        }
                    } else {
                        this._demo.registerEntity(entity);

                        if (payloadBits !== null) {
                            bitReader.move(payloadBits);
                        } else {
                            extractor.skip();
                        }
                    }

                    break;
                }
                case EntityOperation.DELETE.id: {
                    const entity = this._demo.getEntity(index);

                    if (entity === null) {
                        throw new Error(`Unable to find an entity with index [ ${index} ]`);
                    }

                    if (!entity.active) {
                        throw new Error(`Unable to delete entity with index [ ${index} ] - inactive`);
                    }

                    if (events === null || (entityClassFilter !== null && !entityClassFilter(entity.class.name))) {
                        this._demo.deleteEntity(index);
                    } else {
                        events.push(EntityMutationEvent.createEmpty(EntityOperation.DELETE, entity));
                    }

                    break;
                }
            }

            if (bitReader.getUnreadCount() < 0) {
                throw new Error(`Entity packet entry [ ${i} ] overran entityData buffer`);
            }
        }

        return events;
    }

    /**
     * Handles a {@link MessagePacketType.SVC_USER_COMMANDS} (ID = 76) or
     * {@link MessagePacketType.SVC_USER_COMMAND_KEYFRAME} (ID = 79).
     *
     * @public
     * @param {MessagePacket} messagePacket
     * @param {boolean} [snapshot=false] - `true` when the packet belongs to the snapshot.
     * @param {boolean} [collectEvents=true] - `true` when collecting events (more GC pressure).
     * @returns {Array<UserCommandEvent>}
     */
    handleSvcUserCommands(messagePacket, snapshot = false, collectEvents = true) {
        /** @type {*} */
        const message = messagePacket.data;
        const commandsRaw = message?.commands ?? null;
        const commandDecoder = this._registry.getUserCommandDecoder();

        if (commandsRaw === null || commandDecoder === null) {
            return [ ];
        }

        const events = [ ];
        const serverTick = this._demo.serverTick;

        for (let i = 0; i < commandsRaw.length; i++) {
            const commandRaw = commandsRaw[i];
            const slot = commandRaw.playerSlot;

            const existing = this._demo.getUserCommand(slot);

            if (snapshot) {
                if (existing !== null) {
                    continue;
                }

                const isFutureCommand = serverTick !== null && commandRaw.serverTickExecuted > serverTick + 1;

                if (isFutureCommand) {
                    continue;
                }
            }

            const isKeyframe = commandRaw.data && commandRaw.data.length > 0;
            const isDelta = commandRaw.deltaData && commandRaw.deltaData.length > 0;

            let command;
            let gap = 0;

            if (isKeyframe) {
                command = UserCommand.fromData(slot, commandRaw.cmdNumber, commandRaw.data, commandDecoder);

                this._demo.registerUserCommand(command);
            } else if (isDelta && existing !== null) {
                if (commandRaw.cmdNumber < existing.number) {
                    continue;
                }

                gap = Math.max(0, commandRaw.cmdNumber - existing.number - 1);

                existing.applyDelta(commandRaw.cmdNumber, commandRaw.deltaData);

                command = existing;
            } else {
                continue;
            }

            if (collectEvents) {
                events.push(new UserCommandEvent(command, gap, isKeyframe ? null : commandRaw.deltaData));
            }
        }

        return events;
    }

    /**
     * Handles a {@link MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT_LIST} (ID = 205).
     *
     * @public
     * @param {MessagePacket} messagePacket
     */
    handleGeSource1LegacyGameEventList(messagePacket) {
        const message = /** @type {LegacyGameEventListMessage} */ (messagePacket.data);
        const descriptors = [ ];

        for (const descriptor of message.descriptors) {
            const keys = descriptor.keys.map(key => ({
                name: key.name,
                type: LegacyGameEventKeyType.getById(key.type)
            }));

            descriptors.push(new LegacyGameEventDescriptor(descriptor.eventid, descriptor.name, keys));
        }

        this._demo.setLegacyGameEventDescriptors(descriptors);
    }

    /**
     * Handles a {@link MessagePacketType.GE_SOURCE1_LEGACY_GAME_EVENT} (ID = 207).
     *
     * @public
     * @param {MessagePacket} messagePacket
     * @returns {LegacyGameEvent|null}
     */
    handleGeSource1LegacyGameEvent(messagePacket) {
        const message = /** @type {LegacyGameEventMessage} */ (messagePacket.data);
        const descriptor = this._demo.getLegacyGameEventDescriptor(message.eventid);

        if (descriptor === null) {
            return null;
        }

        return LegacyGameEvent.fromMessage(descriptor, message);
    }
}

/**
 * Builds a payload-size iterator over the packet's `serializedEntities` index.
 *
 * @param {{ serializedEntities?: Uint8Array }} message
 * @returns {Generator<number, void, *>|null}
 */
function createPayloadIterator(message) {
    const buffer = message.serializedEntities;

    if (!buffer || buffer.length === 0) {
        return null;
    }

    return new EntityPayloadSizeExtractor(buffer).retrieve();
}

/**
 * Maps entity indices of the packet to the alternate baselines they are created from.
 *
 * @param {{ alternateBaselines?: Array<{ entityIndex: number, baselineIndex: number }> }} message
 * @returns {Map<number, number>|null}
 */
function createAlternateBaselineIndex(message) {
    const references = message.alternateBaselines ?? [ ];

    if (references.length === 0) {
        return null;
    }

    return new Map(references.map(reference => [ reference.entityIndex, reference.baselineIndex ]));
}

export default DemoMessageHandler;
