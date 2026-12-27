import React, { useMemo, useState } from 'react';
import { Package, ExternalLink, Filter } from 'lucide-react';
import {
  SOFTWARE_CATALOG,
  SOFTWARE_DOMAIN_EN,
  SoftwareDomain,
  LicenseTier,
} from '../data/softwareData';
import { GlossaryScope } from '../components/GlossaryContext';
import { useLanguage } from '../i18n/LanguageContext';

type DomainFilter = 'ALL' | SoftwareDomain;
type TierFilter = 'ALL' | LicenseTier;

const DOMAINS: DomainFilter[] = [
  'ALL',
  'MD',
  'DFT',
  'COSMO-RS / SAC',
  'MC',
  'MLIP',
  'FEM / CFD / 電磁波',
  '機械学習 / MI / サロゲート',
];

const TIER_META: Record<LicenseTier, { label: string; labelEn: string; badge: string }> = {
  'free-oss': { label: '無償（OSS・商用可）', labelEn: 'Free (OSS, Commercial OK)', badge: 'badge-beginner' },
  'academic-free': { label: '学術無償 / 商用有償', labelEn: 'Academic Free / Commercial Paid', badge: 'badge-amber' },
  commercial: { label: '有償（商用）', labelEn: 'Commercial (Paid)', badge: 'badge-rose' },
};

