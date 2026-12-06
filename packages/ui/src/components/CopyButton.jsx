import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useState } from 'react';

import ActionButton from './ActionButton';

const COPIED_DURATION_MS = 2000;

export default function CopyButton({ getText, title = 'Copy' }) {
  const [ copied, setCopied ] = useState(false);

  const handleClicked = async () => {
    await navigator.clipboard.writeText(getText());

    setCopied(true);
    setTimeout(() => setCopied(false), COPIED_DURATION_MS);
  };

  return <ActionButton icon={ContentCopyIcon} onClick={handleClicked} title={copied ? 'Copied!' : title} />;
}
