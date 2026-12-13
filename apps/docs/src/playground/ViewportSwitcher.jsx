import { Monitor, Smartphone, Tablet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import styles from './controls.module.css';

const VIEWPORTS = [
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'tablet', label: 'Tablet, 768px', icon: Tablet },
  { id: 'mobile', label: 'Mobile, 390px', icon: Smartphone },
];

export default function ViewportSwitcher({ value, onChange }) {
  const { t } = useTranslation();
  return (
    <div className={styles.segmented} role="group" aria-label={t('preview', { ns: 'common' })}>
      {VIEWPORTS.map((viewport) => {
        const Icon = viewport.icon;
        return (
          <button
            key={viewport.id}
            type="button"
            aria-pressed={value === viewport.id}
            title={t(viewport.id, { ns: 'playground', defaultValue: viewport.label })}
            onClick={() => onChange(viewport.id)}
          >
            <Icon size={14} aria-hidden="true" />
            <span className="visually-hidden">{t(viewport.id, { ns: 'playground', defaultValue: viewport.label })}</span>
          </button>
        );
      })}
    </div>
  );
}
