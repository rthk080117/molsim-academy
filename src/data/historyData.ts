import { TimelineEvent } from '../types';
import { HISTORY_MICRO_EVENTS } from './history/historyMicro';
import { HISTORY_MACRO_ML_EVENTS } from './history/historyMacroML';

export const HISTORY_EVENTS: TimelineEvent[] = [
  ...HISTORY_MICRO_EVENTS,
  ...HISTORY_MACRO_ML_EVENTS,
].sort((a, b) => a.numericYear - b.numericYear);

export const DOMAIN_LINEAGE_SUMMARIES: Record<
  TimelineEvent['category'],
  { title: string; arc: string; keyShift: string }
> = {
  quantum: {
    title: '量子力学 / DFT・反応速度論の 100 年史',
    arc: '1926 Schrödinger・Born-Oppenheimer → 1935 Eyring TST → 1951 Roothaan-Hall SCF → 1964–65 HK/KS-DFT → 1985 AIMD → 1993–96 B3LYP/PBE → 2010–16 DFT-D3/r²SCAN',
    keyShift: '「3N 次元波動関数の指数関数の壁」を 3 次元電子密度とヤコブの梯子の階層近似で突破し、化学反応速度論・材料の第一原理標準へ。',
  },
  md: {
    title: 'MD・粗視化 CG-MD・反応経路探索の 70 年史',
    arc: '1957 剛体球 Alder → 1964–67 液体 Ar・Verlet → 1977 初タンパク質 MD → 1980–85 AMBER/Nosé-Hoover → 1997–2000 DPD/CI-NEB → 2002–13 MetaD/Martini 2/ノーベル賞 → 2020–21 WT-MetaD 体系・Martini 3',
    keyShift: '数十個の剛体球から数百万原子・メソスケール粗視化・厳密鞍点探索・有限温度自由エネルギー探索へと多層進化。',
  },
  mc: {
    title: 'モンテカルロ法・統計力学の 100 年史',
    arc: '1925–44 イジング・Onsager 厳密解 → 1953 Metropolis → 1969–70 GCMC/Hastings → 1977 アンブレラサンプリング → 1987–92 Wolff/GEMC/CBMC → 1996–2001 並列焼き戻し・Wang-Landau',
    keyShift: '計算不能な高次元分配関数を重点サンプリングで攻略し、非物理分布自由エネルギー計算・臨界減速・多孔体吸着・高障壁探索を次々と克服。',
  },
  cosmo: {
    title: 'COSMO-RS / COSMO-SAC の 40 年史',
    arc: '1981 PCM → 1993 完全導体 COSMO → 1995–2000 COSMO-RS → 2002–10 COSMO-SAC / 2010 / dsp → 2020–24 NIST cCOSMO・openCOSMO-RS × MI',
    keyShift: '1 回の量子化学表面電荷計算（σ-profile）を統計熱力学へ接続し、実験フィッティング不要の相平衡予測からオープン OSS・MI 連携へ。',
  },
  fem: {
    title: 'FEM・CFD・電磁波（マイクロ波）＆サロゲート・PIML の 200 年史',
    arc: '1822–65 Navier-Stokes & Maxwell → 1943–67 FEM 確立 → 1972–94 SIMPLE/SUPG/SST・Nédélec 辺要素・PML → 1998 Lagaris Hard-BC NN / COMSOL → 2016–現在 SINDy・PINNs/HNN/FNO',
    keyShift: '単一物理の偏微分方程式解法からマルチフィジックス強連成（電磁波×熱×CFD）、そして数ミリ秒推論の物理サロゲート・PIML デジタルツインへ。',
  },
  ml: {
    title: '機械学習・マテリアルズインフォマティクス（MI）の 70 年史',
    arc: '1957–86 パーセプトロン→誤差逆伝播 → 1995–2001 SVM・GPR・RF → 2011–16 MGI・scikit-learn・XGBoost/LightGBM → 2017–19 MPNN・SHAP・BO → 2020–現在 自律実験・生成逆設計',
    keyShift: '少量データの統計学習から表形式最強 GBDT、グラフ構造理解 GNN、説明可能 AI（SHAP）、そして自律実験室による逆設計へ。',
  },
  mlip: {
    title: '機械学習ポテンシャル（MLIP）の 30 年史',
    arc: '1995 1G PES-NN → 2007 2G Behler-Parrinello → 2010–13 GAP/SOAP → 2018–21 DeePMD・ACE・4G QEq → 2021–22 E(3)等変 NequIP/MACE → 2023–現在 Forces are not Enough・汎用 uMLIP',
    keyShift: '小分子フィッティングから局所分解 O(N)、E(3) 等変多体表現、長距離電荷移動、そして周期表横断の汎用基盤モデル（MACE-MP-0 等）へ。',
  },
};
