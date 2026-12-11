class Formatter {
    /**
     * @param {number} seconds
     * @returns {string}
     */
    static formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const rest = Math.floor(seconds % 60);

        return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
    }

    /**
     * @param {number} value
     * @param {number} [digits=0]
     * @returns {string}
     */
    static formatNumber(value, digits = 0) {
        return value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    }
}

export default Formatter;
