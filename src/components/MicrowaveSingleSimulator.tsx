import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, Radio, ShieldAlert, Grid } from 'lucide-react';
import {
  MicrowaveSingleParams,
  MicrowaveTermination,
  solveMicrowaveSingle,
} from '../simulators/microwaveSingleEngine';
import { DifficultyLevel } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface MicrowaveSingleSimulatorProps {
  level: DifficultyLevel;
}

export const MicrowaveSingleSimulator: React.FC<MicrowaveSingleSimulatorProps> = ({ level }) => {
  const { isEn, t } = useLanguage();
  const [params, setParams] = useState<MicrowaveSingleParams>({
    freqGHz: 2.45,
    slabThicknessCm: 3.0,
    epsReal: 78.0,
    tanDelta: 0.12,
    conductivitySm: 0.0,
    termination: 'open',
    waveguideWidthCm: 8.64, // Standard WR-340 waveguide
    useWaveguideCutoff: false,
  });
  const [animating, setAnimating] = useState(true);
  const [showRfMesh, setShowRfMesh] = useState(true);
  const showRfMeshRef = useRef(showRfMesh);
  showRfMeshRef.current = showRfMesh;
  const phaseRef = useRef(0);
  const animRef = useRef(animating);
  animRef.current = animating;

  const result = useMemo(() => solveMicrowaveSingle(params), [params]);
  const rfDiag = useMemo(() => {
    const s11Db = 10 * Math.log10(Math.max(1e-6, result.reflectanceR));
    const s21Db = 10 * Math.log10(Math.max(1e-6, result.transmittanceT));
    const lambdaAirCm = 29.979 / params.freqGHz;
    const hAirMm = (lambdaAirCm / 8) * 10;
    const hSlabMm =
      result.wavelengthMediumCm < 99 ? (result.wavelengthMediumCm / 8) * 10 : hAirMm;
    return { s11Db, s21Db, lambdaAirCm, hAirMm, hSlabMm };
  }, [result, params.freqGHz]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const applyPreset = (
    kind: 'water-slab' | 'hexane-pass' | 'metal-cavity' | 'salt-water' | 'cutoff-demo'
  ) => {
    if (kind === 'water-slab') {
      setParams({
        freqGHz: 2.45,
        slabThicknessCm: 3.0,
        epsReal: 78.0,
        tanDelta: 0.12,
        conductivitySm: 0.0,
        termination: 'open',
        waveguideWidthCm: 8.64,
        useWaveguideCutoff: false,
      });
    } else if (kind === 'hexane-pass') {
      setParams({
        freqGHz: 2.45,
        slabThicknessCm: 4.0,
        epsReal: 1.9,
        tanDelta: 0.001,
        conductivitySm: 0.0,
        termination: 'open',
        waveguideWidthCm: 8.64,
        useWaveguideCutoff: false,
      });
    } else if (kind === 'metal-cavity') {
      setParams({
        freqGHz: 2.45,
        slabThicknessCm: 2.8,
        epsReal: 24.3,
        tanDelta: 0.25,
        conductivitySm: 0.0,
        termination: 'metal',
        waveguideWidthCm: 8.64,
        useWaveguideCutoff: false,
      });
    } else if (kind === 'salt-water') {
      setParams({
        freqGHz: 2.45,
        slabThicknessCm: 3.0,
        epsReal: 72.0,
        tanDelta: 0.12,
        conductivitySm: 4.0, // Strong ionic conductivity -> shallow skin depth
        termination: 'open',
        waveguideWidthCm: 8.64,
        useWaveguideCutoff: false,
      });
    } else {
      setParams({
        freqGHz: 2.45,
        slabThicknessCm: 3.0,
        epsReal: 24.3,
        tanDelta: 0.15,
        conductivitySm: 0.0,
        termination: 'open',
        waveguideWidthCm: 4.5, // f_c ≈ 3.33 GHz > 2.45 GHz -> below cutoff!
        useWaveguideCutoff: true,
      });
    }
  };

  useEffect(() => {
    let rafId = 0;
    const draw = () => {
      if (animRef.current) {
        phaseRef.current = (phaseRef.current + 0.08) % (Math.PI * 2);
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const W = canvas.width;
          const H = canvas.height;
          const padL = 36;
          const padR = 14;
          const padT = 24;
          const padB = 28;
          const plotW = W - padL - padR;
          const plotH = H - padT - padB;
          const midY = padT + plotH * 0.5;

          const { xCm, slabStartCm, slabEndCm, domainEndCm, eComplex, eMag, heatProfile } = result;
          const mx = (x: number) => padL + (x / domainEndCm) * plotW;

          ctx.fillStyle = '#060b16';
          ctx.fillRect(0, 0, W, H);

          // Dielectric slab shaded region
          const sx1 = mx(slabStartCm);
          const sx2 = mx(slabEndCm);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.fillRect(sx1, padT, sx2 - sx1, plotH);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(sx1, padT, sx2 - sx1, plotH);

          // Optional COMSOL RF λ/8 adaptive 1D FEM mesh overlay (air vs high-ε' slab refinement!)
          if (showRfMeshRef.current) {
            const lambdaAirCm = 29.979 / params.freqGHz;
            const hAirCm = Math.max(0.25, lambdaAirCm / 8);
            const hSlabCm = Math.max(0.12, Math.min(hAirCm, result.wavelengthMediumCm / 8));
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
            ctx.lineWidth = 0.8;
            for (let x = hAirCm; x < slabStartCm; x += hAirCm) {
              const px = mx(x);
              ctx.beginPath();
              ctx.moveTo(px, padT);
              ctx.lineTo(px, padT + plotH);
              ctx.stroke();
            }
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
            for (let x = slabStartCm + hSlabCm; x < slabEndCm; x += hSlabCm) {
              const px = mx(x);
              ctx.beginPath();
              ctx.moveTo(px, padT);
              ctx.lineTo(px, padT + plotH);
              ctx.stroke();
            }
            if (params.termination !== 'metal') {
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
              for (let x = slabEndCm + hAirCm; x < domainEndCm; x += hAirCm) {
                const px = mx(x);
                ctx.beginPath();
                ctx.moveTo(px, padT);
                ctx.lineTo(px, padT + plotH);
                ctx.stroke();
              }
            }
          }

          // Optional metal PEC wall at slabEnd
          if (params.termination === 'metal') {
            ctx.fillStyle = '#64748b';
            ctx.fillRect(sx2, padT, 8, plotH);
            ctx.fillStyle = '#e2e8f0';
            ctx.font = 'bold 10px Inter, sans-serif';
            ctx.fillText(
              isEn ? 'Metal Reflector (PEC: E=0)' : '金属反射壁 (PEC: E=0)',
              Math.min(W - (isEn ? 138 : 115), sx2 + 12),
              padT + 15
            );
          }

          // Volumetric heating Q(x) orange fill inside slab (bottom-up bar-like envelope)
          const maxQ = Math.max(1e-6, ...heatProfile);
          if (maxQ > 1e-4) {
            ctx.beginPath();
            ctx.moveTo(sx1, padT + plotH);
            for (let i = 0; i < xCm.length; i++) {
              if (xCm[i] < slabStartCm || xCm[i] > slabEndCm) continue;
              const yq = padT + plotH - (heatProfile[i] / maxQ) * (plotH * 0.42);
              ctx.lineTo(mx(xCm[i]), yq);
            }
            ctx.lineTo(sx2, padT + plotH);
            ctx.closePath();
            ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
            ctx.fill();
          }

          // Center axis E = 0
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(padL, midY);
          ctx.lineTo(W - padR, midY);
          ctx.stroke();
          ctx.setLineDash([]);

          const maxAmp = Math.max(2.05, ...eMag);
          const ampScale = (plotH * 0.44) / maxAmp;

          // Envelope ±|E(x)| (dashed pink)
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          for (let i = 0; i < xCm.length; i++) {
            const px = mx(xCm[i]);
            const py = midY - eMag[i] * ampScale;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.beginPath();
          for (let i = 0; i < xCm.length; i++) {
            const px = mx(xCm[i]);
            const py = midY + eMag[i] * ampScale;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.setLineDash([]);

          // Real-time instantaneous electric field Re[E(x) e^{j ω t}]
          const cosP = Math.cos(phaseRef.current);
          const sinP = Math.sin(phaseRef.current);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let i = 0; i < xCm.length; i++) {
            const eInst = eComplex[i].re * cosP - eComplex[i].im * sinP;
            const px = mx(xCm[i]);
            const py = midY - eInst * ampScale;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Labels
          ctx.fillStyle = '#94a3b8';
          ctx.font = '10px Inter, sans-serif';
          ctx.fillText(isEn ? 'Incident Wave (Air) →' : '入射波 (空気) →', padL + 6, padT - 7);
          ctx.fillStyle = '#38bdf8';
          ctx.fillText(
            isEn
              ? `Dielectric Slab (${params.slabThicknessCm.toFixed(1)} cm)`
              : `誘電体スラブ (${params.slabThicknessCm.toFixed(1)} cm)`,
            sx1 + 4,
            padT - 7
          );
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(isEn ? 'Position x (cm)' : '位置 x (cm)', W * 0.5 - 24, H - 7);
          ctx.fillText('0', padL, H - 7);
          ctx.fillText(`${domainEndCm.toFixed(0)} cm`, W - padR - 32, H - 7);
        }
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [result, params.slabThicknessCm, params.termination, params.freqGHz, isEn]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <strong style={{ fontSize: '0.92rem' }}>
              {t('マイクロ波単体（電磁波伝搬・Sパラメータ・導波管遮断）プリセット', 'Single-Physics Microwave (EM Propagation · S-Parameters · Waveguide Cutoff) Presets')}
            </strong>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              {t(
                '反射率 |S₁₁|²・透過率 |S₂₁|²・吸収率・定在波包絡線・誘電発熱分布 Q(x) を厳密複素転送行列でリアルタイム描画',
                'Real-time complex transfer-matrix visualization of reflectance |S₁₁|², transmittance |S₂₁|², absorptance, standing-wave envelope, and dielectric heating Q(x)'
              )}
            </div>
          </div>
          <div className="preset-row">
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('water-slab')}>
              {t('水スラブ（強反射＋波長短縮）', 'Water Slab (Strong Reflection + Short λ)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('hexane-pass')}>
              {t('ヘキサン（ほぼ全透過）', 'Hexane (Nearly Full Transmission)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('metal-cavity')}>
              <Radio size={13} /> {t('金属壁キャビティ（定在波）', 'Metal Cavity (Standing Wave)')}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => applyPreset('salt-water')}>
              {t('塩水（イオン伝導・表皮効果）', 'Salt Water (Ionic Loss · Skin Depth)')}
            </button>
            <button
              className="btn-secondary btn-sm"
              style={{ borderColor: 'var(--amber)', color: 'var(--amber)' }}
              onClick={() => applyPreset('cutoff-demo')}
            >
              <ShieldAlert size={13} /> {t('導波管遮断（エバネッセント波）', 'Waveguide Cutoff (Evanescent Wave)')}
            </button>
          </div>
        </div>
      </div>

      {result.belowCutoff && (
        <div className="callout callout-amber" style={{ margin: 0 }}>
          {isEn ? (
            <>
              <strong>Below Waveguide TE₁₀ Cutoff Frequency (f = {params.freqGHz} GHz &lt; f_c = {result.cutoffFreqGHz.toFixed(2)} GHz)!</strong>{' '}
              Because the waveguide width <span className="mono">a = {params.waveguideWidthCm.toFixed(1)} cm</span> is too narrow to support propagation,
              the electric field decays exponentially from the inlet (evanescent wave) with total reflection (|S₁₁|² = 100%). This is the exact same physical principle that keeps microwaves inside a microwave oven door mesh!
            </>
          ) : (
            <>
              <strong>導波管 TE₁₀ 遮断周波数以下（f = {params.freqGHz} GHz &lt; f_c = {result.cutoffFreqGHz.toFixed(2)} GHz）！</strong>
              導波管幅 <span className="mono">a = {params.waveguideWidthCm.toFixed(1)} cm</span> が狭すぎるため波が伝播できず、
              電場が入口から指数関数的に減衰（エバネッセント波）して全反射（|S₁₁|² = 100%）されています。電子レンジのドア網がマイクロ波を漏らさないのと同じ物理原理です！
            </>
          )}
        </div>
      )}

      <div className="sim-layout">
        {/* Left: Real-time EM Wave Canvas */}
        <div className="sim-canvas-wrap">
          <div className="sim-canvas-header">
            <strong>{t('1D 電磁波電場 E(x, t) リアルタイム伝搬・包絡線・発熱分布', '1D EM Field E(x, t) Real-Time Propagation · Envelope · Heating')}</strong>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                className={`btn-secondary btn-sm ${showRfMesh ? 'active-pill' : ''}`}
                style={{ padding: '4px 9px', fontSize: '0.73rem' }}
                onClick={() => setShowRfMesh((v) => !v)}
              >
                <Grid size={12} /> {t('推奨λ/8メッシュ', 'Rec. λ/8 Mesh')} {showRfMesh ? 'ON' : 'OFF'}
              </button>
              <button
                className="btn-secondary btn-sm"
                style={{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155', padding: '4px 10px' }}
                onClick={() => setAnimating((a) => !a)}
              >
                {animating ? <Pause size={13} /> : <Play size={13} />}
                {animating ? t('波を停止', 'Pause Wave') : t('波を再生', 'Play Wave')}
              </button>
            </div>
          </div>

          <canvas ref={canvasRef} width={540} height={260} className="sim-canvas" />

          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '0.73rem', color: '#cbd5e1', marginTop: 8 }}>
            <span style={{ color: '#38bdf8', fontWeight: 700 }}>{t('― 瞬間電場 Re[E(x)e^(jωt)]', '― Instantaneous E-Field Re[E(x)e^(jωt)]')}</span>
            <span style={{ color: '#f43f5e', fontWeight: 700 }}>{t('-- 定在波包絡線 ±|E(x)|', '-- Standing-Wave Envelope ±|E(x)|')}</span>
            <span style={{ color: '#f59e0b', fontWeight: 700 }}>{t('■ 誘電発熱分布 Q(x)', '■ Dielectric Heating Q(x)')}</span>
          </div>

          {/* Energy Balance Bar: R + A + T = 100% */}
          <div style={{ marginTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#cbd5e1', marginBottom: 4 }}>
              <span>{t('反射', 'Reflectance')} R = {(result.reflectanceR * 100).toFixed(1)}%</span>
              <span>{t('吸収', 'Absorptance')} A = {(result.absorptanceA * 100).toFixed(1)}%</span>
              <span>{t('透過', 'Transmittance')} T = {(result.transmittanceT * 100).toFixed(1)}%</span>
            </div>
            <div style={{ display: 'flex', height: 9, borderRadius: 99, overflow: 'hidden', background: '#1e293b' }}>
              <div style={{ width: `${result.reflectanceR * 100}%`, background: '#f43f5e' }} />
              <div style={{ width: `${result.absorptanceA * 100}%`, background: '#f59e0b' }} />
              <div style={{ width: `${result.transmittanceT * 100}%`, background: '#10b981' }} />
            </div>
          </div>

          {/* COMSOL RF Port S-Parameter [dB] & Recommended Mesh Check */}
          <div
            style={{
              marginTop: 10,
              padding: '9px 12px',
              borderRadius: 10,
              background: 'rgba(15, 23, 42, 0.72)',
              border: '1px solid rgba(56, 189, 248, 0.22)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              fontSize: '0.72rem',
              color: '#cbd5e1',
            }}
          >
            <span className="mono">
              Port S₁₁ = <strong style={{ color: '#fb7185' }}>{rfDiag.s11Db.toFixed(1)} dB</strong> · S₂₁ ={' '}
              <strong style={{ color: '#34d399' }}>
                {params.termination === 'metal' ? '-∞ dB (PEC)' : `${rfDiag.s21Db.toFixed(1)} dB`}
              </strong>
            </span>
            <span className="mono" style={{ color: '#94a3b8' }}>
              {t('推奨FEM要素: 空気', 'Rec. FEM h: Air')} {rfDiag.hAirMm.toFixed(1)} mm → {t('媒質内', 'In-Medium')}{' '}
              <strong style={{ color: '#38bdf8' }}>{rfDiag.hSlabMm.toFixed(2)} mm (λ_m/8)</strong>
            </span>
          </div>
        </div>

        {/* Right: Metrics & Level-linked EM Controls */}
        <div className="card sim-controls" style={{ padding: '18px 20px' }}>
          <div className="metric-grid">
            <div className="metric-box">
              <div className="metric-box-label">{t('吸収率 A (発熱効率)', 'Absorptance A (Efficiency)')}</div>
              <div className="metric-box-val" style={{ color: 'var(--amber)' }}>
                {(result.absorptanceA * 100).toFixed(1)}%
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('浸透深さ D_p', 'Penetration Depth D_p')}</div>
              <div className="metric-box-val" style={{ color: 'var(--accent)' }}>
                {result.penetrationDepthCm >= 99 ? '>99 cm' : `${result.penetrationDepthCm.toFixed(2)} cm`}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-box-label">{t('VSWR (定在波比)', 'VSWR')}</div>
              <div className="metric-box-val" style={{ color: 'var(--violet)' }}>
                {result.vswr > 50 ? '>50' : result.vswr.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>
                {t(
                  `周波数 f（媒質内波長 λ_m = ${result.wavelengthMediumCm >= 99 ? '>99' : result.wavelengthMediumCm.toFixed(2)} cm）`,
                  `Frequency f (In-Medium λ_m = ${result.wavelengthMediumCm >= 99 ? '>99' : result.wavelengthMediumCm.toFixed(2)} cm)`
                )}
              </span>
              <span className="control-value">{params.freqGHz} GHz</span>
            </div>
            <div className="preset-row">
              {[0.915, 2.45, 5.8].map((fq) => (
                <button
                  key={fq}
                  className={`btn-secondary btn-sm ${params.freqGHz === fq ? 'active-pill' : ''}`}
                  onClick={() => setParams((p) => ({ ...p, freqGHz: fq }))}
                >
                  {fq} GHz
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>{t('誘電体スラブ厚み d（干渉による反射極小を体感）', 'Dielectric Slab Thickness d (Observe Interference Reflection Minima)')}</span>
              <span className="control-value">{params.slabThicknessCm.toFixed(1)} cm</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={8.0}
              step={0.1}
              value={params.slabThicknessCm}
              onChange={(e) =>
                setParams((p) => ({ ...p, slabThicknessCm: parseFloat(e.target.value) }))
              }
            />
          </div>

          {level !== 'beginner' && (
            <>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t("比誘電率 ε'", "Permittivity ε'")}</span>
                    <span className="control-value">{params.epsReal.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={90}
                    step={0.5}
                    value={params.epsReal}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, epsReal: parseFloat(e.target.value) }))
                    }
                  />
                </div>
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('誘電正接 tan δ', 'Loss Tangent tan δ')}</span>
                    <span className="control-value">{params.tanDelta.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.001}
                    max={0.45}
                    step={0.005}
                    value={params.tanDelta}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, tanDelta: parseFloat(e.target.value) }))
                    }
                  />
                </div>
              </div>

              <div className="control-group">
                <label className="control-label">{t('背面境界条件', 'Back-Wall Boundary Condition')}</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className={`btn-secondary btn-sm ${params.termination === 'open' ? 'active-pill' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setParams((p) => ({ ...p, termination: 'open' as MicrowaveTermination }))}
                  >
                    {t('開放（透過あり）', 'Open (Transmitting)')}
                  </button>
                  <button
                    className={`btn-secondary btn-sm ${params.termination === 'metal' ? 'active-pill' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setParams((p) => ({ ...p, termination: 'metal' as MicrowaveTermination }))}
                  >
                    {t('金属反射壁 (PECキャビティ)', 'Metal Reflector (PEC Cavity)')}
                  </button>
                </div>
              </div>
            </>
          )}

          {level === 'advanced' && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'var(--violet-bg)',
                border: '1px solid var(--border-strong)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <span className="badge badge-advanced" style={{ width: 'fit-content' }}>
                {t('発展設定：イオン導電率 σ・導波管 TE₁₀ 遮断制御', 'Advanced: Ionic Conductivity σ · Waveguide TE₁₀ Cutoff Control')}
              </span>

              <div className="control-group">
                <div className="control-label">
                  <span>
                    {t(
                      `イオン導電率 σ（オーム損：有効 tanδ=${result.effectiveTanDelta.toFixed(2)}）`,
                      `Ionic Conductivity σ (Ohmic Loss: Effective tan δ = ${result.effectiveTanDelta.toFixed(2)})`
                    )}
                  </span>
                  <span className="control-value">{params.conductivitySm.toFixed(1)} S/m</span>
                </div>
                <input
                  type="range"
                  min={0.0}
                  max={8.0}
                  step={0.2}
                  value={params.conductivitySm}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, conductivitySm: parseFloat(e.target.value) }))
                  }
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                <span>{t(`矩形導波管 TE₁₀ モード分散 (f_c = ${result.cutoffFreqGHz.toFixed(2)} GHz)`, `Rectangular Waveguide TE₁₀ Dispersion (f_c = ${result.cutoffFreqGHz.toFixed(2)} GHz)`)}</span>
                <button
                  className={`btn-secondary btn-sm ${params.useWaveguideCutoff ? 'active-pill' : ''}`}
                  onClick={() =>
                    setParams((p) => ({ ...p, useWaveguideCutoff: !p.useWaveguideCutoff }))
                  }
                >
                  {params.useWaveguideCutoff ? t('導波管 ON', 'Waveguide ON') : t('平面波 (OFF)', 'Plane Wave (OFF)')}
                </button>
              </div>

              {params.useWaveguideCutoff && (
                <div className="control-group">
                  <div className="control-label">
                    <span>{t('導波管幅 a（WR-340 = 8.64 cm；6.1 cm以下で 2.45 GHz 遮断！）', 'Waveguide Width a (WR-340 = 8.64 cm; ≤ 6.1 cm Cuts Off 2.45 GHz!)')}</span>
                    <span className="control-value">{params.waveguideWidthCm.toFixed(2)} cm</span>
                  </div>
                  <input
                    type="range"
                    min={3.5}
                    max={12.0}
                    step={0.1}
                    value={params.waveguideWidthCm}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, waveguideWidthCm: parseFloat(e.target.value) }))
                    }
                  />
                </div>
              )}
            </div>
          )}

          {level === 'beginner' && (
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {t(
                "※上のレベルを「基礎」「発展」に切り替えると、比誘電率 ε'・誘電正接 tan δ・金属反射壁・イオン導電率 σ・導波管 TE₁₀ 遮断幅 a が解放されます。",
                "Note: Switch the level above to Intermediate or Advanced to unlock permittivity ε', loss tangent tan δ, PEC reflector, ionic conductivity σ, and waveguide TE₁₀ width a."
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
