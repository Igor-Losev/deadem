/**
 * The text of a filter field. Digits look for ids, any other text looks for names.
 */
class Query {
  /** @private */
  _isId;

  /** @private */
  _text;

  constructor(input) {
    this._text = input.trim().toLowerCase();
    this._isId = /^\d+$/.test(this._text);
  }

  get text() {
    return this._text;
  }

  getIsEmpty() {
    return this._text === '';
  }

  getIsId() {
    return this._isId;
  }

  includes(text) {
    return text.toLowerCase().includes(this._text);
  }

  matches(name, ...ids) {
    return this._isId ? ids.some((id) => String(id).startsWith(this._text)) : this.includes(name);
  }
}

export default Query;
