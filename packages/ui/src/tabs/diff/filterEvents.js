/**
 * Keeps an event whole if it matches, otherwise only its matching changes.
 */
export default function filterEvents(events, getIsMatch, getIsChangeMatch) {
  return events.flatMap((event) => {
    if (getIsMatch(event)) {
      return [ event ];
    }

    const changes = event.changes.filter(getIsChangeMatch);

    return changes.length > 0 ? [ { ...event, changes } ] : [ ];
  });
}
