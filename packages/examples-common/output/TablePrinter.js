import Assert from '../core/Assert.js';

const NUMBER_PATTERN = /^-?\d/;

class TablePrinter {
    /**
     * @param {Array<string>} columns
     */
    constructor(columns) {
        Assert.isTrue(Array.isArray(columns) && columns.length > 0, 'Invalid columns: expected a non-empty array');

        this._columns = columns;
        this._rows = [ ];
    }

    /**
     * @param {Array<string|number>} values
     */
    addRow(values) {
        Assert.isTrue(values.length === this._columns.length, `Invalid values: expected [ ${this._columns.length} ] values`);

        this._rows.push(values.map(value => String(value)));
    }

    print() {
        const widths = this._columns.map((column, index) => Math.max(column.length, ...this._rows.map(row => row[index].length)));
        const numeric = this._columns.map((column, index) => this._rows.every(row => NUMBER_PATTERN.test(row[index])));

        console.log(this._formatRow(this._columns, widths, numeric));

        for (const row of this._rows) {
            console.log(this._formatRow(row, widths, numeric));
        }
    }

    /**
     * @private
     * @param {Array<string>} values
     * @param {Array<number>} widths
     * @param {Array<boolean>} numeric
     * @returns {string}
     */
    _formatRow(values, widths, numeric) {
        return values.map((value, index) => numeric[index] ? value.padStart(widths[index]) : value.padEnd(widths[index])).join('  ').trimEnd();
    }
}

export default TablePrinter;
