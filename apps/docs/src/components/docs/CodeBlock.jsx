import { Check, Copy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useHighlightedCode } from '../../hooks/useHighlightedCode.js';
import { useClipboard } from '../../hooks/useClipboard.js';
import styles from './CodeBlock.module.css';

function lineCount(code) {
  return Math.max(1, String(code).split('\n').length);
}

export default function CodeBlock({
  code = '',
  language = 'jsx',
  filename = '',
  showLineNumbers = false,
}) {
  const { t } = useTranslation();
  const safeCode = typeof code === 'string' ? code : '';
  const html = useHighlightedCode(safeCode, language);
  const { copy, status } = useClipboard();
  const lines = lineCount(safeCode);

  return (
    <figure className={styles.block} dir="ltr">
      <figcaption className={styles.bar}>
        <span className={styles.filename}>{filename || language}</span>
        <button
          type="button"
          className={styles.copy}
          onClick={() => copy(safeCode)}
          aria-label={`${t('copy', { ns: 'common' })} ${filename || language}`}
        >
          {status === 'copied' ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
          {status === 'copied' ? t('copied', { ns: 'common' }) : status === 'failed' ? 'Copy failed' : t('copy', { ns: 'common' })}
        </button>
      </figcaption>
      <pre className={styles.pre} tabIndex={0} aria-label={`${filename || language} code`}>
        {showLineNumbers ? (
          <span className={styles.gutter} aria-hidden="true">
            {Array.from({ length: lines }, (_, index) => `${index + 1}\n`).join('')}
          </span>
        ) : null}
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </figure>
  );
}
