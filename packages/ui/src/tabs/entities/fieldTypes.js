const NESTED_MODELS = [ 'TABLE_FIXED', 'TABLE_VARIABLE' ];
const MAX_DEPTH = 24;

function collectTypes(types, fields, prefix = '', depth = 0) {
  for (const { definition, model, name, serializer } of fields) {
    const key = `${prefix}${name}`;

    types.set(key, definition.toString());

    if (NESTED_MODELS.includes(model.code) && depth < MAX_DEPTH) {
      collectTypes(types, serializer.fields, `${key}.`, depth + 1);
    }
  }

  return types;
}

/**
 * Elements of an array share one type, so the types have no element indexes in their keys.
 */
export function getFieldTypes(entityClass) {
  return collectTypes(new Map(), entityClass.serializer?.fields ?? [ ]);
}

export function getTypeKey(fieldKey) {
  return fieldKey.replace(/\.\d+(?=\.|$)/g, '');
}
