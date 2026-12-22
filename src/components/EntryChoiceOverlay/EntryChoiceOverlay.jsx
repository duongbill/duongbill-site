'use client';

import { useLanguage } from '@/context/LanguageContext';
import PortfolioIcon from '@/components/Icons/PortfolioIcons';
import styles from './EntryChoiceOverlay.module.css';

export default function EntryChoiceOverlay({ onSelectWork, onSelectLife }) {
  const { t } = useLanguage();

  return (
    <div className={styles.alertOverlay}>
      <div className={styles.alertModal}>
        {/* Top Header Badge */}
        <div className={styles.alertIconBadge}>
          <PortfolioIcon name="sparkles" size={20} />
        </div>

        <h2 className={styles.alertTitle}>{t('entryModal.title')}</h2>
        <p className={styles.alertDesc}>
          {t('entryModal.subtitle')}
        </p>

        {/* 2 Choice Options inside Alert */}
        <div className={styles.alertOptionsGroup}>
          <button 
            type="button" 
            className={styles.optionBtnWork}
            onClick={onSelectWork}
          >
            <div className={styles.optionHeader}>
              <span className={styles.optionIcon}>
                <PortfolioIcon name="briefcase" size={18} />
              </span>
              <span className={styles.optionTitle}>{t('entryModal.workTitle')}</span>
            </div>
            <p className={styles.optionSubtitle}>{t('entryModal.workDesc')}</p>
          </button>

          <button 
            type="button" 
            className={styles.optionBtnLife}
            onClick={onSelectLife}
          >
            <div className={styles.optionHeader}>
              <span className={styles.optionIcon}>
                <PortfolioIcon name="flame" size={18} />
              </span>
              <span className={styles.optionTitle}>{t('entryModal.lifeTitle')}</span>
            </div>
            <p className={styles.optionSubtitle}>{t('entryModal.lifeDesc')}</p>
          </button>
        </div>
      </div>
    </div>
  );
}
