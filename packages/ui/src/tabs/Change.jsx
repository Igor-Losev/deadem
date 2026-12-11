import * as shared from '../theme/shared.styles';

export default function Change({ next, previous = null }) {
  return (
    <span>
      {previous !== null && <span style={shared.value.empty}>{previous} → </span>}
      <span style={shared.value.number}>{next}</span>
    </span>
  );
}
