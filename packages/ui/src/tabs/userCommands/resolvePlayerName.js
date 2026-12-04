import followHandles from '../../games/followHandles';

export default function resolvePlayerName(demo, { state }) {
  const handle = state?.base?.pawnEntityHandle;
  const pawn = Number.isInteger(handle) ? demo.getEntityByHandle(handle) : null;
  const controller = followHandles(demo, pawn, 'm_hController') ?? followHandles(demo, pawn, 'm_hDefaultController');

  return controller?.getField('m_iszPlayerName') ?? null;
}
