/** @import { FingerprintWindow } from './FingerprintRunner.js' */

const DIFFERENCES_LIMIT = 10;
const PARTS = [ 'events', 'messages', 'stringTables', 'userCommands' ];

/**
 * Finds where two fingerprints of one demo start to differ.
 */
class FingerprintComparator {
    /**
     * Returns the first difference, or `null` when the fingerprints are equal.
     *
     * @public
     * @static
     * @param {Array<FingerprintWindow>} expected
     * @param {Array<FingerprintWindow>} actual
     * @param {Array<string>|null} [classNames=null] - Compares only these entity classes.
     * @returns {string|null}
     */
    static compare(expected, actual, classNames = null) {
        for (let i = 0; i < Math.min(expected.length, actual.length); i++) {
            const differences = classNames === null
                ? FingerprintComparator._compareWindows(expected[i], actual[i])
                : FingerprintComparator._compareClasses(expected[i], actual[i], classNames);

            if (differences.length > 0) {
                return `tick [ ${expected[i].tick} ]: ${differences.slice(0, DIFFERENCES_LIMIT).join(', ')}`;
            }
        }

        return expected.length === actual.length ? null : `windows: expected [ ${expected.length} ], got [ ${actual.length} ]`;
    }

    /**
     * @private
     * @static
     * @param {FingerprintWindow} expected
     * @param {FingerprintWindow} actual
     * @param {Array<string>} classNames
     * @returns {Array<string>}
     */
    static _compareClasses(expected, actual, classNames) {
        return classNames.filter(name => expected.classes[name] !== actual.classes[name]);
    }

    /**
     * A part is `null` when it was not recorded.
     *
     * @private
     * @static
     * @param {FingerprintWindow} expected
     * @param {FingerprintWindow} actual
     * @returns {Array<string>}
     */
    static _compareWindows(expected, actual) {
        const classNames = Object.keys({ ...expected.classes, ...actual.classes });

        return [
            ...(expected.tick === actual.tick ? [ ] : [ `tick [ ${actual.tick} ]` ]),
            ...PARTS.filter(part => expected[part] !== null && actual[part] !== null && expected[part] !== actual[part]),
            ...FingerprintComparator._compareClasses(expected, actual, classNames)
        ];
    }
}

export default FingerprintComparator;