export const SoftwarePage: React.FC = () => {
  const { isEn, t } = useLanguage();
  const [domain, setDomain] = useState<DomainFilter>('ALL');
  const [tier, setTier] = useState<TierFilter>('ALL');

  const filtered = useMemo(() => {
    return SOFTWARE_CATALOG.filter((s) => {
      if (domain !== 'ALL' && s.domain !== domain) return false;
      if (tier !== 'ALL' && s.tier !== tier) return false;
      return true;
    });
  }, [domain, tier]);

  const counts = useMemo(
    () => ({
      free: SOFTWARE_CATALOG.filter((s) => s.tier === 'free-oss').length,
      acad: SOFTWARE_CATALOG.filter((s) => s.tier === 'academic-free').length,
      comm: SOFTWARE_CATALOG.filter((s) => s.tier === 'commercial').length,
    }),
    []
  );

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <Package size={14} /> Ecosystem &amp; Licensing Guide
        </div>
        <h1>{t('分子シミュレーション代表ソフトウェア図鑑（無償・有償比較）', 'Simulation Software Directory (Free vs. Commercial Comparison)')}</h1>
        {isEn ? (
          <p>
            A structured comparison of widely used software across MD, DFT, COSMO-RS / COSMO-SAC, Monte Carlo, MLIP, FEM/CFD, and ML/MI, grouped into{' '}
            <strong>Free (OSS)</strong>, <strong>Academic Free / Commercial Paid</strong>, and <strong>Commercial (Paid)</strong> tiers.
          </p>
        ) : (
          <p>
            MD・DFT・COSMO-RS / COSMO-SAC・モンテカルロ法・MLIP のそれぞれについて、
            研究・実務で広く使われている代表ソフトウェアを<strong>無償（OSS）</strong>、
            <strong>学術無償／商用有償</strong>、<strong>有償（商用）</strong>に整理しました。
          </p>
        )}
      </section>

      <section className="grid-3">
        <div className="card" style={{ padding: '16px 20px' }}>
          <span className="badge badge-beginner">{t('無償（OSS・商用可）', 'Free (OSS, Commercial OK)')}</span>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 6 }}>{isEn ? `${counts.free} tools` : `${counts.free} 本`}</div>
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>
            {t(
              'GPL / LGPL / MIT / Apache 等。個人学習から企業R&Dまで広く導入可能。',
              'GPL / LGPL / MIT / Apache, etc. Broadly usable from self-study to industrial R&D.'
            )}
          </div>
        </div>
        <div className="card" style={{ padding: '16px 20px' }}>
          <span className="badge badge-amber">{t('学術無償 / 商用有償', 'Academic Free / Commercial Paid')}</span>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 6 }}>{isEn ? `${counts.acad} tools` : `${counts.acad} 本`}</div>
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>
            {t(
              '大学・非営利研究では無料（またはツール無料）だが、企業利用には有償契約が必要。',
              'Free for university/non-profit research (or free auxiliary tools), while commercial use requires a paid license.'
            )}
          </div>
        </div>
        <div className="card" style={{ padding: '16px 20px' }}>
          <span className="badge badge-rose">{t('有償（商用）', 'Commercial (Paid)')}</span>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 6 }}>{isEn ? `${counts.comm} tools` : `${counts.comm} 本`}</div>
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>
            {t(
              '高精度DB・統合GUI・手厚いサポートが強み。実務・産業界の標準ツール群。',
              'Backed by validated databases, integrated GUIs, and dedicated support; standard toolsets in industry.'
            )}
          </div>
        </div>
      </section>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Filter size={15} className="text-accent" /> {t('分野：', 'Domain:')}
          </strong>
          <div className="preset-row">
            {DOMAINS.map((d) => (
              <button
                key={d}
                className={`btn-secondary btn-sm ${domain === d ? 'active-pill' : ''}`}
                onClick={() => setDomain(d)}
              >
                {d === 'ALL' ? t('すべて', 'All') : isEn ? SOFTWARE_DOMAIN_EN[d] : d}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: '0.86rem' }}>{t('ライセンス区分：', 'License Tier:')}</strong>
          <div className="preset-row">
            <button
              className={`btn-secondary btn-sm ${tier === 'ALL' ? 'active-pill' : ''}`}
              onClick={() => setTier('ALL')}
            >
              {t('すべて', 'All')}
            </button>
            <button
              className={`btn-secondary btn-sm ${tier === 'free-oss' ? 'active-pill' : ''}`}
              onClick={() => setTier('free-oss')}
            >
              {t('無償（OSS・商用可）', 'Free (OSS, Commercial OK)')}
            </button>
            <button
              className={`btn-secondary btn-sm ${tier === 'academic-free' ? 'active-pill' : ''}`}
              onClick={() => setTier('academic-free')}
            >
              {t('学術無償 / 商用有償', 'Academic Free / Commercial Paid')}
            </button>
            <button
              className={`btn-secondary btn-sm ${tier === 'commercial' ? 'active-pill' : ''}`}
              onClick={() => setTier('commercial')}
            >
              {t('有償（商用）', 'Commercial (Paid)')}
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="styled-table">
            <thead>
              <tr>
                <th>{t('ソフトウェア', 'Software')}</th>
                <th>{t('分野', 'Domain')}</th>
                <th>{t('区分 / ライセンス', 'Tier / License')}</th>
                <th>{t('特徴・強み', 'Key Strengths')}</th>
                <th>{t('主な用途', 'Typical Use Cases')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sw) => {
                const meta = TIER_META[sw.tier];
                return (
                  <tr key={sw.id}>
                    <td>
                      <a
                        href={sw.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: 'var(--accent)',
                          fontWeight: 700,
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        {isEn ? (sw.nameEn ?? sw.name) : sw.name} <ExternalLink size={12} />
                      </a>
                    </td>
                    <td>
                      <span className="badge badge-intermediate">
                        {isEn ? SOFTWARE_DOMAIN_EN[sw.domain] : sw.domain}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <span className={`badge ${meta.badge}`} style={{ width: 'fit-content' }}>
                          {isEn ? meta.labelEn : meta.label}
                        </span>
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {isEn ? sw.licenseNoteEn : sw.licenseNote}
                        </span>
                      </div>
                    </td>
                    <td style={{ maxWidth: 320 }}>{isEn ? sw.strengthsEn : sw.strengths}</td>
                    <td style={{ maxWidth: 260 }}>{isEn ? sw.typicalUseEn : sw.typicalUse}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="callout" style={{ margin: 0, fontSize: '0.82rem' }}>
          {isEn ? (
            <>
              <strong>License Verification Notice:</strong> Licensing terms (especially commercial rights, pretrained model weights, and GPL redistribution clauses) may change across releases. Always verify the latest official terms before production deployment.
            </>
          ) : (
            <>
              <strong>ライセンス確認のお願い：</strong> 各ソフトウェアのライセンス条件（特に企業での商用利用・事前学習済み重みモデルの利用規約・GPLの頒布条件）はバージョン改訂で変更される場合があるため、実導入前には必ず公式サイトの最新規約をご確認ください。
            </>
          )}
        </div>
      </section>
    </GlossaryScope>
  );
};
