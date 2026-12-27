import React from 'react';
import { ArrowRight, Compass, GitBranch, Layers } from 'lucide-react';
import { PageId } from '../types';
import { useAppNavigation } from './NavigationContext';
import { useLanguage } from '../i18n/LanguageContext';

interface BridgeStep {
  target: PageId;
  targetTitle: string;
  badge: string;
  bottleneck: string;
  whyNext: string;
  keyRef: string;
}

interface UpstreamLink {
  target: PageId;
  label: string;
  role: string;
}

interface BridgeSpec {
  currentSummary: string;
  wall: string;
  upstreams?: UpstreamLink[];
  nextSteps: BridgeStep[];
}

const BRIDGE_DATA: Partial<Record<PageId, BridgeSpec>> = {
  math: {
    currentSummary: '微積分（勾配・自動微分）・線形代数（固有値・条件数・SVD）・確率統計（ボルツマン分布・ベイズ・自己相関）・フーリエ変換の 4 本柱で全シミュレーションの共通言語を固める。',
    wall: '数学のツール単体だけでは具体的な物理モデル（電子間相互作用・分子力場・流体境界条件・材料記述子）は決まらないため、各物理スケールの手法へ接続して初めて威力を発揮する。',
    nextSteps: [
      {
        target: 'dft',
        targetTitle: 'DFT（密度汎関数理論）',
        badge: '固有値問題・変分原理・FFT',
        bottleneck: '行列固有値問題と変分原理が電子状態計算でどう使われるかを体感したい',
        whyNext: '1D Kohn-Sham 固有値ソルバーと SCF 収束曲線で、線形代数と変分原理が量子化学へ結実する様子を体験する。',
        keyRef: 'Hohenberg & Kohn (1964) / Kohn & Sham (1965)',
      },
      {
        target: 'md',
        targetTitle: 'MDシミュレーション & 力場',
        badge: '勾配 F=−∇U・数値積分・自己相関',
        bottleneck: '勾配ベクトルと統計誤差（ブロック平均）を実際の粒子運動で確かめたい',
        whyNext: '2D 粒子系の速度 Verlet 積分・温度制御・拡散係数算出を通じて、微積分と時系列統計を実践する。',
        keyRef: 'Verlet (1967) / Grossfield et al. (2018)',
      },
      {
        target: 'ml',
        targetTitle: '機械学習（ML：教師あり/なし）',
        badge: 'MAP推定・L1/L2・PCA/SVD・ベイズ',
        bottleneck: '正則化（条件数安定化）や確率推論を実際の分類・回帰モデルで動かしたい',
        whyNext: '8 モデル決定境界比較や L1/L2 正則化・ガウス過程で、線形代数とベイズ統計の直感を定着させる。',
        keyRef: 'Deisenroth et al. (2020) / Rasmussen & Williams (2006)',
      },
    ],
  },
  dft: {
    currentSummary: '電子密度 n(r) から結合エネルギー・原子力・表面電荷を第一原理で算出するマルチスケールの最下層基盤。',
    wall: '計算量が O(N³) で増大するため通常数十〜数百原子・数十 ps 規模が限界であり、そのままでは大規模 MD や混合液体相平衡を回せない。',
    nextSteps: [
      {
        target: 'mlip',
        targetTitle: '機械学習ポテンシャル (MLIP)',
        badge: '速度 10⁴–10⁶ 倍化',
        bottleneck: 'DFT の O(N³) コストにより大規模・長時間ダイナミクスが不可能',
        whyNext: 'DFT のエネルギーと原子力を教師データとして学習し、量子精度のまま O(N) で数万原子・ns 規模へ橋渡しする。',
        keyRef: 'Behler & Parrinello (2007) / Batzner et al. (2022)',
      },
      {
        target: 'cosmo',
        targetTitle: 'COSMO-RS / COSMO-SAC',
        badge: '相平衡・溶解度高速推算',
        bottleneck: 'DFT/MD で多成分溶液の自由エネルギー・相図を全通り計算すると数ヶ月かかる',
        whyNext: '単分子の DFT/COSMO 計算 1 回から σ-profile を抽出し、統計熱力学で任意温度・混合比の活量係数を数ミリ秒で予測する。',
        keyRef: 'Klamt (1995) / Lin & Sandler (2002)',
      },
      {
        target: 'neb',
        targetTitle: '反応経路探索（TS / NEB）',
        badge: '発展 · 遷移状態',
        bottleneck: '通常の構造最適化だけでは反応障壁（1 次鞍点）や活性化エネルギーが求まらない',
        whyNext: '反応物と生成物を結ぶ最小エネルギー経路（MEP）を探索し、Eyring 式で反応速度定数 k(T) を算出する。',
        keyRef: 'Zarkevich & Johnson (2015)',
      },
    ],
  },
  md: {
    currentSummary: 'ニュートンの運動方程式を時間積分し、拡散係数・粘度・誘電率などの動的輸送物性と構造変化を直接追跡する。',
    wall: '古典力場では化学結合の開裂・生成を扱えず、また時間刻み Δt ≈ 1 fs の制約により ms〜秒スケールや希薄レアイベントの探索が困難。',
    upstreams: [
      { target: 'dft', label: 'DFT', role: '部分電荷・力場パラメータ・AIMD 力の供給元' },
      { target: 'mlip', label: 'MLIP', role: '量子精度の反応性ポテンシャル供給元' },
    ],
    nextSteps: [
      {
        target: 'mlip',
        targetTitle: '機械学習ポテンシャル (MLIP)',
        badge: '反応・量子精度化',
        bottleneck: '古典調和力場では結合組み替えや複雑な電子分極を表現できない',
        whyNext: '古典力場を DFT 学習済みの MLIP へ差し替えるだけで、反応を伴う大規模 MD が可能になる。',
        keyRef: 'Unke et al. (2021) / Batzner et al. (2022)',
      },
      {
        target: 'mc',
        targetTitle: 'モンテカルロ法（MC / Gillespie）',
        badge: 'レアイベント・吸着平衡',
        bottleneck: 'MD は自然な時間軌道に縛られ、高い自由エネルギー障壁やガス吸着平衡の収束が遅い',
        whyNext: '粒子挿入削除（GCMC）・温度非依存探索（Wang-Landau）・棄却なし確率反応（BKL/Gillespie）で効率的に平衡と反応系を解く。',
        keyRef: 'Metropolis (1953) / Gillespie (1976) / Wang-Landau (2001)',
      },
      {
        target: 'cgmd',
        targetTitle: '粗視化 MD（CG-MD / DPD）',
        badge: '発展 · メソスケール',
        bottleneck: '全原子 MD では数百万原子・μs 級のミセルや膜自己組織化の計算負荷が膨大',
        whyNext: '重原子 2–4 個を 1 ビーズにまとめて Δt を 10–20 倍化し、メソスケールの自己組織化を追跡する。',
        keyRef: 'Souza et al. (2021 Martini 3) / Español & Warren (2017)',
      },
      {
        target: 'fem',
        targetTitle: '有限要素法（FEM）',
        badge: '装置スケールへ橋渡し',
        bottleneck: '原子スケールから得た粘度・熱伝導率・誘電率だけでは装置内の温度ムラや流れは分からない',
        whyNext: 'MD で算出した輸送物性 μ(T), κ(T), ε*(ω,T) を連続体 PDE へ渡し、実寸反応器を設計する。',
        keyRef: 'Keyes et al. (2013)',
      },
    ],
  },
  mc: {
    currentSummary: '乱数による確率サンプリングで平衡状態（Metropolis / GCMC / Wang-Landau）や離散確率反応（BKL / Gillespie）を厳密評価する。',
    wall: '平衡 MC のマルコフ連鎖ステップは実時間ではないため拡散係数・粘度などの動的輸送物性が直接得られず、また全分子混合液体の相平衡を毎回サンプリングするのは重い。',
    nextSteps: [
      {
        target: 'md',
        targetTitle: 'MDシミュレーション & 力場',
        badge: '実時間ダイナミクス',
        bottleneck: '平衡 MC では時間相関関数に基づく拡散係数・粘度・誘電緩和が求まらない',
        whyNext: '実時間軌道に沿う分子動力学（Verlet / Nosé / Parrinello-Rahman）で動的物性を直接測定する。',
        keyRef: 'Verlet (1967) / Nosé (1984)',
      },
      {
        target: 'cosmo',
        targetTitle: 'COSMO-RS / COSMO-SAC',
        badge: '高速流体相平衡',
        bottleneck: '多数の溶媒候補すべてに対して GCMC/Gibbs アンサンブル MC を回すのは高コスト',
        whyNext: '表面セグメント対の統計熱力学で、1,000 溶媒の溶解度・気液平衡を数分で一括スクリーニングする。',
        keyRef: 'Klamt (1995, 2011) / Lin & Sandler (2002)',
      },
    ],
  },
  cosmo: {
    currentSummary: '単分子量子化学の σ-profile と統計熱力学だけで、任意混合液体の活量係数・溶解度・VLE/LLE/log P を超高速推算する。',
    wall: '平衡熱力学に特化しているため、実寸反応器内の流動・加熱ムラや、未知分子群の多目的最適探索・動的粘弾性までは直接解けない。',
    upstreams: [
      { target: 'dft', label: 'DFT', role: '完全導体中（ε=∞）の σ-profile を供給' },
    ],
    nextSteps: [
      {
        target: 'fem',
        targetTitle: '有限要素法（FEM：CFD・マイクロ波）',
        badge: '装置プロセス設計へ',
        bottleneck: '平衡物性（溶解度・混合熱・分配係数）だけでは反応器の伝熱・流動・マイクロ波加熱は設計できない',
        whyNext: 'COSMO で選定した溶媒・相平衡条件を FEM 反応器モデルへ引き継ぎ、温度均一性や抽出効率を最適化する。',
        keyRef: 'Keyes et al. (2013) / Dickinson et al. (2014)',
      },
      {
        target: 'mi',
        targetTitle: 'マテリアルズインフォマティクス（MI）',
        badge: '発展 · σ-moments 探索',
        bottleneck: '複雑な生体膜透過・土壌吸着や実験交絡データでは物理モデル単独で系統誤差が残る',
        whyNext: 'COSMO-RS の σ-moments を物理記述子として機械学習・ベイズ最適化へ組み込み、少量データから高精度予測・探索を行う。',
        keyRef: 'Klamt (2011) / Butler et al. (2018)',
      },
      {
        target: 'md',
        targetTitle: 'MDシミュレーション & 力場',
        badge: '局所構造・動的物性',
        bottleneck: 'セグメント独立近似では立体障害の強い局所配位や動的粘度・拡散係数が直接見えない',
        whyNext: 'COSMO で絞り込んだ上位溶媒候補だけに対し全原子 MD を実行し、精密な動的物性と溶媒和殻構造を検証する。',
        keyRef: 'Plimpton (1995)',
      },
    ],
  },
  mlip: {
    currentSummary: 'DFT のエネルギーと原子力を対称性保存（E(3) 等変 GNN 等）で学習し、量子精度×古典力場速度を両立する架橋技術。',
    wall: '単体では静的なポテンシャル関数にすぎず、実際の材料物性や反応速度を得るには MD や NEB に組み込んで動かし、外挿領域は DFT で補完する必要がある。',
    upstreams: [
      { target: 'dft', label: 'DFT', role: '一貫した単一レベルのエネルギー・原子力教師データを供給' },
      { target: 'ml', label: '機械学習 (ML)', role: '正則化・カーネル法・深層学習の理論基盤' },
    ],
    nextSteps: [
      {
        target: 'md',
        targetTitle: 'MDシミュレーション & 力場',
        badge: '大規模・長時間実行',
        bottleneck: '力のテスト RMSE が小さくても長時間軌道での構造安定性・輸送物性は MD 実行なしに検証できない',
        whyNext: '学習した MLIP を LAMMPS 等へ組み込み、拡散係数・相転移・反応ダイナミクスを ns 規模で実測する。',
        keyRef: 'Fu et al. (2023) / Batzner et al. (2022)',
      },
      {
        target: 'neb',
        targetTitle: '反応経路探索（TS / NEB）',
        badge: '発展 · 高速遷移状態探索',
        bottleneck: 'DFT 直接の NEB は複雑な触媒反応・多経路探索では計算時間が膨大になる',
        whyNext: 'MLIP 上で多数の反応経路候補を高速スクリーニングし、有力な遷移状態だけを DFT で精密検証する。',
        keyRef: 'Unke et al. (2021) / Zarkevich & Johnson (2015)',
      },
      {
        target: 'cgmd',
        targetTitle: '粗視化 MD（CG-MD / DPD）',
        badge: '発展 · さらなる長スケール',
        bottleneck: 'MLIP でも全原子表現のままでは μm・ms スケールの高分子・膜系には届かない',
        whyNext: 'さらに粗視化したビーズ表現（CG-MD / 機械学習粗視化力場）でメソスケールへ接続する。',
        keyRef: 'Souza et al. (2021)',
      },
    ],
  },
  fem: {
    currentSummary: '偏微分方程式（CFD・電磁波/マイクロ波・熱応力・電気化学）をメッシュ離散化して実寸デバイス・反応器を精密解析する。',
    wall: '3D 強連成マルチフィジックス解析は 1 条件で数十分〜数時間かかるため、数千通りの設計最適化・不確実性評価（MCMC）・リアルタイム制御にはそのまま使えない。',
    upstreams: [
      { target: 'md', label: 'MD', role: '粘度 μ(T)・熱伝導率 κ(T)・誘電率 ε*(ω,T) を供給' },
      { target: 'cosmo', label: 'COSMO-RS/SAC', role: '溶解度・相平衡・混合熱を供給' },
      { target: 'dft', label: 'DFT / NEB', role: '反応速度定数 k(T) を供給' },
    ],
    nextSteps: [
      {
        target: 'surrogate',
        targetTitle: 'サロゲートモデル（DACE / PINNs / DeepONet / FNO / MeshGraphNets）',
        badge: '発展 · 1,000 倍超高速化',
        bottleneck: '高忠実度 FEM の反復実行ボトルネックにより多条件最適化・逆問題・デジタルツインが困難',
        whyNext: '少数 FEM 実行から Kriging・PINNs・ニューラルオペレータ・MeshGraphNets を構築し、数ミリ秒で場予測と逆設計を行う。',
        keyRef: 'Sacks (1989) / Raissi (2019) / Lu (2021) / Li (2021) / Pfaff (2021)',
      },
      {
        target: 'ml',
        targetTitle: '機械学習（ML：手法と基礎理論）',
        badge: '統計モデル基礎',
        bottleneck: 'サロゲート構築時の過学習・交差検証・カーネル選択の理論基盤が不可欠',
        whyNext: 'GPR・ランダムフォレスト・正則化・深層学習の基礎を固め、信頼できる代理モデル設計に活かす。',
        keyRef: 'Breiman (2001) / LeCun et al. (2015)',
      },
    ],
  },
  ml: {
    currentSummary: 'ランダムフォレスト・GBDT・SVM・MLP・Transformer 等の汎用学習アルゴリズムと過学習制御・検証理論の土台。',
    wall: '純粋な汎用アルゴリズムのままでは「並進・回転不変性」「エネルギー保存」「PDE 支配法則」「実験コスト最小の自律探索」といった科学特有の要請を満たせない。',
    nextSteps: [
      {
        target: 'mi',
        targetTitle: 'マテリアルズインフォマティクス（MI）',
        badge: '発展 · 材料記述子＆自律探索',
        bottleneck: '生の原子座標やランダム分割では対称性破綻・データリーク（過大評価）が起きる',
        whyNext: '物理対称性記述子・Scaffold 分割・適用領域（AD）・ベイズ最適化で実戦的な材料開発へ展開する。',
        keyRef: 'Butler et al. (2018) / Frazier (2018)',
      },
      {
        target: 'mlip',
        targetTitle: '機械学習ポテンシャル (MLIP)',
        badge: '原子間ポテンシャル特化',
        bottleneck: '一般の NN（ReLU 等）は力の連続微分性・エネルギー保存・E(3) 等変性を満たさない',
        whyNext: '対称性組込み・エネルギー＋力同時学習により、DFT 精度の高速原子間ポテンシャルを構築する。',
        keyRef: 'Behler & Parrinello (2007) / Unke et al. (2021)',
      },
      {
        target: 'surrogate',
        targetTitle: 'サロゲートモデル（PINNs / FNO / MeshGraphNets）',
        badge: '発展 · 物理法則×連続体場',
        bottleneck: '純データ駆動モデルだけでは外挿領域で質量保存や Navier-Stokes 則を破りやすい',
        whyNext: 'PDE 残差損失（PINNs）や関数空間作用素（DeepONet/FNO）・メッシュ GNN で物理整合な超高速連続体予測を実現する。',
        keyRef: 'Karniadakis et al. (2021) / Li et al. (2021)',
      },
      {
        target: 'piml',
        targetTitle: 'Physics-Informed 機械学習（PIML）',
        badge: '発展 · 3 バイアス＆方程式発見',
        bottleneck: '疎・ノイズ付きデータからの外挿、ハミルトン保存則、未知支配方程式の発見は純黒箱 ML では破綻する',
        whyNext: '学習バイアス（PINN）・帰納バイアス（HNN）・スパース回帰（SINDy）で物理法則と機械学習を体系的に融合する。',
        keyRef: 'Karniadakis (2021) / Greydanus (2019) / Brunton (2016)',
      },
    ],
  },
  neb: {
    currentSummary: '最小エネルギー経路（MEP）と 1 次鞍点（遷移状態）を特定し、活性化障壁 E_a と反応速度定数 k(T) を算出する。',
    wall: 'DFT 直接の NEB は多段階反応ネットワークや溶媒効果を含む大規模系では計算コストが急増し、装置スケールの反応収率評価には連続体モデルとの連成が必要。',
    upstreams: [
      { target: 'dft', label: 'DFT', role: '精密なエネルギー勾配の供給元' },
      { target: 'mlip', label: 'MLIP', role: '高速な経路事前探索エンジン' },
    ],
    nextSteps: [
      {
        target: 'mc',
        targetTitle: 'モンテカルロ法（Gillespie / kMC）',
        badge: '反応ネットワーク速度論',
        bottleneck: '個々の素反応障壁 E_a だけでは多段階・競合反応の経時変化と選択率が追えない',
        whyNext: 'NEB で求めた速度定数群を kMC / Gillespie へ入力し、触媒表面や微小反応系の確率的時間発展を解く。',
        keyRef: 'Bortz et al. (1975) / Gillespie (1976)',
      },
      {
        target: 'fem',
        targetTitle: '有限要素法（FEM：CFD 反応器）',
        badge: '実寸反応器へ統合',
        bottleneck: '反応熱によるホットスポットや流速分布は素反応計算だけでは予測できない',
        whyNext: 'Arrhenius 速度則 k(T) を CFD 反応器モデルの発熱・物質収支項へ組み込み、スケールアップ設計を行う。',
        keyRef: 'Keyes et al. (2013)',
      },
    ],
  },
  cgmd: {
    currentSummary: '複数原子をビーズへ粗視化（Martini 3 / DPD）し、全原子 MD を超える nm–μm・μs スケールの自己組織化・界面現象を解く。',
    wall: '自由度を削っているため電子状態・化学結合反応や原子レベルの精密な水素結合は失われ、実寸装置設計には連続体 FEM へのさらなる橋渡しが必要。',
    upstreams: [
      { target: 'md', label: '全原子 MD', role: 'ボトムアップ力場パラメータ・基準構造の供給元' },
      { target: 'cosmo', label: 'COSMO-RS/SAC', role: 'ビーズ間の分配自由エネルギー・親疎水性指標の参照元' },
    ],
    nextSteps: [
      {
        target: 'md',
        targetTitle: 'MDシミュレーション（バックマッピング検証）',
        badge: '全原子精密化',
        bottleneck: '粗視化で見つかった安定集合体（膜・ミセル）の局所原子構造や精密な溶媒和を確認したい',
        whyNext: 'CG 構造を全原子座標へ復元（バックマッピング）し、短時間の全原子 MD / MLIP-MD で詳細検証する。',
        keyRef: 'Souza et al. (2021)',
      },
      {
        target: 'fem',
        targetTitle: '有限要素法（FEM）',
        badge: 'マクロ連続体設計',
        bottleneck: 'メソスケール構造から得た界面張力・レオロジー粘度を装置全体の流れ解析へ繋げたい',
        whyNext: '抽出された非ニュートン粘度・界面特性を構成則として FEM / CFD 解析へ渡す。',
        keyRef: 'Keyes et al. (2013)',
      },
    ],
  },
  surrogate: {
    currentSummary: 'DACE Kriging・PINNs・DeepONet・FNO・MeshGraphNets により、高忠実度 FEM/CFD 解析をミリ秒級へ高速化し逆設計・デジタルツインを実現する。',
    wall: '分布外（W₂ 距離大）では近似誤差が増大するため、最終最適候補点は必ず元の高忠実度 FEM で検算し、アクティブラーニングで逐次補強する閉ループ運用が必須。',
    upstreams: [
      { target: 'fem', label: 'FEM / COMSOL', role: '高忠実度スナップショット教師データの生成元' },
      { target: 'ml', label: '機械学習 (ML)', role: 'ガウス過程・深層学習・正則化の基盤' },
    ],
    nextSteps: [
      {
        target: 'fem',
        targetTitle: '有限要素法（FEM で最終検算）',
        badge: 'アクティブ検算ループ',
        bottleneck: 'サロゲートが提示した最適条件が外挿誤差による偽最適解であるリスクを排除する必要がある',
        whyNext: '最適候補点を元の高忠実度 FEM で 1 回再計算して検証し、誤差が大きければ訓練点へ追加して再学習する。',
        keyRef: 'Sacks et al. (1989) / Raissi et al. (2019)',
      },
      {
        target: 'mi',
        targetTitle: 'マテリアルズインフォマティクス（MI）',
        badge: '発展 · 多目的ベイズ最適化',
        bottleneck: '材料組成×プロセス条件の広大な探索空間を限られた実験・計算回数で攻略したい',
        whyNext: '不確実性 σ(x) を活用した獲得関数（UCB / EI / EHVI）による自律探索ループへ発展させる。',
        keyRef: 'Frazier (2018) / Butler et al. (2018)',
      },
    ],
  },
  mi: {
    currentSummary: '分子・結晶記述子、ベイズ最適化、SHAP 解釈、厳格検証（Scaffold/AD）を統合し、材料探索をデータ駆動で加速する第 4 パラダイム。',
    wall: '純データ駆動モデルは未知の化学空間（AD 外）での外挿信頼性に限界があり、有望候補の物理的裏付けや高価値記述子の供給には第一原理・分子シミュレーションが不可欠。',
    upstreams: [
      { target: 'ml', label: '機械学習 (ML)', role: '学習アルゴリズム・交差検証・過学習制御の土台' },
      { target: 'cosmo', label: 'COSMO-RS/SAC', role: 'σ-moments・活量係数などの物理記述子を供給' },
      { target: 'dft', label: 'DFT', role: 'HOMO/LUMO・形成エネルギー・吸着エネルギーを供給' },
    ],
    nextSteps: [
      {
        target: 'dft',
        targetTitle: 'DFT（候補材料の第一原理検証）',
        badge: '物理メカニズム検証',
        bottleneck: 'MI が提案した新規候補構造が熱力学的に安定か・電子状態が狙い通りかを確かめる必要がある',
        whyNext: 'ベイズ最適化の上位候補を DFT で構造最適化・電子状態検証し、結果を再び MI データセットへ還流させる。',
        keyRef: 'Butler et al. (2018)',
      },
      {
        target: 'mlip',
        targetTitle: '機械学習ポテンシャル (MLIP)',
        badge: '動的安定性スクリーニング',
        bottleneck: '静的エネルギーだけでなく有限温度での構造安定性・イオン拡散能まで高速評価したい',
        whyNext: '汎用 MLIP 基盤モデル（MACE-MP-0 等）で候補群の構造緩和と予備 MD を一括実行する。',
        keyRef: 'Batatia et al. (2024)',
      },
      {
        target: 'surrogate',
        targetTitle: 'サロゲートモデル（装置最適化へ）',
        badge: '発展 · 材料×プロセス統合',
        bottleneck: '優れた材料が見つかっても、実プロセス・装置条件との同時最適化が必要になる',
        whyNext: '材料物性と装置 FEM をサロゲートで結合し、材料からデバイス性能までを一気通貫で逆設計する。',
        keyRef: 'Karniadakis et al. (2021)',
      },
    ],
  },
  piml: {
    currentSummary: '観測・帰納・学習の 3 バイアスにより、PDE 残差（PINN / PI-DeepONet）・保存則構造（HNN）・スパース方程式発見（SINDy）・ベイズ不確実性（B-PINN）を統合する科学 ML 体系。',
    wall: '単一の順問題 PDE だけを高精度に解く場合は従来 FEM の方が高速・堅牢であり、硬い非線形系では損失ランドスケープの悪条件化（スペクトルバイアス）対策が不可欠。',
    upstreams: [
      { target: 'ml', label: '機械学習 (ML)', role: 'L1/L2 正則化・自動微分・深層学習の基礎' },
      { target: 'fem', label: 'FEM', role: '支配 PDE・境界条件・検証用高忠実度ベンチマーク' },
    ],
    nextSteps: [
      {
        target: 'surrogate',
        targetTitle: 'サロゲートモデル（DACE / DeepONet / FNO / MeshGraphNets）',
        badge: '発展 · 実デバイス高速代理計算',
        bottleneck: '標準 PINN は境界条件や形状が変わるたびに再学習が必要になる',
        whyNext: '作用素学習（PI-DeepONet / FNO）やメッシュ GNN へ展開し、多様な設計条件を一括・ミリ秒推論する。',
        keyRef: 'Wang et al. (2021) / Lu et al. (2021) / Li et al. (2021)',
      },
      {
        target: 'mlip',
        targetTitle: '機械学習ポテンシャル (MLIP)',
        badge: '原子スケールの帰納バイアス',
        bottleneck: '分子・結晶系では PDE ではなく E(3) 回転等変性と保存力 F = −∇E の厳密保証が求められる',
        whyNext: 'HNN と同じ「アーキテクチャへの物理組込み」思想を量子原子スケールへ適用した等変 GNN ポテンシャルを学ぶ。',
        keyRef: 'Batzner et al. (2022) / Unke et al. (2021)',
      },
      {
        target: 'fem',
        targetTitle: '有限要素法（FEM：CFD・マイクロ波）',
        badge: '高精度数値検証・ハイブリッド化',
        bottleneck: 'PIML が予測した場や逆推定パラメータを実機設計に使う前に独立した数値誤差検証が必要',
        whyNext: 'ガラーキン FEM メッシュ収束解析と照合し、順問題は FEM・逆問題とデータ同化は PIML で相補的に運用する。',
        keyRef: 'Raissi et al. (2019) / Krishnapriyan et al. (2021)',
      },
    ],
  },
};

