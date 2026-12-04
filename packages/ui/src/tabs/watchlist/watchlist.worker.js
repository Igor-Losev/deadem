import parseEntities from '../../libraries/parseEntities';

const POST_INTERVAL_MILLISECONDS = 250;

/**
 * Posts the changes of the fields in parts. `start` is the number of changes in the earlier parts.
 */
async function postChanges(blob, gameCode, fields) {
  const classNames = new Set(fields.map(({ className }) => className));
  const searches = fields.map((field) => ({ ...field, start: 0, text: 'undefined', ticks: [ ], values: [ ] }));

  let postedAt = performance.now();

  const post = (complete) => {
    self.postMessage(searches.map(({ id, start, ticks, values }) => ({ complete, id, start, ticks, values })));

    for (const search of searches) {
      search.start += search.ticks.length;
      search.ticks = [ ];
      search.values = [ ];
    }

    postedAt = performance.now();
  };

  await parseEntities(blob, gameCode, [ ...classNames ], (demo, tick) => {
    for (const search of searches) {
      const value = demo.getEntityByHandle(search.handle)?.getField(search.key);
      const text = String(value);

      if (text !== search.text) {
        search.text = text;
        search.ticks.push(tick);
        search.values.push(value);
      }
    }

    if (performance.now() - postedAt > POST_INTERVAL_MILLISECONDS) {
      post(false);
    }
  }).finally(() => post(true));
}

self.onmessage = async ({ data: { blob, fields, gameCode } }) => {
  await postChanges(blob, gameCode, fields);
  self.close();
};
