class Formatter {
    /**
     * @param {number} seconds
     * @returns {string}
     */
    static formatTime(seconds) {
        const whole = Math.floor(Math.abs(seconds));
        const sign = seconds < 0 && whole > 0 ? '-' : '';

        const minutes = Math.floor(whole / 60);
        const rest = whole % 60;

        return `${sign}${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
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
