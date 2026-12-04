const TABLE_MODELS = new Set([ 'TABLE_FIXED', 'TABLE_VARIABLE' ]);

const MAX_DEPTH = 24;

export function normalizeFieldKey(key) {
  return key.split('.').filter((segment) => !/^\d+$/.test(segment)).join('.');
}

export function buildTypeMap(cls) {
  const types = new Map();

  const visit = (fields, parentKey, depth) => {
    for (const field of fields) {
      const key = parentKey ? `${parentKey}.${field.name}` : field.name;

      types.set(key, field.definition.toString());

      if (TABLE_MODELS.has(field.model.code) && depth < MAX_DEPTH) {
        visit(field.serializer.fields, key, depth + 1);
      }
    }
  };

  visit(cls.serializer?.fields ?? [], '', 0);

  return types;
}
