function getMessages({ data }) {
  return data?.messagePackets ?? [ ];
}

/**
 * The most frequent message types go first.
 */
export function countMessages(packet) {
  const counts = new Map();

  for (const { type } of getMessages(packet)) {
    counts.set(type.code, (counts.get(type.code) ?? 0) + 1);
  }

  return Array.from(counts, ([ code, count ]) => ({ code, count }))
    .sort((left, right) => right.count - left.count || left.code.localeCompare(right.code));
}

export function getIsMatch(packet, query) {
  return query.includes(packet.type.code) || getMessages(packet).some(({ type }) => query.includes(type.code));
}

export function stringifyPacket({ data, sequence, tick, type }, replacer) {
  const content = type.heavy
    ? { messagePackets: data.messagePackets?.map((message) => ({ type: message.type.code, data: message.data })), stringTables: data.stringTables }
    : data;

  return JSON.stringify({ sequence, tick, type: type.code, data: content }, replacer, 2);
}

export const MESSAGE_TARGET_TABS = {
  svc_ClearAllStringTables: 'stringTables',
  svc_CreateStringTable: 'stringTables',
  svc_PacketEntities: 'entities',
  svc_UpdateStringTable: 'stringTables',
  svc_UserCmdKeyframe: 'userCommands',
  svc_UserCmds: 'userCommands'
};
