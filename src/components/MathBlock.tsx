import React, { useMemo } from 'react';
import katex from 'katex';

interface MathProps {
  tex: string;
  className?: string;
}

export const MathInline: React.FC<MathProps> = ({ tex, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: false,
        displayMode: false,
      });
    } catch {
      return tex;
    }
  }, [tex]);

  return (
    <span
      className={`math-inline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface SymbolLegendItem {
  symbol: string;
  meaning: string;
}

interface MathBlockProps extends MathProps {
  label?: string;
  legend?: SymbolLegendItem[];
}

export const MathBlock: React.FC<MathBlockProps> = ({
  tex,
  label,
  legend,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: false,
        displayMode: true,
      });
    } catch {
      return tex;
    }
  }, [tex]);

  return (
    <div className={`math-block-card ${className}`}>
      {label && <div className="math-block-label">{label}</div>}
      <div
        className="math-block-formula"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {legend && legend.length > 0 && (
        <div className="math-legend">
          {legend.map((item, idx) => (
            <div key={idx} className="math-legend-item">
              <MathInline tex={item.symbol} className="math-legend-sym" />
              <span className="math-legend-desc">{item.meaning}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
