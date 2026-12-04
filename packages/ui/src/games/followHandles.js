/**
 * Goes from one entity to another through the fields that hold their handles.
 */
export default function followHandles(demo, entity, ...fields) {
  return fields.reduce((current, field) => {
    const handle = current?.getField(field);

    return Number.isInteger(handle) ? demo.getEntityByHandle(handle) : null;
  }, entity);
}