const BRIDGE_DATA_EN: Partial<Record<PageId, BridgeSpec>> = {
  math: {
    currentSummary:
      'Builds the shared mathematical language of simulation across four pillars: calculus (gradients & automatic differentiation), linear algebra (eigenvalues, condition numbers & SVD), probability & statistics (Boltzmann distribution, Bayes & autocorrelation), and Fourier transforms.',
    wall: 'Mathematical tools alone do not specify the underlying physical model (electronic interactions, force fields, fluid boundary conditions, or material descriptors)—they come alive when coupled to each physical scale.',
    nextSteps: [
      {
        target: 'dft',
        targetTitle: 'DFT (Density Functional Theory)',
        badge: 'Eigenvalues · Variational Principle · FFT',
        bottleneck: 'Want to see how matrix eigenvalue problems and variational principles power electronic structure calculations',
        whyNext: 'Run the 1D Kohn–Sham eigensolver and SCF convergence curve to see linear algebra and variational calculus applied to quantum chemistry.',
        keyRef: 'Hohenberg & Kohn (1964) / Kohn & Sham (1965)',
      },
      {
        target: 'md',
        targetTitle: 'MD Simulation & Force Fields',
        badge: 'Gradients F = −∇U · Integrators · Autocorrelation',
        bottleneck: 'Want to test force gradients and statistical uncertainty (block averaging) on live particle trajectories',
        whyNext: 'Apply calculus and time-series statistics through velocity Verlet integration, thermostatting, and diffusion calculations in 2D particle dynamics.',
        keyRef: 'Verlet (1967) / Grossfield et al. (2018)',
      },
      {
        target: 'ml',
        targetTitle: 'Machine Learning (Supervised / Unsupervised)',
        badge: 'MAP · L1/L2 · PCA/SVD · Bayes',
        bottleneck: 'Want to see regularization (conditioning) and probabilistic inference in action on regression and classification models',
        whyNext: 'Solidify linear algebra and Bayesian intuition by comparing 8 decision boundaries, L1/L2 regularization, and Gaussian Processes.',
        keyRef: 'Deisenroth et al. (2020) / Rasmussen & Williams (2006)',
      },
    ],
  },
  dft: {
    currentSummary:
      'The first-principles foundation of multiscale modeling, computing binding energies, atomic forces, and surface charge densities directly from electron density n(r).',
    wall: 'With O(N³) scaling, DFT is typically restricted to tens to hundreds of atoms and tens of picoseconds—making direct large-scale MD or multicomponent phase equilibria impractical.',
    nextSteps: [
      {
        target: 'mlip',
        targetTitle: 'Machine Learning Potentials (MLIP)',
        badge: '10⁴–10⁶× Speedup',
        bottleneck: 'DFT’s O(N³) computational cost prevents large-scale, long-time dynamical simulations',
        whyNext: 'Train on DFT energies and atomic forces to achieve near-quantum accuracy at O(N) cost across tens of thousands of atoms and nanosecond timescales.',
        keyRef: 'Behler & Parrinello (2007) / Batzner et al. (2022)',
      },
      {
        target: 'cosmo',
        targetTitle: 'COSMO-RS / COSMO-SAC',
        badge: 'Fast Phase Equilibria & Solubility',
        bottleneck: 'Computing free energies and phase diagrams of multicomponent mixtures directly with DFT/MD can take months',
        whyNext: 'Extract a σ-profile from a single molecular DFT/COSMO calculation and predict activity coefficients across arbitrary temperatures and compositions in milliseconds.',
        keyRef: 'Klamt (1995) / Lin & Sandler (2002)',
      },
      {
        target: 'neb',
        targetTitle: 'Reaction Pathway Search (TS / NEB)',
        badge: 'Advanced · Transition States',
        bottleneck: 'Standard geometry optimization alone cannot locate reaction barriers (first-order saddle points) or activation energies',
        whyNext: 'Locate the minimum energy path (MEP) connecting reactants and products and evaluate reaction rate constants k(T) via the Eyring equation.',
        keyRef: 'Zarkevich & Johnson (2015)',
      },
    ],
  },
  md: {
    currentSummary:
      'Integrates Newton’s equations of motion in time to directly measure dynamical transport properties (diffusion, viscosity, permittivity) and structural evolution.',
    wall: 'Standard classical force fields cannot break or form chemical bonds, and the Δt ≈ 1 fs timestep limit makes millisecond timescales and rare events difficult to sample.',
    upstreams: [
      { target: 'dft', label: 'DFT', role: 'Supplies partial charges, force-field parameters & AIMD forces' },
      { target: 'mlip', label: 'MLIP', role: 'Supplies quantum-accurate reactive potentials' },
    ],
    nextSteps: [
      {
        target: 'mlip',
        targetTitle: 'Machine Learning Potentials (MLIP)',
        badge: 'Reactive & Quantum Accuracy',
        bottleneck: 'Classical harmonic force fields cannot capture bond rearrangement or complex electronic polarization',
        whyNext: 'Swap the classical force field for a DFT-trained MLIP to unlock large-scale reactive MD simulations.',
        keyRef: 'Unke et al. (2021) / Batzner et al. (2022)',
      },
      {
        target: 'mc',
        targetTitle: 'Monte Carlo (MC / Gillespie)',
        badge: 'Rare Events & Adsorption Equilibria',
        bottleneck: 'Bound to physical trajectories, MD converges slowly across high free-energy barriers and gas-adsorption equilibria',
        whyNext: 'Use particle insertions/deletions (GCMC), flat-histogram sampling (Wang–Landau), and rejection-free stochastic kinetics (BKL/Gillespie).',
        keyRef: 'Metropolis (1953) / Gillespie (1976) / Wang-Landau (2001)',
      },
      {
        target: 'cgmd',
        targetTitle: 'Coarse-Grained MD (CG-MD / DPD)',
        badge: 'Advanced · Mesoscale',
        bottleneck: 'All-atom MD is prohibitively expensive for microsecond micelle or membrane self-assembly across millions of atoms',
        whyNext: 'Group 2–4 heavy atoms per bead to increase Δt by 10–20× and track mesoscale self-assembly directly.',
        keyRef: 'Souza et al. (2021 Martini 3) / Español & Warren (2017)',
      },
      {
        target: 'fem',
        targetTitle: 'Finite Element Method (FEM)',
        badge: 'Bridge to Reactor Scale',
        bottleneck: 'Microscopic viscosity, thermal conductivity, and permittivity alone cannot reveal flow profiles or temperature hotspots inside a full reactor',
        whyNext: 'Pass MD-computed transport properties μ(T), κ(T), and ε*(ω,T) into continuum PDEs to design real-scale equipment.',
        keyRef: 'Keyes et al. (2013)',
      },
    ],
  },
  mc: {
    currentSummary:
      'Uses stochastic sampling to evaluate equilibrium thermodynamics (Metropolis / GCMC / Wang–Landau) and discrete stochastic reaction kinetics (BKL / Gillespie) rigorously.',
    wall: 'Equilibrium MC Markov-chain steps do not correspond to real physical time—so transport properties like diffusion and viscosity are inaccessible—and exhaustively sampling multicomponent liquid mixtures is costly.',
    nextSteps: [
      {
        target: 'md',
        targetTitle: 'MD Simulation & Force Fields',
        badge: 'Real-Time Dynamics',
        bottleneck: 'Equilibrium MC cannot evaluate time-correlation functions for diffusion, viscosity, or dielectric relaxation',
        whyNext: 'Follow real-time Newtonian trajectories (Verlet / Nosé / Parrinello–Rahman) to measure dynamical properties directly.',
        keyRef: 'Verlet (1967) / Nosé (1984)',
      },
      {
        target: 'cosmo',
        targetTitle: 'COSMO-RS / COSMO-SAC',
        badge: 'Rapid Fluid Phase Equilibria',
        bottleneck: 'Running GCMC or Gibbs-ensemble MC across hundreds of candidate solvents is computationally expensive',
        whyNext: 'Use surface-segment statistical thermodynamics to screen solubility and VLE across 1,000 solvents in minutes.',
        keyRef: 'Klamt (1995, 2011) / Lin & Sandler (2002)',
      },
    ],
  },
  cosmo: {
    currentSummary:
      'Combines single-molecule quantum-chemical σ-profiles with statistical thermodynamics to predict activity coefficients, solubility, VLE/LLE, and log P for arbitrary mixtures at lightning speed.',
    wall: 'Focused strictly on equilibrium thermodynamics, it cannot resolve reactor-scale fluid flow, heating non-uniformity, dynamical viscoelasticity, or multi-objective discovery over unknown chemical spaces.',
    upstreams: [
      { target: 'dft', label: 'DFT', role: 'Supplies σ-profiles in an ideal conductor (ε = ∞)' },
    ],
    nextSteps: [
      {
        target: 'fem',
        targetTitle: 'Finite Element Method (FEM: CFD & Microwave)',
        badge: 'Process & Reactor Design',
        bottleneck: 'Equilibrium properties (solubility, mixing enthalpy, partition coefficients) alone cannot design reactor heat transfer, flow, or microwave heating',
        whyNext: 'Hand off COSMO-selected solvents and phase equilibria to FEM reactor models to optimize thermal uniformity and extraction efficiency.',
        keyRef: 'Keyes et al. (2013) / Dickinson et al. (2014)',
      },
      {
        target: 'mi',
        targetTitle: 'Materials Informatics (MI)',
        badge: 'Advanced · σ-Moments Discovery',
        bottleneck: 'Complex membrane permeation, soil sorption, or confounded experimental datasets often retain systematic bias in pure physics models',
        whyNext: 'Feed COSMO-RS σ-moments as physics-based descriptors into ML and Bayesian optimization for accurate small-data prediction and discovery.',
        keyRef: 'Klamt (2011) / Butler et al. (2018)',
      },
      {
        target: 'md',
        targetTitle: 'MD Simulation & Force Fields',
        badge: 'Local Structure & Transport',
        bottleneck: 'The independent-segment approximation misses steric-hindered local coordination as well as dynamical viscosity and diffusivity',
        whyNext: 'Run all-atom MD only on the top solvent candidates shortlisted by COSMO to validate solvation shells and transport properties.',
        keyRef: 'Plimpton (1995)',
      },
    ],
  },
  mlip: {
    currentSummary:
      'Learns DFT energies and atomic forces via symmetry-preserving architectures (e.g., E(3)-equivariant GNNs), uniting quantum accuracy with classical force-field speed.',
    wall: 'By itself an MLIP is only a static potential energy surface—producing material properties or reaction rates requires driving MD or NEB and refitting extrapolation regimes with DFT.',
    upstreams: [
      { target: 'dft', label: 'DFT', role: 'Supplies consistent single-level energy & force labels' },
      { target: 'ml', label: 'Machine Learning (ML)', role: 'Provides regularization, kernel & deep-learning foundations' },
    ],
    nextSteps: [
      {
        target: 'md',
        targetTitle: 'MD Simulation & Force Fields',
        badge: 'Large-Scale, Long-Time Runs',
        bottleneck: 'Low test force RMSE alone does not guarantee stable long trajectories or accurate transport coefficients without running MD',
        whyNext: 'Deploy the trained MLIP in engines like LAMMPS to measure diffusivity, phase transitions, and reactive dynamics on nanosecond timescales.',
        keyRef: 'Fu et al. (2023) / Batzner et al. (2022)',
      },
      {
        target: 'neb',
        targetTitle: 'Reaction Pathway Search (TS / NEB)',
        badge: 'Advanced · Fast TS Screening',
        bottleneck: 'Direct DFT-NEB becomes prohibitively costly for multi-pathway catalytic reaction networks',
        whyNext: 'Rapidly screen candidate pathways on the MLIP surface, then refine only the most promising transition states with DFT.',
        keyRef: 'Unke et al. (2021) / Zarkevich & Johnson (2015)',
      },
      {
        target: 'cgmd',
        targetTitle: 'Coarse-Grained MD (CG-MD / DPD)',
        badge: 'Advanced · Longer Scales',
        bottleneck: 'Even with MLIPs, all-atom representations cannot reach micrometer and millisecond polymer/membrane scales',
        whyNext: 'Coarsen into bead-level representations (CG-MD or ML coarse-grained potentials) to bridge into the mesoscale.',
        keyRef: 'Souza et al. (2021)',
      },
    ],
  },
  fem: {
    currentSummary:
      'Discretizes coupled PDEs (CFD, electromagnetics/microwave, thermal stress, electrochemistry) on computational meshes to analyze full-scale devices and reactors.',
    wall: 'Each 3D strongly coupled multiphysics solve can take tens of minutes to hours, ruling out direct thousand-point design optimization, MCMC uncertainty quantification, or real-time control.',
    upstreams: [
      { target: 'md', label: 'MD', role: 'Supplies viscosity μ(T), thermal conductivity κ(T) & permittivity ε*(ω,T)' },
      { target: 'cosmo', label: 'COSMO-RS/SAC', role: 'Supplies solubility, phase equilibria & mixing enthalpy' },
      { target: 'dft', label: 'DFT / NEB', role: 'Supplies reaction rate constants k(T)' },
    ],
    nextSteps: [
      {
        target: 'surrogate',
        targetTitle: 'Surrogate Models (DACE / PINNs / DeepONet / FNO / MeshGraphNets)',
        badge: 'Advanced · >1,000× Speedup',
        bottleneck: 'Repeated high-fidelity FEM runs bottleneck design optimization, inverse problems, and digital twins',
        whyNext: 'Build Kriging, PINNs, neural operators, or MeshGraphNets from sparse FEM snapshots for millisecond field prediction and inverse design.',
        keyRef: 'Sacks (1989) / Raissi (2019) / Lu (2021) / Li (2021) / Pfaff (2021)',
      },
      {
        target: 'ml',
        targetTitle: 'Machine Learning (ML Theory & Methods)',
        badge: 'Statistical Modeling Foundations',
        bottleneck: 'Reliable surrogate construction requires sound grounding in overfitting control, cross-validation, and kernel selection',
        whyNext: 'Strengthen foundations in GPR, Random Forests, regularization, and neural networks to build trustworthy surrogates.',
        keyRef: 'Breiman (2001) / LeCun et al. (2015)',
      },
    ],
  },
  ml: {
    currentSummary:
      'Provides general-purpose learning algorithms (Random Forests, GBDT, SVM, MLP, Transformers) alongside overfitting control and validation theory.',
    wall: 'Generic black-box algorithms do not automatically obey domain-specific physics—such as rotational/translational symmetry, energy conservation, PDE laws, or cost-aware autonomous search.',
    nextSteps: [
      {
        target: 'mi',
        targetTitle: 'Materials Informatics (MI)',
        badge: 'Advanced · Descriptors & Autonomous Search',
        bottleneck: 'Raw atomic coordinates and naive random splits cause symmetry violations and severe data leakage',
        whyNext: 'Combine symmetry-invariant descriptors, scaffold splitting, applicability domains (AD), and Bayesian optimization for practical materials discovery.',
        keyRef: 'Butler et al. (2018) / Frazier (2018)',
      },
      {
        target: 'mlip',
        targetTitle: 'Machine Learning Potentials (MLIP)',
        badge: 'Specialized Atomic Potentials',
        bottleneck: 'Standard ReLU networks violate smooth differentiability of forces, energy conservation, and E(3) equivariance',
        whyNext: 'Use symmetry-adapted architectures and joint energy + force training to build DFT-accurate interatomic potentials.',
        keyRef: 'Behler & Parrinello (2007) / Unke et al. (2021)',
      },
      {
        target: 'surrogate',
        targetTitle: 'Surrogate Models (PINNs / FNO / MeshGraphNets)',
        badge: 'Advanced · Physics × Continuum Fields',
        bottleneck: 'Purely data-driven regressors readily violate mass conservation or Navier–Stokes physics under extrapolation',
        whyNext: 'Incorporate PDE residuals (PINNs), function-space operators (DeepONet/FNO), and mesh GNNs for physically consistent millisecond field solvers.',
        keyRef: 'Karniadakis et al. (2021) / Li et al. (2021)',
      },
      {
        target: 'piml',
        targetTitle: 'Physics-Informed Machine Learning (PIML)',
        badge: 'Advanced · 3 Biases & Equation Discovery',
        bottleneck: 'Pure black-box ML fails at extrapolating from sparse/noisy data, conserving Hamiltonian energy, or discovering governing equations',
        whyNext: 'Unify learning bias (PINNs), inductive bias (HNNs), and sparse regression (SINDy) to embed physics systematically into ML.',
        keyRef: 'Karniadakis (2021) / Greydanus (2019) / Brunton (2016)',
      },
    ],
  },
  neb: {
    currentSummary:
      'Pinpoints minimum energy paths (MEPs) and first-order saddle points (transition states) to calculate activation barriers E_a and rate constants k(T).',
    wall: 'Direct DFT-NEB becomes expensive for large multi-step networks or explicit solvation, and predicting reactor yields requires coupling kinetics to continuum transport.',
    upstreams: [
      { target: 'dft', label: 'DFT', role: 'Supplies accurate energy gradients along the path' },
      { target: 'mlip', label: 'MLIP', role: 'Fast pre-screening engine for candidate pathways' },
    ],
    nextSteps: [
      {
        target: 'mc',
        targetTitle: 'Monte Carlo (Gillespie / kMC)',
        badge: 'Reaction-Network Kinetics',
        bottleneck: 'Individual elementary barriers E_a alone do not capture competing multi-step time evolution and selectivity',
        whyNext: 'Feed NEB-derived rate constants into kMC / Gillespie solvers to simulate stochastic time evolution on catalyst surfaces or microreactors.',
        keyRef: 'Bortz et al. (1975) / Gillespie (1976)',
      },
      {
        target: 'fem',
        targetTitle: 'Finite Element Method (FEM: CFD Reactors)',
        badge: 'Full-Scale Reactor Integration',
        bottleneck: 'Elementary reaction energetics alone cannot predict thermal hotspots or velocity distributions inside a reactor',
        whyNext: 'Embed Arrhenius rate laws k(T) into CFD heat and mass balance equations for reactor scale-up design.',
        keyRef: 'Keyes et al. (2013)',
      },
    ],
  },
  cgmd: {
    currentSummary:
      'Groups multiple atoms into coarse-grained beads (Martini 3 / DPD) to reach nm–μm and μs mesoscale self-assembly and interfacial phenomena beyond all-atom MD.',
    wall: 'Eliminating atomistic degrees of freedom removes electronic chemistry and fine-grained hydrogen bonding, while full-equipment design requires bridging up to continuum FEM.',
    upstreams: [
      { target: 'md', label: 'All-Atom MD', role: 'Supplies bottom-up parameters & reference structures' },
      { target: 'cosmo', label: 'COSMO-RS/SAC', role: 'Reference for bead partitioning free energies & polarity' },
    ],
    nextSteps: [
      {
        target: 'md',
        targetTitle: 'MD Simulation (Backmapping Validation)',
        badge: 'Atomistic Refinement',
        bottleneck: 'Need to verify local atomic contacts and exact solvation inside self-assembled membranes or micelles found at the CG level',
        whyNext: 'Reconstruct all-atom coordinates (backmapping) from CG snapshots and validate with short all-atom MD or MLIP-MD.',
        keyRef: 'Souza et al. (2021)',
      },
      {
        target: 'fem',
        targetTitle: 'Finite Element Method (FEM)',
        badge: 'Macroscopic Continuum Design',
        bottleneck: 'Want to propagate mesoscale interfacial tension and rheological viscosity into device-wide fluid simulations',
        whyNext: 'Pass extracted non-Newtonian constitutive relations and interfacial properties into FEM / CFD solvers.',
        keyRef: 'Keyes et al. (2013)',
      },
    ],
  },
  surrogate: {
    currentSummary:
      'Uses DACE Kriging, PINNs, DeepONet, FNO, and MeshGraphNets to accelerate high-fidelity FEM/CFD solves to millisecond latencies for inverse design and digital twins.',
    wall: 'Approximation error grows out-of-distribution (large W₂ distance), so optimal candidates must always be verified with the original high-fidelity FEM solver in a closed active-learning loop.',
    upstreams: [
      { target: 'fem', label: 'FEM / COMSOL', role: 'Generates high-fidelity training snapshots' },
      { target: 'ml', label: 'Machine Learning (ML)', role: 'Foundations in Gaussian Processes, deep learning & regularization' },
    ],
    nextSteps: [
      {
        target: 'fem',
        targetTitle: 'Finite Element Method (Final Verification)',
        badge: 'Active Verification Loop',
        bottleneck: 'Must rule out false optima caused by surrogate extrapolation errors before committing to a design',
        whyNext: 'Re-evaluate the proposed optimum with one high-fidelity FEM solve; if error is large, append it to the training set and retrain.',
        keyRef: 'Sacks et al. (1989) / Raissi et al. (2019)',
      },
      {
        target: 'mi',
        targetTitle: 'Materials Informatics (MI)',
        badge: 'Advanced · Multi-Objective Bayesian Opt.',
        bottleneck: 'Need to explore vast coupled material-composition × process-condition spaces under a tight evaluation budget',
        whyNext: 'Extend uncertainty σ(x) into autonomous acquisition loops (UCB / EI / EHVI) for joint material-and-process optimization.',
        keyRef: 'Frazier (2018) / Butler et al. (2018)',
      },
    ],
  },
  mi: {
    currentSummary:
      'Integrates molecular/crystal descriptors, Bayesian optimization, SHAP explainability, and rigorous validation (Scaffold/AD) to accelerate data-driven materials discovery.',
    wall: 'Purely data-driven models lose reliability outside their applicability domain (AD); first-principles and atomistic simulations remain indispensable for physical validation and rich descriptors.',
    upstreams: [
      { target: 'ml', label: 'Machine Learning (ML)', role: 'Algorithms, cross-validation & overfitting control' },
      { target: 'cosmo', label: 'COSMO-RS/SAC', role: 'Supplies σ-moments & activity-coefficient descriptors' },
      { target: 'dft', label: 'DFT', role: 'Supplies HOMO/LUMO, formation & adsorption energies' },
    ],
    nextSteps: [
      {
        target: 'dft',
        targetTitle: 'DFT (First-Principles Candidate Verification)',
        badge: 'Physical Mechanism Check',
        bottleneck: 'Must verify whether MI-proposed structures are thermodynamically stable and exhibit the targeted electronic properties',
        whyNext: 'Relax top Bayesian-optimization candidates with DFT and feed validated results back into the MI dataset.',
        keyRef: 'Butler et al. (2018)',
      },
      {
        target: 'mlip',
        targetTitle: 'Machine Learning Potentials (MLIP)',
        badge: 'Dynamical Stability Screening',
        bottleneck: 'Need fast evaluation of finite-temperature structural stability and ionic diffusivity beyond static 0 K energies',
        whyNext: 'Use universal MLIP foundation models (e.g., MACE-MP-0) for high-throughput relaxation and preliminary MD screening.',
        keyRef: 'Batatia et al. (2024)',
      },
      {
        target: 'surrogate',
        targetTitle: 'Surrogate Models (Device Co-Optimization)',
        badge: 'Advanced · Material × Process Coupling',
        bottleneck: 'Even an optimal material must be co-optimized with real process and reactor operating conditions',
        whyNext: 'Couple material descriptors and device FEM via surrogates for end-to-end material-to-device inverse design.',
        keyRef: 'Karniadakis et al. (2021)',
      },
    ],
  },
  piml: {
    currentSummary:
      'Unifies observational, inductive, and learning biases across PDE residuals (PINN / PI-DeepONet), conservation-preserving architectures (HNN), sparse equation discovery (SINDy), and Bayesian uncertainty (B-PINN).',
    wall: 'For solving a single well-posed forward PDE to high precision, classical FEM remains faster and more robust; stiff nonlinear systems also require careful mitigation of ill-conditioned loss landscapes (spectral bias).',
    upstreams: [
      { target: 'ml', label: 'Machine Learning (ML)', role: 'L1/L2 regularization, automatic differentiation & deep learning' },
      { target: 'fem', label: 'FEM', role: 'Governing PDEs, boundary conditions & high-fidelity benchmarks' },
    ],
    nextSteps: [
      {
        target: 'surrogate',
        targetTitle: 'Surrogate Models (DACE / DeepONet / FNO / MeshGraphNets)',
        badge: 'Advanced · Real-Device Fast Proxies',
        bottleneck: 'Standard PINNs require retraining whenever boundary conditions or geometries change',
        whyNext: 'Scale up to operator learning (PI-DeepONet / FNO) or mesh GNNs for instant millisecond inference across families of designs.',
        keyRef: 'Wang et al. (2021) / Lu et al. (2021) / Li et al. (2021)',
      },
      {
        target: 'mlip',
        targetTitle: 'Machine Learning Potentials (MLIP)',
        badge: 'Atomistic Inductive Bias',
        bottleneck: 'Molecular and crystal systems require exact E(3) rotational equivariance and conservative forces F = −∇E rather than continuum PDEs',
        whyNext: 'Apply the same physics-in-the-architecture philosophy as HNNs at the quantum-atomistic scale via equivariant GNN potentials.',
        keyRef: 'Batzner et al. (2022) / Unke et al. (2021)',
      },
      {
        target: 'fem',
        targetTitle: 'Finite Element Method (FEM: CFD & Microwave)',
        badge: 'High-Accuracy Verification & Hybrids',
        bottleneck: 'PIML-predicted fields and inferred parameters require independent numerical error verification before engineering deployment',
        whyNext: 'Cross-check against Galerkin FEM mesh convergence, combining FEM for forward solves with PIML for inverse problems and data assimilation.',
        keyRef: 'Raissi et al. (2019) / Krishnapriyan et al. (2021)',
      },
    ],
  },
};

