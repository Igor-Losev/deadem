/** @import StringTableType from '../data/enums/StringTableType.js' */

import Assert from '../core/Assert.js';
import Snappy from '../core/Snappy.instance.js';

import StringTable from '../data/tables/string/StringTable.js';
import StringTableEntry from '../data/tables/string/StringTableEntry.js';
import StringTableInstructions from '../data/tables/string/StringTableInstructions.js';

import StringTableEntryExtractor from '../extractors/StringTableEntryExtractor.js';

import SchemaRegistry from './SchemaRegistry.js';

/**
 * Encodes and decodes Source 2 string table payloads:
 *
 *  - `CSVCMsg_CreateStringTable`
 *  - `CSVCMsg_UpdateStringTable`
 *  - `CDemoStringTables`
 *  - raw {@link StringTable}
 *
 * based on {@link SchemaRegistry}.
 */
class StringTableCodec {
    /** @private @type {SchemaRegistry|null} */
    _registry;

    /**
     * @public
     * @constructor
     * @param {SchemaRegistry|null} [registry=null] - When omitted, entry values stay raw bytes.
     */
    constructor(registry = null) {
        Assert.isTrue(registry === null || registry instanceof SchemaRegistry, 'Invalid registry: expected an instance of SchemaRegistry or null');

        this._registry = registry;
    }

    /**
     * Encodes raw string tables into `CDemoStringTables` message fields.
     *
     * @public
     * @static
     * @param {Array<StringTable>} tables
     * @returns {{ tables: Array<{ tableName: string, tableFlags: number, items: Array<{ str: string, data?: Uint8Array }> }> }}
     */
    static encodeDemoTables(tables) {
        Assert.isTrue(Array.isArray(tables), 'Invalid tables: expected an array');

        const result = new Array(tables.length);

        for (let i = 0; i < tables.length; i++) {
            const table = tables[i];
            const entries = table.getEntries();
            const items = new Array(entries.length);

            for (let j = 0; j < entries.length; j++) {
                const entry = entries[j];

                Assert.isTrue(entry.id === j, `Unable to encode StringTable [ ${table.type.name} ]: entry [ ${j} ] is missing`);

                const value = entry.value;

                Assert.isTrue(value === null || value instanceof Uint8Array, `Unable to encode StringTable [ ${table.type.name} ]: entry [ ${j} ] is not raw bytes`);

                items[j] = value === null
                    ? { str: entry.key }
                    : { str: entry.key, data: value };
            }

            result[i] = {
                tableName: table.type.name,
                tableFlags: table.flags,
                items
            };
        }

        return { tables: result };
    }

    /**
     * Decodes a `CSVCMsg_CreateStringTable` payload into a new table and its entries.
     *
     * @public
     * @param {*} createData
     * @param {number} tableId
     * @param {StringTableType} type
     * @returns {{ table: StringTable, entries: Array<StringTableEntry> }}
     */
    decodeCreate(createData, tableId, type) {
        const instructions = new StringTableInstructions(
            createData.userDataSizeBits,
            createData.userDataFixedSize,
            createData.usingVarintBitcounts
        );

        const payload = createData.dataCompressed
            ? Snappy.decompress(createData.stringData)
            : createData.stringData;

        const table = this._createTable(tableId, type, createData.flags, instructions);
        const entries = Array.from(new StringTableEntryExtractor(payload, table, createData.numEntries).retrieve());

        return { table, entries };
    }

    /**
     * Decodes a `CDemoStringTables.table_t` payload into a new table and its entries.
     *
     * @public
     * @param {*} tableData
     * @param {number} tableId
     * @param {StringTableType} type
     * @param {number} [flags=tableData.tableFlags]
     * @param {StringTableInstructions|null} [instructions=null]
     * @returns {{ table: StringTable, entries: Array<StringTableEntry> }}
     */
    decodeDemoTable(tableData, tableId, type, flags = tableData.tableFlags, instructions = null) {
        const table = this._createTable(tableId, type, flags, instructions);
        const entries = this._decodeItems(tableData.items, table);

        return { table, entries };
    }

    /**
     * Materializes a raw table into a new typed table and its decoded entries.
     *
     * @public
     * @param {StringTable} source
     * @param {StringTableType} type
     * @returns {{ table: StringTable, entries: Array<StringTableEntry> }}
     */
    decodeRawTable(source, type) {
        Assert.isTrue(source instanceof StringTable, 'Invalid source: expected an instance of StringTable');

        const table = this._createTable(source.id, type, source.flags, source.instructions);
        const sourceEntries = source.getEntries();
        const entries = new Array(sourceEntries.length);

        for (let i = 0; i < sourceEntries.length; i++) {
            const entry = sourceEntries[i];
            const value = entry.value;

            Assert.isTrue(value === null || value instanceof Uint8Array, `Unable to decode StringTable [ ${table.type.name} ]: entry [ ${entry.id} ] is not raw bytes`);

            entries[i] = new StringTableEntry(table, entry.id, entry.key, value);
        }

        return { table, entries };
    }

    /**
     * Decodes a `CSVCMsg_UpdateStringTable` payload into entries bound to an existing table.
     *
     * @public
     * @param {*} updateData
     * @param {StringTable} table
     * @returns {Array<StringTableEntry>}
     */
    decodeUpdate(updateData, table) {
        Assert.isTrue(table instanceof StringTable, 'Invalid table: expected an instance of StringTable');

        return Array.from(new StringTableEntryExtractor(updateData.stringData, table, updateData.numChangedEntries).retrieve());
    }

    /**
     * @private
     * @param {number} id
     * @param {StringTableType} type
     * @param {number} flags
     * @param {StringTableInstructions|null} [instructions=null]
     * @returns {StringTable}
     */
    _createTable(id, type, flags, instructions = null) {
        const decoder = this._registry !== null ? this._registry.getStringTableDecoder(type) : null;

        return new StringTable(id, type, flags, instructions, decoder);
    }

    /**
     * @private
     * @param {Array<*>} items
     * @param {StringTable} table
     * @returns {Array<StringTableEntry>}
     */
    _decodeItems(items, table) {
        const entries = new Array(items.length);

        for (let i = 0; i < items.length; i++) {
            const item = items[i];

            entries[i] = new StringTableEntry(table, i, item.str, normalizeEntryData(item.data));
        }

        return entries;
    }
}

/**
 * @param {Uint8Array|null|undefined} data
 * @returns {Uint8Array|null}
 */
function normalizeEntryData(data) {
    if (!data) {
        return null;
    }

    if (ArrayBuffer.isView(data) || Array.isArray(data)) {
        return data.length > 0 ? data : null;
    }

    return data;
}

export default StringTableCodec;
