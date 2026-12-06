import * as shared from '../theme/shared.styles';

const TOKEN_RE = /("(?:\\.|[^"\\])*")(:)?|(\b(?:true|false|null)\b)|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?n?\b)/g;

export default function HighlightedJson({ json }) {
  const parts = [];
  let lastIndex = 0;
  let key = 0;

  json.replace(TOKEN_RE, (match, str, colon, bool, num, offset) => {
    if (offset > lastIndex) {
      parts.push(json.slice(lastIndex, offset));
    }

    if (str && colon) {
      parts.push(<span key={key++} style={shared.value.key}>{str}</span>);
      parts.push(':');
    } else if (str) {
      parts.push(<span key={key++} style={shared.value.string}>{str}</span>);
    } else if (bool) {
      parts.push(<span key={key++} style={shared.value.boolean}>{bool}</span>);
    } else if (num) {
      parts.push(<span key={key++} style={shared.value.number}>{num}</span>);
    } else {
      parts.push(match);
    }

    lastIndex = offset + match.length;
    return match;
  });

  if (lastIndex < json.length) {
    parts.push(json.slice(lastIndex));
  }

  return parts;
}