export const MultiscaleBridgeNav: React.FC<{ current: PageId }> = ({ current }) => {
  const { navigate } = useAppNavigation();
  const { isEn, t } = useLanguage();
  const spec = (isEn ? BRIDGE_DATA_EN[current] : undefined) ?? BRIDGE_DATA[current];
  if (!spec) return null;

  return (
    <section
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        borderLeft: '4px solid var(--accent)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <GitBranch size={19} className="text-accent" />{' '}
          {t(
            'なぜ次の手法が必要になったか？（マルチスケール対比ナビ）',
            'Why Move to the Next Method? (Multiscale Bridge Navigator)'
          )}
        </h2>
        <span className="badge badge-intermediate">
          {t('スケール架橋・トレードオフ', 'Cross-Scale Bridges & Trade-offs')}
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 10,
        }}
      >
        <div
          style={{
            padding: '10px 13px',
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            fontSize: '0.84rem',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 4, color: 'var(--emerald)' }}>
            {t('この手法の守備範囲', 'Scope & Strengths of This Method')}
          </div>
          <div className="text-secondary">{spec.currentSummary}</div>
        </div>
        <div
          style={{
            padding: '10px 13px',
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            fontSize: '0.84rem',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 4, color: 'var(--rose)' }}>
            {t('突き当たる壁（次の手法が必要な理由）', 'Key Bottlenecks (Why the Next Method Is Needed)')}
          </div>
          <div className="text-secondary">{spec.wall}</div>
        </div>
      </div>

      {spec.upstreams && spec.upstreams.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: '0.8rem' }}>
          <span className="text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
            <Layers size={14} /> {t('上流・入力データの供給元：', 'Upstream Data & Parameter Sources:')}
          </span>
          {spec.upstreams.map((u) => (
            <button
              key={u.target + u.label}
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => navigate(u.target)}
              title={u.role}
              style={{ fontSize: '0.76rem' }}
            >
              {isEn ? `${u.label} (${u.role})` : `${u.label}（${u.role}）`}
            </button>
          ))}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 10,
        }}
      >
        {spec.nextSteps.map((step) => (
          <div
            key={step.target}
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: 7,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 800, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Compass size={14} className="text-accent" /> {step.targetTitle}
              </span>
              <span className="badge badge-beginner" style={{ fontSize: '0.68rem' }}>
                {step.badge}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <strong>{t('課題：', 'Challenge: ')}</strong>
              {step.bottleneck}
            </div>
            <div className="text-secondary" style={{ fontSize: '0.81rem', flex: 1 }}>
              <strong>{t('解決：', 'Solution: ')}</strong>
              {step.whyNext}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
              <span className="mono text-muted" style={{ fontSize: '0.7rem' }}>
                {step.keyRef}
              </span>
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => navigate(step.target)}
              >
                {t('次へ進む', 'Explore Next')} <ArrowRight size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
