import loadLibrary from '#loadLibrary';

/**
 * Parses only the entities of the given classes and calls `onPacket` after every packet.
 */
export default async function parseEntities(blob, gameCode, entityClasses, onPacket) {
  const { InterceptorStage, Logger, MessagePacketType, Parser, ParserConfiguration } = await loadLibrary(gameCode);
  const configuration = new ParserConfiguration({ entityClasses, messagePacketTypes: [ MessagePacketType.SVC_PACKET_ENTITIES ] });
  const parser = new Parser(configuration, Logger.NOOP);
  const demo = parser.getDemo();

  parser.registerPostInterceptor(InterceptorStage.DEMO_PACKET, ({ tick }) => onPacket(demo, tick));

  await parser.parse(blob.stream());
}
