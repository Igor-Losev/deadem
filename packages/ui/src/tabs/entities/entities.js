const NESTED_MODELS = [ 'TABLE_FIXED', 'TABLE_VARIABLE' ];
const MAX_DEPTH = 24;

/**
 * A type such as `CNetworkUtlVector<CHandle<CBaseEntity>>` belongs to the array and to its elements, only the elements are handles.
 */
function getIsHandle(key, type, value) {
  return Number.isInteger(value) && (type.startsWith('CHandle<') || (type.includes('<CHandle<') && /\.\d+$/.test(key)));
}

export function getFields(demo, entity) {
  const types = getFieldTypes(entity.class);

  return Object.entries(entity.unpackFlattened()).map(([ key, value ]) => {
    const type = types.get(getTypeKey(key)) ?? '?';

    return { key, linked: getIsHandle(key, type, value) && demo.getEntityByHandle(value) !== null, type, value };
  });
}

/**
 * A container, such as the length of a vector, has no row of its own, so its change is left out.
 */
export function getChangedKeys(entityDiff, entity, fields) {
  const keys = new Set(fields.map(({ key }) => key));
  const changes = entityDiff.events
    .filter(({ handle, operation }) => handle === entity.handle && operation === 'UPDATE')
    .flatMap((event) => event.changes);

  return new Set(changes.map(({ name }) => name).filter((name) => keys.has(name)));
}

/**
 * Returns the classes in alphabetical order, each with its entities.
 */
export function groupByClass(entities) {
  const groups = new Map();

  for (const entity of entities) {
    if (!groups.has(entity.class)) {
      groups.set(entity.class, { entities: [ ], id: entity.class.id, name: entity.class.name });
    }

    groups.get(entity.class).entities.push(entity);
  }

  return [ ...groups.values() ].sort((left, right) => left.name.localeCompare(right.name));
}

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
