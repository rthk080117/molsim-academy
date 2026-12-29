export type TheoryTopicKey =
  | 'dft'
  | 'md'
  | 'mc'
  | 'cosmo'
  | 'mlip'
  | 'fem'
  | 'ml'
  | 'mi'
  | 'math'
  | 'neb'
  | 'cgmd'
  | 'surrogate'
  | 'piml';

export interface DerivationStep {
  stepJa: string;
  stepEn: string;
  tex?: string;
}

export interface WorkedExample {
  titleJa: string;
  titleEn: string;
  problemJa: string;
  problemEn: string;
  solutionStepsJa: string[];
  solutionStepsEn: string[];
  answerTex?: string;
}

export interface MisconceptionPair {
  mythJa: string;
  mythEn: string;
  truthJa: string;
  truthEn: string;
}

export interface TheoryCompanionPack {
  topic: TheoryTopicKey;
  derivationTitleJa: string;
  derivationTitleEn: string;
  derivationSteps: DerivationStep[];
  workedExample: WorkedExample;
  misconceptions: MisconceptionPair[];
}

export const THEORY_COMPANION_PACKS: Record<TheoryTopicKey, TheoryCompanionPack> = {
  dft: {
    topic: 'dft',
    derivationTitleJa: '変分原理から Kohn-Sham 方程式を導く 4 ステップ',
    derivationTitleEn: '4-Step Derivation of the Kohn–Sham Equations from the Variational Principle',
    derivationSteps: [
      {
        stepJa: '① Hohenberg-Kohn の定理により、全エネルギーは 3 次元電子密度 n(r) の汎関数として書ける。未知の相互作用運動エネルギー T[n] を「仮想の非相互作用電子の運動エネルギー T_s[n]」と残り（交換相関 E_xc[n]）に分解する。',
        stepEn: '① By Hohenberg–Kohn, total energy is a functional of 3D density n(r). Split the exact interacting kinetic energy T[n] into a fictitious non-interacting kinetic energy T_s[n] plus the remainder absorbed into E_xc[n].',
        tex: 'E[n] = T_s[\\{\\psi_i\\}] + \\int v_{\\mathrm{ext}}(\\mathbf{r})n(\\mathbf{r})\\,d\\mathbf{r} + \\frac{1}{2}\\iint \\frac{n(\\mathbf{r})n(\\mathbf{r}\')}{|\\mathbf{r}-\\mathbf{r}\'|}\\,d\\mathbf{r}\\,d\\mathbf{r}\' + E_{\\mathrm{xc}}[n]',
      },
      {
        stepJa: '② 電子数保存の正規直交制約 ∫ψ_i*(r)ψ_j(r)dr = δ_ij にラグランジュ未定乗数 ε_ij を掛け、エネルギー汎関数を軌道 ψ_i*(r) に関して汎関数微分して 0 とおく。',
        stepEn: '② Enforce orbital orthonormality ∫ψ_i*(r)ψ_j(r)dr = δ_ij with Lagrange multipliers ε_ij and take the functional derivative δ/δψ_i*(r) = 0.',
        tex: '\\frac{\\delta}{\\delta \\psi_i^*(\\mathbf{r})}\\left[ E[n] - \\sum_{i,j}\\varepsilon_{ij}\\left(\\int \\psi_i^*\\psi_j\\,d\\mathbf{r} - \\delta_{ij}\\right)\\right] = 0',
      },
      {
        stepJa: '③ 連鎖律 δE/δψ_i* = (δE/δn)(∂n/∂ψ_i*) = (δE/δn)ψ_i を適用すると、単一電子の有効ポテンシャル v_eff(r) = v_ext + v_H + v_xc が自然に現れる。',
        stepEn: '③ Applying the functional chain rule δE/δψ_i* = (δE/δn)ψ_i yields the single-particle effective potential v_eff(r) = v_ext + v_H + v_xc.',
        tex: '\\left[-\\frac{1}{2}\\nabla^2 + v_{\\mathrm{ext}}(\\mathbf{r}) + v_H(\\mathbf{r}) + v_{\\mathrm{xc}}(\\mathbf{r})\\right]\\psi_i(\\mathbf{r}) = \\varepsilon_i\\psi_i(\\mathbf{r}), \\quad v_{\\mathrm{xc}}(\\mathbf{r}) = \\frac{\\delta E_{\\mathrm{xc}}[n]}{\\delta n(\\mathbf{r})}',
      },
      {
        stepJa: '④ v_H と v_xc 自身が求めるべき密度 n(r) = Σ f_i |ψ_i(r)|² に依存するため、入力密度と出力密度が一致するまで反復する自己無撞着（SCF）ループが必要になる。',
        stepEn: '④ Because v_H and v_xc depend on the output density n(r) = Σ f_i |ψ_i(r)|², the equations must be solved iteratively in a Self-Consistent Field (SCF) loop until ρ_in ≈ ρ_out.',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：平面波カットオフ E_cut から空間分解能 Δx を見積もる',
      titleEn: 'Worked Example: Estimating Real-Space Grid Resolution Δx from Plane-Wave Cutoff E_cut',
      problemJa: 'VASP で平面波カットオフを E_cut = 400 eV と設定したとき、表現できる最大波数 G_max と最短波長（空間分解能の目安）λ_min = 2π/G_max はおよそ何 Å か？（単位換算：ℏ²/(2m_e) ≈ 3.810 eV·Å²）',
      problemEn: 'In VASP with E_cut = 400 eV, what are the maximum wavevector G_max and shortest resolved wavelength λ_min = 2π/G_max in Å? (Given ℏ²/(2m_e) ≈ 3.810 eV·Å².)',
      solutionStepsJa: [
        'カットオフ条件 (ℏ²/2m_e) G_max² = E_cut より、G_max = √(400 / 3.810) ≈ √105.0 ≈ 10.25 Å⁻¹。',
        '対応する最短波長 λ_min = 2π / G_max ≈ 6.283 / 10.25 ≈ 0.61 Å（実空間グリッド間隔は約 λ_min/2 ≈ 0.30 Å）。',
        'したがって結合長 1.0–1.5 Å の価電子雲は十分に解像できるが、内核電子の 0.01 Å 級の鋭い振動は解像不能→擬ポテンシャル（PAW）が必須である理由が数値で理解できる。',
      ],
      solutionStepsEn: [
        'From (ℏ²/2m_e) G_max² = E_cut: G_max = √(400 / 3.810) ≈ 10.25 Å⁻¹.',
        'Shortest wavelength λ_min = 2π / G_max ≈ 6.283 / 10.25 ≈ 0.61 Å (grid spacing ~0.30 Å).',
        'This resolves valence bonds (~1.0–1.5 Å) smoothly while explaining numerically why sharp core oscillations (~0.01 Å) require PAW/pseudopotentials.',
      ],
      answerTex: 'G_{\\max} \\approx 10.25\\;\\text{\\AA}^{-1}, \\qquad \\lambda_{\\min} = \\frac{2\\pi}{G_{\\max}} \\approx 0.61\\;\\text{\\AA}',
    },
    misconceptions: [
      {
        mythJa: 'Kohn-Sham 固有値 ε_i の総和 Σ f_i ε_i がそのまま系の全エネルギー E_tot である。',
        mythEn: 'The total energy E_tot simply equals the sum of occupied Kohn–Sham eigenvalues Σ f_i ε_i.',
        truthJa: 'Σ f_i ε_i は電子間 Hartree 斥力を二重計上してしまうため、E_tot = Σ f_i ε_i − E_H + E_xc − ∫v_xc n dr と二重計上補正を引く必要があります。',
        truthEn: 'Σ f_i ε_i double-counts Hartree repulsion; you must subtract double-counting terms: E_tot = Σ f_i ε_i − E_H + E_xc − ∫v_xc n dr.',
      },
      {
        mythJa: 'DFT は近似理論なので、どれほど正確な汎関数を見つけても厳密解には到達できない。',
        mythEn: 'DFT is fundamentally an approximate theory that can never reach the exact ground-state energy.',
        truthJa: 'Hohenberg-Kohn 定理と Kohn-Sham 枠組み自体は原理的に厳密です。近似が入っているのは未知の交換相関汎関数 E_xc[n] のみです。',
        truthEn: 'The Hohenberg–Kohn and Kohn–Sham formulations are formally exact; approximations enter solely through the unknown exchange–correlation functional E_xc[n].',
      },
    ],
  },

  md: {
    topic: 'md',
    derivationTitleJa: 'テイラー展開から Velocity Verlet 法とシンプレクティック性を導く',
    derivationTitleEn: 'Deriving Velocity Verlet & Time Reversibility from Taylor Expansions',
    derivationSteps: [
      {
        stepJa: '① 時刻 t から前向き (+Δt) と後ろ向き (−Δt) に位置 r(t) を 3 次までテイラー展開する。',
        stepEn: '① Expand position r(t) forward (+Δt) and backward (−Δt) to 3rd order.',
        tex: '\\mathbf{r}(t\\pm\\Delta t) = \\mathbf{r}(t) \\pm \\mathbf{v}(t)\\Delta t + \\frac{1}{2}\\mathbf{a}(t)\\Delta t^2 \\pm \\frac{1}{6}\\dot{\\mathbf{a}}(t)\\Delta t^3 + O(\\Delta t^4)',
      },
      {
        stepJa: '② 2 式を足し合わせると奇数次項（v と ȧ）が完全相殺し、速度を使わない基本 Verlet 式（誤差 O(Δt⁴)）が得られる。',
        stepEn: '② Adding both equations cancels odd terms exactly, yielding classic Verlet with O(Δt⁴) local position error.',
        tex: '\\mathbf{r}(t+\\Delta t) = 2\\mathbf{r}(t) - \\mathbf{r}(t-\\Delta t) + \\mathbf{a}(t)\\Delta t^2 + O(\\Delta t^4)',
      },
      {
        stepJa: '③ 位置を 2 次まで更新して新時刻の力 a(t+Δt) = F(r(t+Δt))/m を 1 回だけ評価し、台形則で速度を更新すると Velocity Verlet が完成する。',
        stepEn: '③ Advancing r to 2nd order, evaluating forces once at t+Δt, and updating v via the trapezoidal rule gives Velocity Verlet.',
        tex: '\\mathbf{r}(t+\\Delta t) = \\mathbf{r}(t) + \\mathbf{v}(t)\\Delta t + \\frac{1}{2}\\mathbf{a}(t)\\Delta t^2, \\qquad \\mathbf{v}(t+\\Delta t) = \\mathbf{v}(t) + \\frac{\\mathbf{a}(t)+\\mathbf{a}(t+\\Delta t)}{2}\\Delta t',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：MSD の傾きから水の自己拡散係数 D を算出する',
      titleEn: 'Worked Example: Extracting Water Self-Diffusivity D from the MSD Slope',
      problemJa: '3次元 MD で平均二乗変位 MSD(t) の線形領域をフィットしたところ、Δt = 100 ps の間に MSD が 1.38 nm² 増加した。アインシュタイン関係式から自己拡散係数 D [m²/s] を求めよ。',
      problemEn: 'In 3D MD, the linear diffusive regime shows MSD increasing by 1.38 nm² over Δt = 100 ps. Find self-diffusivity D in m²/s.',
      solutionStepsJa: [
        '3次元アインシュタイン関係式 MSD(t) = 6Dt より、D = ΔMSD / (6 Δt)。',
        'SI 単位へ換算：ΔMSD = 1.38 × 10⁻¹⁸ m²、Δt = 100 × 10⁻¹² s = 1.0 × 10⁻¹⁰ s。',
        'D = (1.38 × 10⁻¹⁸) / (6 × 1.0 × 10⁻¹⁰) = 2.30 × 10⁻⁹ m²/s（室温純水の実験値 2.30 × 10⁻⁹ m²/s に一致！）。',
      ],
      solutionStepsEn: [
        'By the 3D Einstein relation MSD(t) = 6Dt, D = ΔMSD / (6 Δt).',
        'Convert to SI: ΔMSD = 1.38 × 10⁻¹⁸ m², Δt = 1.0 × 10⁻¹⁰ s.',
        'D = (1.38 × 10⁻¹⁸) / (6 × 10⁻¹⁰) = 2.30 × 10⁻⁹ m²/s (matching experimental room-T water!).',
      ],
      answerTex: 'D = \\frac{1.38\\times 10^{-18}\\;\\mathrm{m^2}}{6 \\times 1.0\\times 10^{-10}\\;\\mathrm{s}} = 2.30\\times 10^{-9}\\;\\mathrm{m^2/s}',
    },
    misconceptions: [
      {
        mythJa: '4 次 Runge-Kutta（RK4）の方が 2 次の Velocity Verlet より高精度なので MD に向いている。',
        mythEn: '4th-order Runge–Kutta (RK4) is more accurate than 2nd-order Velocity Verlet and therefore better for MD.',
        truthJa: 'RK4 は非シンプレクティックなため数万ステップ後に全エネルギーが一方向にドリフトし、しかも 1 ステップに 4 回力計算が必要です。シンプレクティックな Verlet は 1 回力計算で長期エネルギー保存を保ちます。',
        truthEn: 'RK4 is non-symplectic (causing monotonic energy drift over long runs) and costs 4 force calls/step; symplectic Velocity Verlet uses 1 force call/step and bounds energy drift indefinitely.',
      },
      {
        mythJa: 'NPT 計算で平均温度が 300 K に安定した瞬間からすぐ物性サンプリングを始めてよい。',
        mythEn: 'Once average temperature reaches 300 K, production sampling can start immediately.',
        truthJa: '運動エネルギー（温度）は数 ps で緩和しますが、密度・ポテンシャルエネルギー・配向構造（特に粘性流体や高分子）の緩和には数 ns〜数十 ns 要するため、必ず全物理量のドリフト停止を確認します。',
        truthEn: 'Temperature equilibrates in picoseconds, whereas density, potential energy, and structural relaxation in viscous liquids/polymers can require nanoseconds—always verify zero drift before production.',
      },
    ],
  },

  mc: {
    topic: 'mc',
    derivationTitleJa: '詳細釣り合い条件から Metropolis-Hastings 採択確率を導く',
    derivationTitleEn: 'Deriving the Metropolis–Hastings Acceptance Rule from Detailed Balance',
    derivationSteps: [
      {
        stepJa: '① 平衡分布 π(x) ∝ exp(−βE(x)) をマルコフ連鎖の定常分布に保つ十分条件が「詳細釣り合い（状態 o → n と n → o の確率流の一致）」である。',
        stepEn: '① Detailed balance guarantees that the Boltzmann distribution π(x) ∝ exp(−βE(x)) is stationary by equating forward and reverse probability fluxes.',
        tex: '\\pi(o)\\,T_{\\mathrm{gen}}(o\\to n)\\,A(o\\to n) = \\pi(n)\\,T_{\\mathrm{gen}}(n\\to o)\\,A(n\\to o)',
      },
      {
        stepJa: '② 採択確率の比について整理すると、対称提案（T_gen(o→n) = T_gen(n→o)）のもとでボルツマン因子比に一致する。',
        stepEn: '② Rearranging for acceptance ratio under symmetric proposals T_gen(o→n) = T_gen(n→o) yields the Boltzmann ratio.',
        tex: '\\frac{A(o\\to n)}{A(n\\to o)} = \\frac{\\pi(n)\\,T_{\\mathrm{gen}}(n\\to o)}{\\pi(o)\\,T_{\\mathrm{gen}}(o\\to n)} = \\exp(-\\beta \\Delta E) \\quad (\\text{symmetric } T_{\\mathrm{gen}})',
      },
      {
        stepJa: '③ サンプリング効率を最大化する（大きい方の採択率を 1 にする）選択が Metropolis-Hastings 則である。',
        stepEn: '③ Maximizing acceptance (setting the larger probability to 1) gives the Metropolis–Hastings rule.',
        tex: 'A(o\\to n) = \\min\\!\\left(1,\\; \\frac{T_{\\mathrm{gen}}(n\\to o)}{T_{\\mathrm{gen}}(o\\to n)} e^{-\\beta (E_n - E_o)}\\right)',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：室温で +5 kJ/mol のエネルギー上昇遷移が採択される確率',
      titleEn: 'Worked Example: Metropolis Acceptance Probability for a +5 kJ/mol Uphill Move at 298 K',
      problemJa: 'T = 298.15 K（RT ≈ 2.479 kJ/mol）の NVT-MC で、ある粒子移動により ΔE = +5.0 kJ/mol となった。この試行が採択される確率はいくらか？',
      problemEn: 'In NVT-MC at 298.15 K (RT ≈ 2.479 kJ/mol), a trial displacement raises energy by ΔE = +5.0 kJ/mol. What is its acceptance probability?',
      solutionStepsJa: [
        'βΔE = ΔE / (RT) = 5.0 / 2.479 ≈ 2.017。',
        '採択確率 A = exp(−2.017) ≈ 0.133（約 13.3%）。',
        'エネルギーが少し上がる動きも 13% 採択されることで、局所極小に閉じ込められず正しい有限温度カノニカル分布を探索できる。',
      ],
      solutionStepsEn: [
        'Compute βΔE = 5.0 / 2.479 ≈ 2.017.',
        'Acceptance probability A = exp(−2.017) ≈ 0.133 (13.3%).',
        'Accepting moderate uphill moves prevents trapping in local minima and reproduces exact finite-temperature canonical statistics.',
      ],
      answerTex: 'A = \\exp\\!\\left(-\\frac{5.0}{2.479}\\right) \\approx 0.133\\;(13.3\\%)',
    },
    misconceptions: [
      {
        mythJa: 'MC の試行ステップ数（MC Sweep）はそのまま物理時間（fs や ps）に換算できる。',
        mythEn: 'Monte Carlo sweeps translate directly into physical time (fs or ps).',
        truthJa: '平衡統計 MC（Metropolis / GCMC）のステップは仮想的な状態空間サンプリングであり、物理時間や拡散係数は得られません（実時間を扱うのは MD または遷移速度定数を使う kMC です）。',
        truthEn: 'Equilibrium MC sweeps sample phase space without a physical clock—they give thermodynamics, not diffusivity (real time requires MD or rate-based kMC).',
      },
      {
        mythJa: 'MC の採択率は 100% に近いほど計算効率が良い。',
        mythEn: 'An acceptance rate close to 100% is always optimal in MC.',
        truthJa: '採択率 99% は移動幅 Δr が小さすぎて系がほとんど動いていない証拠です。通常は移動幅を調整して採択率 30–50% 付近に保つと状態空間の拡散が最速になります。',
        truthEn: '99% acceptance means trial step sizes are tiny and configurations barely move; tuning displacement step size to ~30–50% acceptance maximizes sampling efficiency.',
      },
    ],
  },

  cosmo: {
    topic: 'cosmo',
    derivationTitleJa: '分子表面電荷 σ から自己無撞着 σ-potential と活量係数を導く',
    derivationTitleEn: 'From Screening Charge σ to Self-Consistent σ-Potential & Activity Coefficient',
    derivationSteps: [
      {
        stepJa: '① 導体連続体（ε → ∞）中での量子化学計算から分子表面の遮蔽電荷密度分布 p^X(σ)（σ-profile）を得る。混合液体の全体分布はモル分率の線形和 p_S(σ) = Σ x_i p^{X_i}(σ) となる。',
        stepEn: '① Quantum chemistry in an ideal conductor (ε → ∞) yields molecular σ-profile p^X(σ). The mixture distribution is simply the mole-fraction average p_S(σ) = Σ x_i p^{X_i}(σ).',
      },
      {
        stepJa: '② 表面セグメント対 (σ, σ\') の接触エネルギーは静電ミスフィット項と水素結合項の和として表される（σ + σ\' = 0 のとき電荷が完全中和して最安定）。',
        stepEn: '② Pairwise segment contact energy combines electrostatic misfit (minimized when σ + σ\' = 0) and H-bonding when polarities exceed σ_hb.',
        tex: 'E_{\\mathrm{int}}(\\sigma, \\sigma\') = \\frac{\\alpha\'}{2}(\\sigma + \\sigma\')^2 + c_{\\mathrm{hb}}\\max\\!\\left(0, \\sigma_{\\mathrm{acc}} - \\sigma_{\\mathrm{hb}}\\right)\\min\\!\\left(0, \\sigma_{\\mathrm{don}} + \\sigma_{\\mathrm{hb}}\\right)',
      },
      {
        stepJa: '③ 統計熱力学の分配和により、溶媒 S の σ-potential μ_S(σ) は非線形自己無撞着積分方程式で一意に決まる（数ミリ秒で反復収束）。',
        stepEn: '③ Statistical thermodynamics yields a rapidly converging nonlinear self-consistent equation for the solvent σ-potential μ_S(σ).',
        tex: '\\mu_S(\\sigma) = -\\frac{RT}{a_{\\mathrm{eff}}}\\ln\\left[\\int p_S(\\sigma\')\\exp\\!\\left(\\frac{\\mu_S(\\sigma\') - E_{\\mathrm{int}}(\\sigma,\\sigma\')}{RT}\\right)d\\sigma\'\\right]',
      },
      {
        stepJa: '④ 溶質 X の表面全体にわたって μ_S(σ) を積分し、純液体基準との差および分子サイズ差の組合せ項（Staverman-Guggenheim）を加えると活量係数 γ_i が求まる。',
        stepEn: '④ Integrating μ_S(σ) over solute surface p^X(σ), subtracting pure-liquid reference, and adding the combinatorial size term gives ln γ_i.',
        tex: '\\ln \\gamma_i = \\frac{1}{RT}\\int p^{X_i}(\\sigma)\\left[\\mu_S(\\sigma) - \\mu_{X_i}(\\sigma)\\right]d\\sigma + \\ln\\gamma_i^{\\mathrm{comb}}',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：無限希釈活量係数 γ∞ から相対溶解度比を見積もる',
      titleEn: 'Worked Example: Estimating Relative Solubility Ratio from γ∞',
      problemJa: 'ある医薬品溶質について COSMO-RS で予測した無限希釈活量係数が、溶媒 A（エタノール）で ln γ∞ = 0.60、溶媒 B（水）で ln γ∞ = 5.20 だった。希薄極限での溶媒 A / 溶媒 B のモル溶解度比 x_A / x_B はおよそ何倍か？',
      problemEn: 'COSMO-RS predicts ln γ∞ = 0.60 in ethanol (A) and ln γ∞ = 5.20 in water (B) for a drug solute. What is the approximate dilute solubility ratio x_A / x_B?',
      solutionStepsJa: [
        '同一固体結晶の溶解平衡では ΔG_fus/(RT) = −ln(γ_i x_i) が溶媒によらず一定なので、x_A / x_B ≈ γ_B / γ_A = exp(ln γ_B − ln γ_A)。',
        'ln γ_B − ln γ_A = 5.20 − 0.60 = 4.60。',
        'x_A / x_B ≈ exp(4.60) ≈ 99.5 倍（エタノールは水の約 100 倍溶けやすいと予測！融解データなしでも溶媒ランキングが瞬時に出せる）。',
      ],
      solutionStepsEn: [
        'Because solid fusion free energy ΔG_fus/(RT) = −ln(γ_i x_i) cancels between solvents, x_A / x_B ≈ γ_B / γ_A = exp(ln γ_B − ln γ_A).',
        'Difference: 5.20 − 0.60 = 4.60.',
        'Ratio x_A / x_B ≈ exp(4.60) ≈ 100× higher solubility in ethanol—no experimental melting data needed for relative solvent screening!',
      ],
      answerTex: '\\frac{x_A}{x_B} \\approx \\exp(5.20 - 0.60) = e^{4.60} \\approx 100\\times',
    },
    misconceptions: [
      {
        mythJa: 'COSMO-RS は量子化学計算がベースなので、MD のように溶媒分子を何百個も詰めて長時間動かす必要がある。',
        mythEn: 'Because COSMO-RS uses quantum chemistry, it must run DFT on hundreds of explicit solvent molecules.',
        truthJa: 'DFT 計算は「各成分の単分子（1 分子ずつ）」だけで済みます。混合液体の統計熱力学は σ-profile の積分方程式を解くだけなので、1 万通りの溶媒混合も数秒で網羅できます。',
        truthEn: 'DFT is run only once per single isolated molecule; mixture thermodynamics solves an algebraic integral over σ-profiles in milliseconds.',
      },
      {
        mythJa: 'どの DFT 汎関数・基底で作った COSMO ファイルでも同じ COSMO-RS パラメータに混ぜて使える。',
        mythEn: 'COSMO files computed with any DFT functional and basis set can be mixed freely.',
        truthJa: 'COSMO-RS/SAC の経験定数（α\', c_hb 等）は特定の DFT レベル（例：BP86/def2-TZVP）に精密最適化されているため、異なる汎関数・基底を混用すると系統誤差が急増します。',
        truthEn: 'COSMO-RS/SAC parameters are tightly calibrated to a specific DFT level (e.g., BP86/def2-TZVP); mixing levels introduces severe systematic errors.',
      },
    ],
  },

  mlip: {
    topic: 'mlip',
    derivationTitleJa: '局所原子エネルギー分解から保存力・応力テンソルと O(N) 計算量を導く',
    derivationTitleEn: 'Deriving Conservative Forces, Virial Stress & O(N) Scaling from Atomic Decomposition',
    derivationSteps: [
      {
        stepJa: '① Behler-Parrinello（2007）の短距離局所性仮定に基づき、全エネルギーをカットオフ r_c 以内の環境 G_i に依存する原子エネルギーの和へ分解する。',
        stepEn: '① Under Behler–Parrinello locality, decompose total energy into atomic contributions depending only on neighbors within cutoff r_c.',
        tex: 'E_{\\mathrm{total}}(\\{\\mathbf{r}_i\\}) = \\sum_{i=1}^{N} E_i\\!\\left(\\{\\mathbf{r}_{ij} : r_{ij} < r_c\\}\\right)',
      },
      {
        stepJa: '② 各原子の力は独立した NN 出力ではなく、全エネルギーの厳密な自動微分（逆伝播）として定義することで、curl F = 0（エネルギー保存則）を保証する。',
        stepEn: '② Define forces via exact autodiff of E_total rather than a separate head, strictly enforcing conservative dynamics (curl F = 0).',
        tex: '\\mathbf{F}_k = -\\frac{\\partial E_{\\mathrm{total}}}{\\partial \\mathbf{r}_k} = -\\sum_{i \\in \\mathcal{N}(k) \\cup \\{k\\}} \\frac{\\partial E_i}{\\partial \\mathbf{r}_k}',
      },
      {
        stepJa: '③ セル変形ひずみテンソル ε による微分からビリアル応力 σ も同時に得られ、1 回の DFT 構造から (1 + 3N + 6) 個の教師ラベルを効率学習できる。',
        stepEn: '③ Differentiating with respect to cell strain ε yields the virial stress σ simultaneously, providing (1 + 3N + 6) training targets per DFT frame.',
        tex: '\\boldsymbol{\\sigma} = \\frac{1}{V}\\left.\\frac{\\partial E_{\\mathrm{total}}}{\\partial \\boldsymbol{\\varepsilon}}\\right|_{\\boldsymbol{\\varepsilon}=\\mathbf{0}}',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：1 構造の DFT から得られる学習データ量と力重みの意味',
      titleEn: 'Worked Example: Information Density per DFT Snapshot (Energy vs. Forces)',
      problemJa: '100 原子のスーパーセルを DFT で 200 スナップショット計算した。エネルギーのみ学習する場合と、力ベクトルも同時学習する場合で教師データ（スカラーラベル数）は何倍違うか？',
      problemEn: 'You compute 200 DFT snapshots of a 100-atom supercell. How many times more scalar supervision targets do forces + stress add compared to energies alone?',
      solutionStepsJa: [
        'エネルギーのみ：200 × 1 = 200 個。',
        'エネルギー＋力 (3N = 300)＋応力 (6)：200 × (1 + 300 + 6) = 61,400 個！',
        '実に 307 倍もの勾配情報が得られるため、E(3) 等変 GNN（NequIP / MACE）はわずか数百 DFT 構造で化学精度に到達できる。',
      ],
      solutionStepsEn: [
        'Energies only: 200 × 1 = 200 scalar labels.',
        'Energies + forces (3N = 300) + stress (6): 200 × 307 = 61,400 scalar labels!',
        'This 307× surge in geometric derivative information explains why E(3)-equivariant GNNs reach chemical accuracy from just hundreds of DFT frames.',
      ],
      answerTex: '\\frac{1 + 3N + 6}{1} = 307\\times \\quad (N = 100\\;\\text{atoms})',
    },
    misconceptions: [
      {
        mythJa: 'テストセットの力 RMSE が 30 meV/Å 以下なら、長時間 MD を回しても絶対に崩壊しない。',
        mythEn: 'A test force RMSE below 30 meV/Å guarantees stable long-time MD.',
        truthJa: '「Forces are not Enough」の原則通り、訓練範囲外の近接衝突や遷移状態に偽の穴（Hole）があると 1 ステップで爆発します。NVE 保存・RDF・ZBL 斥力＋アクティブラーニングによる動的検証が必須です。',
        truthEn: 'As "Forces are not Enough" shows, a single out-of-distribution energy hole can crash MD; always verify NVE stability, RDF, ZBL repulsion, and active-learning coverage.',
      },
      {
        mythJa: 'MLIP を使えばカットオフ r_c = 5 Å のままイオン結晶や電極界面の長距離静電相互作用も完璧に再現できる。',
        mythEn: 'A purely local MLIP with r_c = 5 Å captures long-range electrostatics in ionic/electrode systems.',
        truthJa: 'メッセージパッシング層を L 層積むと実効受容野は L·r_c へ広がりますが、真の 1/r クーロン相互作用や非局所電荷移動には QEq（4G-HDNNP）や Ewald / 長距離補正との結合が必要です。',
        truthEn: 'Even with L message-passing layers (receptive field L·r_c), true 1/r tails and nonlocal charge transfer require explicit QEq (4G-HDNNP) or long-range Ewald modules.',
      },
    ],
  },

  fem: {
    topic: 'fem',
    derivationTitleJa: '強形式 PDE から部分積分（グリーンの定理）で FEM 弱形式・剛性行列を導く',
    derivationTitleEn: 'From Strong-Form PDE to Weak Form & Global Stiffness Matrix via Integration by Parts',
    derivationSteps: [
      {
        stepJa: '① 定常熱伝導方程式（強形式） −∇·(k∇T) = Q の両辺に任意の滑らかな試験関数 v(x)（Dirichlet 境界で v = 0）を掛けて領域 Ω で積分する。',
        stepEn: '① Multiply the strong-form heat equation −∇·(k∇T) = Q by a test function v(x) (vanishing on Dirichlet boundaries) and integrate over Ω.',
        tex: '-\\int_{\\Omega} v\\,\\nabla\\cdot(k\\nabla T)\\,d\\Omega = \\int_{\\Omega} v Q\\,d\\Omega',
      },
      {
        stepJa: '② 発散定理（部分積分）を適用すると 2 階微分が 1 階微分の積へ下がり、ノイマン境界条件（壁面熱流束 q_n = −k∇T·n）が右辺の境界積分として自然に現れる。',
        stepEn: '② Integration by parts (Green\'s identity) lowers 2nd derivatives to 1st derivatives and brings Neumann heat flux q_n naturally onto the RHS.',
        tex: '\\int_{\\Omega} \\nabla v \\cdot (k\\nabla T)\\,d\\Omega = \\int_{\\Omega} v Q\\,d\\Omega - \\int_{\\partial\\Omega_N} v q_n\\,d\\Gamma',
      },
      {
        stepJa: '③ 領域を有限要素メッシュに分割し、解と試験関数を区分多項式基底 φ_j で展開（ガラーキン法：T ≈ Σ T_j φ_j, v = φ_i）すると巨大な疎行列連立方程式 KT = f が得られる。',
        stepEn: '③ Expanding T ≈ Σ T_j φ_j and choosing v = φ_i (Galerkin method) on a finite-element mesh yields the sparse linear system KT = f.',
        tex: 'K_{ij} = \\int_{\\Omega} k\\,\\nabla\\phi_i \\cdot \\nabla\\phi_j\\,d\\Omega, \\qquad f_i = \\int_{\\Omega} \\phi_i Q\\,d\\Omega - \\int_{\\partial\\Omega_N} \\phi_i q_n\\,d\\Gamma',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：2.45 GHz マイクロ波加熱での純水内メッシュサイズ上限と Re 数',
      titleEn: 'Worked Example: Maximum FEM Mesh Size in 2.45 GHz Water & Channel Reynolds Number',
      problemJa: '2.45 GHz（自由空間波長 λ₀ = 12.24 cm）のマイクロ波を純水（ε\' = 78）へ照射するとき、電磁波 FEM の最大推奨要素サイズ（λ_m / 8）は何 mm 以下にすべきか？',
      problemEn: 'For 2.45 GHz microwaves (λ₀ = 12.24 cm) in pure water (ε\' = 78), what is the maximum recommended FEM element size (λ_m / 8) in mm?',
      solutionStepsJa: [
        '媒質内波長 λ_m ≈ λ₀ / √ε\' = 12.24 / √78 ≈ 12.24 / 8.832 ≈ 1.386 cm = 13.86 mm。',
        '1 波長あたり 8 要素以上確保するため、h_max ≤ 13.86 / 8 ≈ 1.73 mm。',
        '自由空間と同じ 15 mm メッシュで水を切ると完全にエイリアシングして誤った電場分布になることが一目でわかる！',
      ],
      solutionStepsEn: [
        'In-medium wavelength λ_m ≈ λ₀ / √ε\' = 12.24 / 8.832 ≈ 1.386 cm (13.86 mm).',
        'Require ≥8 elements per wavelength: h_max ≤ 13.86 / 8 ≈ 1.73 mm.',
        'Using a free-space 15 mm mesh inside water completely under-resolves standing waves!',
      ],
      answerTex: '\\lambda_m \\approx 13.9\\;\\mathrm{mm} \\;\\Longrightarrow\\; h_{\\max} \\le \\frac{\\lambda_m}{8} \\approx 1.7\\;\\mathrm{mm}',
    },
    misconceptions: [
      {
        mythJa: 'COMSOL 等でソルバーがエラーなく収束して綺麗なカラーコンターが出れば、その計算結果は物理的に正しい。',
        mythEn: 'If the FEM solver converges smoothly and produces a pretty color contour, the result is physically accurate.',
        truthJa: 'メッシュが粗すぎたり境界条件（y⁺、出口圧力、対流係数）が不適切でも、疎行列方程式自体は綺麗に収束します。必ずメッシュ独立性検証・質量/エネルギー収支確認・実験値照合が必要です。',
        truthEn: 'A coarse mesh or wrong boundary condition still solves cleanly; always verify mesh independence, mass/energy conservation, and experimental benchmarks.',
      },
      {
        mythJa: '3D メッシュサイズを半分にすれば計算時間は 2 倍（せいぜい 4 倍）になるだけである。',
        mythEn: 'Halving the 3D mesh element size only doubles or quadruples compute cost.',
        truthJa: '3D では h → h/2 で要素数・DOF が 8 倍になり、直接法（MUMPS）ではメモリが O(DOF^1.55) で約 25 倍、計算時間は O(DOF^1.85) で約 45 倍に跳ね上がります。',
        truthEn: 'Halving h in 3D multiplies DOFs by 8×; direct solvers (MUMPS) jump ~25× in RAM and ~45× in runtime.',
      },
    ],
  },

  ml: {
    topic: 'ml',
    derivationTitleJa: '期待二乗誤差からバイアス-バリアンス分解と Ridge 閉形式解を導く',
    derivationTitleEn: 'Deriving the Bias–Variance Decomposition & Closed-Form Ridge Solution',
    derivationSteps: [
      {
        stepJa: '① 真の関数 f(x) とノイズ ε（平均 0・分散 σ²）から成る観測 y = f(x) + ε に対し、予測器 f̂(x) の期待二乗誤差へ ±E[f̂] を挿入して展開する。',
        stepEn: '① For y = f(x) + ε (zero-mean noise variance σ²), insert ±E[f̂] into E[(y − f̂)²] and expand.',
        tex: '\\mathbb{E}\\!\\left[(y - \\hat{f})^2\\right] = \\underbrace{\\left(\\mathbb{E}[\\hat{f}] - f\\right)^2}_{\\mathrm{Bias}^2} + \\underbrace{\\mathbb{E}\\!\\left[(\\hat{f} - \\mathbb{E}[\\hat{f}])^2\\right]}_{\\mathrm{Variance}} + \\underbrace{\\sigma^2}_{\\mathrm{Irreducible\\,Noise}}',
      },
      {
        stepJa: '② 過学習は Variance が爆発する現象。L2 正則化（Ridge）では最小二乗損失に λ‖w‖₂² を加えて w に関して微分し 0 とおく。',
        stepEn: '② Overfitting blows up Variance. Differentiating the Ridge objective ‖y − Xw‖₂² + λ‖w‖₂² with respect to w and setting to zero:',
        tex: '-2\\mathbf{X}^\\top(\\mathbf{y} - \\mathbf{X}\\mathbf{w}) + 2\\lambda\\mathbf{w} = \\mathbf{0} \\;\\Longrightarrow\\; \\hat{\\mathbf{w}}_{\\mathrm{Ridge}} = \\left(\\mathbf{X}^\\top\\mathbf{X} + \\lambda\\mathbf{I}\\right)^{-1}\\mathbf{X}^\\top\\mathbf{y}',
      },
      {
        stepJa: '③ 対角項 +λI により、多重共線性で 0 に近かった最小固有値が λ 以上へ底上げされ、条件数 κ が劇的に改善してバリアンスが抑制される。',
        stepEn: '③ Adding +λI lifts near-zero eigenvalues of XᵀX above λ, slashing condition number κ and stabilizing high-variance weights.',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：不均衡材料スクリーニングでの Accuracy の罠 vs Precision / Recall',
      titleEn: 'Worked Example: Accuracy Trap vs. Precision & Recall in Imbalanced Materials Screening',
      problemJa: '1,000 個の候補材料のうち有望材料（陽性）が 20 個（2%）だけある。すべての材料を「陰性」と答えるダメな分類器と、20 個中 16 個を当てつつ偽陽性を 24 個出した有用な分類器で、Accuracy と F1 スコアを比較せよ。',
      problemEn: 'Among 1,000 candidates, only 20 (2%) are hits. Compare Accuracy and F1 between a trivial "all-negative" classifier vs. a model finding 16/20 hits with 24 false positives.',
      solutionStepsJa: [
        '全陰性モデル：Accuracy = 980/1000 = 98.0% だが、Recall = 0%、F1 = 0.00（有望材料を 1 つも発見できない！）。',
        '有用モデル：TP = 16, FP = 24, FN = 4 → Accuracy = 97.2%（見かけは低い！）だが、Precision = 16/40 = 40%、Recall = 16/20 = 80%、F1 = 2(0.4)(0.8)/(0.4+0.8) = 0.533。',
        '不均衡データでは Accuracy ではなく PR-AUC / F1 / Enrichment Factor で評価すべき理由が明確になる。',
      ],
      solutionStepsEn: [
        'Trivial all-negative model: Accuracy = 98.0%, yet Recall = 0% and F1 = 0.00 (zero discoveries!).',
        'Useful model (TP=16, FP=24, FN=4): Accuracy = 97.2% (lower!), Precision = 40%, Recall = 80%, F1 = 0.533.',
        'Never judge imbalanced discovery tasks by Accuracy—use F1, PR-AUC, or Enrichment Factor.',
      ],
      answerTex: '\\text{All-Neg: Acc}=98\\%,\\; F_1=0 \\quad \\text{vs.} \\quad \\text{Model: Acc}=97.2\\%,\\; F_1=0.533',
    },
    misconceptions: [
      {
        mythJa: '特徴量（記述子）は多いほど情報量が増えるので、とにかく全部入れれば精度が上がる。',
        mythEn: 'Adding more descriptors always improves accuracy because the model receives more information.',
        truthJa: '少量データ（N = 50–300）で無関係な記述子を数百個入れると「次元の呪い」と偽相関で過学習が急悪化します。物理ドメインに基づく厳選・L1/ElasticNet・CV 特徴選択が不可欠です。',
        truthEn: 'With small N (50–300), hundreds of noisy descriptors trigger severe overfitting and spurious correlations; domain curation and regularized CV selection are essential.',
      },
      {
        mythJa: 'ランダムフォレストや LightGBM は非常に高性能なので、未知の高温域や新元素系へも高精度に外挿できる。',
        mythEn: 'Random Forest and LightGBM extrapolate accurately into unseen high-temperature or novel-element regimes.',
        truthJa: '決定木系は葉ノードの平均値を返す区分定数関数なので、訓練範囲の外側では完全に一定値で頭打ちになります。外挿には物理モデル・線形/GPR・PIML との融合が必要です。',
        truthEn: 'Tree ensembles are piecewise-constant and flatten out beyond training bounds; extrapolation requires linear/GPR trends, physics features, or PIML.',
      },
    ],
  },

  mi: {
    topic: 'mi',
    derivationTitleJa: '多変量ガウス分布の条件付けから GPR 予測平均・不確実性 σ を導く',
    derivationTitleEn: 'Deriving GPR Predictive Mean & Uncertainty σ from Conditional Gaussians',
    derivationSteps: [
      {
        stepJa: '① 訓練出力 y と未知点予測 f_* が共分散カーネル K で結ばれた同時多変量正規分布に従うと仮定する。',
        stepEn: '① Model training targets y and test prediction f_* as jointly Gaussian via kernel covariance matrix K.',
        tex: '\\begin{bmatrix}\\mathbf{y} \\\\ f_*\\end{bmatrix} \\sim \\mathcal{N}\\!\\left(\\mathbf{0},\\; \\begin{bmatrix} \\mathbf{K} + \\sigma_n^2\\mathbf{I} & \\mathbf{k}_* \\\\ \\mathbf{k}_*^\\top & k(\\mathbf{x}_*,\\mathbf{x}_*) \\end{bmatrix}\\right)',
      },
      {
        stepJa: '② 多変量正規分布の条件付き分布公式を適用すると、予測平均 μ(x_*) と事後分散 σ²(x_*) が解析的な閉形式で得られる。',
        stepEn: '② Conditioning on observed y yields closed-form predictive mean μ(x_*) and posterior variance σ²(x_*).',
        tex: '\\mu(\\mathbf{x}_*) = \\mathbf{k}_*^\\top(\\mathbf{K}+\\sigma_n^2\\mathbf{I})^{-1}\\mathbf{y}, \\qquad \\sigma^2(\\mathbf{x}_*) = k(\\mathbf{x}_*,\\mathbf{x}_*) - \\mathbf{k}_*^\\top(\\mathbf{K}+\\sigma_n^2\\mathbf{I})^{-1}\\mathbf{k}_*',
      },
      {
        stepJa: '③ この μ と σ を期待改善量 EI(x) へ代入すると、「有望領域の深掘り（活用）」と「高 σ 未踏領域の開拓（探索）」を自動調停するベイズ最適化が完成する。',
        stepEn: '③ Feeding μ and σ into Expected Improvement EI(x) balances exploitation and exploration automatically for Bayesian optimization.',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：凸包エネルギー E_hull の計算（競合相への分解判定）',
      titleEn: 'Worked Example: Computing Energy Above Convex Hull E_hull for a Ternary Candidate',
      problemJa: 'ある新規擬二元結晶 AB（1 原子あたり生成エネルギー E_f(AB) = −0.42 eV/atom）に対し、競合既知相 A₂B（E_f = −0.30 eV/atom）と AB₂（E_f = −0.60 eV/atom）が存在する。等モル混合 ½A₂B + ½AB₂ → 3/2 AB に対する E_hull [meV/atom] を求め、合成可能性を判定せよ。',
      problemEn: 'A candidate crystal AB has E_f = −0.42 eV/atom, while competing phases A₂B (−0.30) and AB₂ (−0.60) exist. Find E_hull (meV/atom) against their equimolar mixture and assess synthesizability.',
      solutionStepsJa: [
        '組成 A:B = 1:1 は A₂B（3原子）と AB₂（3原子）を 1:1 の原子数比（各 0.5）で混ぜると作れる。',
        '競合混合の凸包エネルギー E_hull_ref = 0.5×(−0.30) + 0.5×(−0.60) = −0.45 eV/atom。',
        'E_hull = E_f(AB) − E_hull_ref = −0.42 − (−0.45) = +0.030 eV/atom = 30 meV/atom（< 50 meV/atom のため準安定相として合成有望！）。',
      ],
      solutionStepsEn: [
        'A 50:50 atomic mixture of A₂B and AB₂ matches stoichiometry AB (1:1).',
        'Convex hull energy: E_hull_ref = 0.5(−0.30) + 0.5(−0.60) = −0.45 eV/atom.',
        'E_hull = −0.42 − (−0.45) = +0.030 eV/atom = 30 meV/atom (< 50 meV/atom → promising metastable candidate!).',
      ],
      answerTex: 'E_{\\mathrm{hull}} = -0.42 - (-0.45) = +30\\;\\mathrm{meV/atom} \\;(< 50\\;\\mathrm{meV/atom})',
    },
    misconceptions: [
      {
        mythJa: 'ランダム 5-fold CV で R² = 0.95 が出たので、まったく新しい元素系・分子骨格でも同じ精度で当たる。',
        mythEn: 'R² = 0.95 on random 5-fold CV guarantees the same accuracy on novel chemical families.',
        truthJa: 'ランダム分割は類似組成・誘導体が Train/Test 両方に混ざるため内挿精度しか測れません。新規発見力には必ず LOCO-CV / Scaffold Split / 時系列分割で検証します。',
        truthEn: 'Random CV only measures interpolation across near-duplicate analogs; always validate prospective discovery using LOCO-CV, Scaffold Split, or chronological splits.',
      },
      {
        mythJa: 'SHAP 値が最も大きい特徴量を変えれば、物理的にも必ず目的物性がその通りに改善する。',
        mythEn: 'Changing the highest-SHAP feature is guaranteed to causally improve the material property.',
        truthJa: 'SHAP は「学習済みモデルがどの相関を使っているか」の統計的分解であり、因果関係ではありません。強相関記述子間での寄与分散や交絡因子を物理知識で精査する必要があります。',
        truthEn: 'SHAP explains model correlations, not physical causality—collinear descriptors split attributions and must be audited with domain physics.',
      },
    ],
  },

  math: {
    topic: 'math',
    derivationTitleJa: 'ニュートン法から準ニュートン法（BFGS）とセカント条件を導く',
    derivationTitleEn: 'Deriving Quasi-Newton (BFGS) & the Secant Condition from Newton\'s Method',
    derivationSteps: [
      {
        stepJa: '① 目的関数 f(x) を現在点 x_k 周りで 2 次テイラー展開し、勾配を 0 とおくと厳密ニュートンステップが得られる。',
        stepEn: '① Minimizing the 2nd-order Taylor quadratic model of f(x) around x_k gives the exact Newton step.',
        tex: '\\mathbf{x}_{k+1} = \\mathbf{x}_k - \\left[\\nabla^2 f(\\mathbf{x}_k)\\right]^{-1}\\nabla f(\\mathbf{x}_k)',
      },
      {
        stepJa: '② 高次元でヘシアン行列 ∇²f の直接計算と逆行列は O(d³) で高価なため、直前ステップの変位 s_k = x_{k+1} − x_k と勾配差 y_k = ∇f_{k+1} − ∇f_k が満たすべきセカント条件から逆ヘシアン近似 H_k を逐次更新する。',
        stepEn: '② Avoiding O(d³) exact Hessians, enforce the secant condition on displacement s_k and gradient change y_k to update inverse Hessian approximation H_k.',
        tex: '\\mathbf{H}_{k+1}\\mathbf{y}_k = \\mathbf{s}_k, \\qquad \\mathbf{H}_{k+1} = (\\mathbf{I} - \\rho_k\\mathbf{s}_k\\mathbf{y}_k^\\top)\\mathbf{H}_k(\\mathbf{I} - \\rho_k\\mathbf{y}_k\\mathbf{s}_k^\\top) + \\rho_k\\mathbf{s}_k\\mathbf{s}_k^\\top \\;\\;\\left(\\rho_k = \\frac{1}{\\mathbf{y}_k^\\top\\mathbf{s}_k}\\right)',
      },
      {
        stepJa: '③ これにより 1 階勾配計算だけで曲率を取り込み、高条件数 κ の細長い谷でも最急降下法より桁違いに速く収束する。',
        stepEn: '③ Using only 1st-order gradients, BFGS captures valley curvature and converges orders of magnitude faster than steepest descent at high κ.',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：自己相関時間 τ による有効サンプル数 N_eff と誤差過小評価',
      titleEn: 'Worked Example: Effective Sample Size N_eff & Error-Bar Underestimation from Autocorrelation',
      problemJa: 'MD 軌道を Δt = 1 ps ごとに N = 10,000 フレーム保存したが、観測量の自己相関時間が τ_corr = 24.5 ps だった。統計的非効率 g、有効独立サンプル数 N_eff、および素朴標準誤差が真の誤差を何倍過小評価しているか求めよ。',
      problemEn: 'You save N = 10,000 MD frames spaced by Δt = 1 ps, with observable autocorrelation time τ_corr = 24.5 ps. Compute statistical inefficiency g, N_eff, and the naive error-bar underestimation factor.',
      solutionStepsJa: [
        '統計的非効率 g ≈ 1 + 2 τ_corr / Δt = 1 + 2(24.5)/1 = 50。',
        '有効独立サンプル数 N_eff = N / g = 10,000 / 50 = 200 点しかない！',
        '真の標準誤差は素朴 SE の √g = √50 ≈ 7.07 倍大きい（素朴 SE はエラーバーを約 7 倍も過小評価していた！）。',
      ],
      solutionStepsEn: [
        'Statistical inefficiency g ≈ 1 + 2 τ_corr / Δt = 1 + 49 = 50.',
        'Effective independent samples N_eff = 10,000 / 50 = 200.',
        'True standard error is √50 ≈ 7.07× larger than naive s/√N!',
      ],
      answerTex: 'g = 50, \\quad N_{\\mathrm{eff}} = 200, \\quad \\frac{\\mathrm{SE}_{\\mathrm{true}}}{\\mathrm{SE}_{\\mathrm{naive}}} = \\sqrt{50} \\approx 7.1\\times',
    },
    misconceptions: [
      {
        mythJa: 'MD のフレーム保存間隔を 1 ps から 0.01 ps に 100 倍細かくすれば、データ点数 N が 100 倍になり統計誤差が 1/10 に縮む。',
        mythEn: 'Saving MD frames 100× more frequently shrinks statistical error bars by 10×.',
        truthJa: '保存頻度を上げても τ_corr は変わらず統計的非効率 g が 100 倍増えるだけなので、有効サンプル数 N_eff = N/g（つまり真の誤差）は 1 ミリも縮みません。誤差を縮めるには総シミュレーション時間を伸ばす必要があります。',
        truthEn: 'Higher save frequency simply increases g by 100×, leaving N_eff = N/g unchanged; only running longer total simulation time reduces true statistical error.',
      },
      {
        mythJa: '勾配ノルムが 0 に近づけば常に大域最適解（最安定構造）に到達したと言える。',
        mythEn: 'Zero gradient norm always guarantees the global minimum.',
        truthJa: '∇f = 0 は極小点・局所極小・鞍点・極大点のいずれでも成立します。鞍点でない保証にはヘシアン固有値（振動解析で虚振動 0 個）の確認、大域性には多初期値探索や拡張サンプリングが必要です。',
        truthEn: '∇f = 0 holds at local minima, saddle points, and maxima; confirming a true minimum requires positive Hessian eigenvalues (no imaginary frequencies), and global optimality requires multistart or enhanced sampling.',
      },
    ],
  },

  neb: {
    topic: 'neb',
    derivationTitleJa: 'NEB 力の直交射影とクライミングイメージ（CI-NEB）の反転力を導く',
    derivationTitleEn: 'Deriving Nudged Force Projection & Climbing-Image Inversion (CI-NEB)',
    derivationSteps: [
      {
        stepJa: '① 単純な弾性バンド（真の力＋ばね力そのまま）では、ばねの垂直成分が曲がった経路を内側へ引っ張り（コーナーカッティング）、真の力の接線成分がイメージを鞍点から谷底へ滑り落とす。',
        stepEn: '① Plain elastic bands suffer corner-cutting from perpendicular spring forces and sliding-down from parallel true forces.',
      },
      {
        stepJa: '② 局所接線単位ベクトル τ̂_i を使って、真の力は「経路に垂直な成分だけ」、ばね力は「経路に平行な成分だけ」へ射影分離（Nudging）する。',
        stepEn: '② Project true force strictly perpendicular to local tangent τ̂_i and spring force strictly parallel to τ̂_i (nudging).',
        tex: '\\mathbf{F}_i^{\\perp} = -\\nabla E(\\mathbf{R}_i) + \\left(\\nabla E(\\mathbf{R}_i)\\cdot\\hat{\\boldsymbol{\\tau}}_i\\right)\\hat{\\boldsymbol{\\tau}}_i, \\qquad \\mathbf{F}_i^{\\parallel,s} = k\\left(|\\mathbf{R}_{i+1}-\\mathbf{R}_i| - |\\mathbf{R}_i-\\mathbf{R}_{i-1}|\\right)\\hat{\\boldsymbol{\\tau}}_i',
      },
      {
        stepJa: '③ 最高エネルギーイメージ i_max ではばね力を完全に切り、真の力の接線成分を反転（係数 2 で符号反転）させることで「接線方向は極大・直交方向は極小」＝厳密な 1 次鞍点へ収束させる。',
        stepEn: '③ For the highest image i_max, remove springs and invert the parallel true force so it maximizes energy along the path while minimizing orthogonally—locking onto the exact 1st-order saddle.',
        tex: '\\mathbf{F}_{i_{\\max}}^{\\mathrm{CI}} = -\\nabla E(\\mathbf{R}_{i_{\\max}}) + 2\\left(\\nabla E(\\mathbf{R}_{i_{\\max}})\\cdot\\hat{\\boldsymbol{\\tau}}_{i_{\\max}}\\right)\\hat{\\boldsymbol{\\tau}}_{i_{\\max}}',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：活性化障壁 ΔG‡ の 0.10 eV 差が室温反応速度を何倍変えるか',
      titleEn: 'Worked Example: How Much a 0.10 eV Barrier Shift Alters Room-Temperature Reaction Rate',
      problemJa: '298.15 K（k_B T = 0.02569 eV）において、触媒 A（ΔG‡ = 0.70 eV）と触媒 B（ΔG‡ = 0.60 eV）の Eyring 反応速度比 k_B / k_A を求めよ。',
      problemEn: 'At 298.15 K (k_B T = 0.02569 eV), find the Eyring rate ratio k_B / k_A between Catalyst A (ΔG‡ = 0.70 eV) and Catalyst B (ΔG‡ = 0.60 eV).',
      solutionStepsJa: [
        'Eyring 式より、前指数因子 κ k_B T / h が約分され k_B / k_A = exp(−(ΔG‡_B − ΔG‡_A) / (k_B T))。',
        '指数部 = 0.10 / 0.02569 ≈ 3.893。',
        'k_B / k_A = exp(3.893) ≈ 49.0 倍！わずか 0.10 eV（2.3 kcal/mol）の障壁低下で反応速度が約 50 倍も加速する。',
      ],
      solutionStepsEn: [
        'Prefactor κ k_B T / h cancels: k_B / k_A = exp(0.10 / 0.02569).',
        'Exponent = 3.893 → k_B / k_A ≈ 49.0×!',
        'Just 0.10 eV (~2.3 kcal/mol) barrier reduction speeds up catalysis nearly 50-fold at room temperature.',
      ],
      answerTex: '\\frac{k_B}{k_A} = \\exp\\!\\left(\\frac{0.10}{0.02569}\\right) \\approx 49\\times',
    },
    misconceptions: [
      {
        mythJa: 'CI-NEB で最高エネルギー点の力が収束すれば、振動解析や IRC を省略しても確実に正しい遷移状態である。',
        mythEn: 'If CI-NEB forces converge, vibrational analysis and IRC are unnecessary.',
        truthJa: '高次鞍点（虚振動 2 個以上）や意図しない別経路へ落ちることがあるため、必ず「虚振動が厳密に 1 個のみ」かつ「その振動モードが反応座標に沿う」ことを検証します。',
        truthEn: 'Converged images can still sit on higher-order saddles (≥2 imaginary modes) or wrong pathways; always verify exactly one imaginary mode along the reaction coordinate.',
      },
      {
        mythJa: 'メタダイナミクスで自由エネルギー面 F(s) の形が綺麗に出たら、そのまま収束とみなしてよい。',
        mythEn: 'A smooth FES profile in Metadynamics means the run has converged.',
        truthJa: '遅い隠れ自由度が CV から漏れていると、状態間往復が 1–2 回しか起きていなくても綺麗な偽 FES が出ます。CV 時系列の多数回往復と ΔF(t) プラトーの 2 点確認が必須です。',
        truthEn: 'Missing slow orthogonal CVs produce smooth yet heavily biased FES profiles; verify frequent diffusive recrossings in CV(t) AND a flat ΔF(t) plateau.',
      },
    ],
  },

  cgmd: {
    topic: 'cgmd',
    derivationTitleJa: '全原子統計力学から多体平均力ポテンシャル（PMF）と DPD χ写像を導く',
    derivationTitleEn: 'Deriving the Coarse-Grained PMF & Groot–Warren χ–Δa Mapping',
    derivationSteps: [
      {
        stepJa: '① 全原子座標 r から粗視化ビーズ座標 R = M(r) への写像に対し、消去された内部自由度をカノニカル積分して粗視化確率分布を定義する。',
        stepEn: '① Integrate out atomistic degrees of freedom mapped onto CG sites R = M(r) to define the exact marginal CG distribution.',
        tex: 'p_R(\\mathbf{R}) \\propto \\int \\exp\\!\\left(-\\beta u(\\mathbf{r})\\right)\\,\\delta\\!\\left(\\mathbf{M}(\\mathbf{r}) - \\mathbf{R}\\right)d\\mathbf{r}',
      },
      {
        stepJa: '② 厳密な粗視化有効ポテンシャル W(R) = −k_B T ln p_R(R) はエネルギーだけでなく消去された内部エントロピー −T S_int(R) を含む「状態依存の自由エネルギー（多体 PMF）」となる。',
        stepEn: '② The exact CG potential W(R) = −k_B T ln p_R(R) is a state-dependent many-body free energy containing eliminated internal entropy.',
      },
      {
        stepJa: '③ DPD（Groot & Warren, 1997）ではソフト線形斥力 a_ij の状態方程式と Flory-Huggins 理論を対応付け、密度 ρ = 3 で簡潔な χ–Δa 関係を得る。',
        stepEn: '③ Matching the soft-core DPD equation of state to Flory–Huggins theory at density ρ = 3 yields the celebrated Groot–Warren χ–Δa law.',
        tex: '\\chi \\approx 0.286\\,(a_{ij} - a_{ii}) \\qquad (\\rho = 3,\\; a_{ii} = 25)',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：高分子ブレンドの Flory-Huggins χ から DPD 斥力 a_ij を決める',
      titleEn: 'Worked Example: Setting DPD Repulsion a_ij from Flory–Huggins χ',
      problemJa: '密度 ρ = 3、同種ビーズ斥力 a_ii = 25 の DPD で、異種ポリマー間の相互作用パラメータ χ = 4.3 を再現したい。異種間斥力パラメータ a_ij はいくつに設定すべきか？',
      problemEn: 'In DPD at ρ = 3 with like-bead repulsion a_ii = 25, what cross-repulsion a_ij reproduces Flory–Huggins χ = 4.3?',
      solutionStepsJa: [
        'Groot-Warren 関係式 Δa = a_ij − a_ii = χ / 0.286。',
        'Δa = 4.3 / 0.286 ≈ 15.0。',
        'したがって a_ij = 25 + 15.0 = 40.0 と設定すれば、相分離の臨界条件を定量的に対応付けられる。',
      ],
      solutionStepsEn: [
        'Use Groot–Warren: Δa = a_ij − a_ii = χ / 0.286.',
        'Δa = 4.3 / 0.286 ≈ 15.0 → a_ij = 25 + 15.0 = 40.0.',
      ],
      answerTex: 'a_{ij} = 25 + \\frac{4.3}{0.286} \\approx 40.0',
    },
    misconceptions: [
      {
        mythJa: '粗視化 MD（Martini）で計算した 1 μs の自己組織化時間は、そのまま実験の 1 μs と等しい。',
        mythEn: '1 μs of Martini CG-MD directly equals 1 μs of laboratory time.',
        truthJa: '自由度削減でエネルギー面の細かい凹凸（摩擦）が滑らかになるため、Martini では水・脂質のダイナミクスが実時間より約 4 倍速く進みます（実効時間 ≈ 4 μs 相当）。',
        truthEn: 'Smoothed energy landscapes reduce microscopic friction, speeding Martini water/lipid dynamics by ~4× (~4 μs effective time).',
      },
      {
        mythJa: 'ボトムアップ CG で 300 K の構造分布 g(r) を完璧に再現できれば、500 K や高圧でもそのまま高精度に使える。',
        mythEn: 'A bottom-up CG potential matching g(r) at 300 K transfers accurately to 500 K or high pressure.',
        truthJa: '厳密 CG ポテンシャル W(R; T, ρ) はエントロピー項を含む自由エネルギーなので、温度・密度依存性（Transferability 問題）があり再較正が必要です。',
        truthEn: 'Because W(R; T, ρ) is an entropy-containing free energy, state-point transferability degrades across wide T/ρ shifts without recalibration.',
      },
    ],
  },

  surrogate: {
    topic: 'surrogate',
    derivationTitleJa: '特異値分解（SVD）から POD-ROM 最小二乗最適基底とエネルギー捕捉率を導く',
    derivationTitleEn: 'Deriving Optimal POD-ROM Subspace & Truncation Error via SVD',
    derivationSteps: [
      {
        stepJa: '① m 個のパラメータ条件で解いた N 次元 FEM 解ベクトルを並べたスナップショット行列 S ∈ ℝ^{N×m} に特異値分解を適用する。',
        stepEn: '① Collect m high-fidelity N-DOF FEM solutions into snapshot matrix S ∈ ℝ^{N×m} and apply SVD.',
        tex: '\\mathbf{S} = \\mathbf{U}\\mathbf{\\Sigma}\\mathbf{V}^\\top = \\sum_{i=1}^{m} \\sigma_i \\mathbf{u}_i \\mathbf{v}_i^\\top \\quad (\\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge 0)',
      },
      {
        stepJa: '② Eckart-Young-Mirsky の定理により、上位 r 本の左特異ベクトル U_r への射影がランク r 近似の中でフロベニウス誤差を厳密に最小化する。',
        stepEn: '② By Eckart–Young–Mirsky, retaining the top r left singular vectors U_r strictly minimizes rank-r Frobenius reconstruction error.',
        tex: '\\frac{\\|\\mathbf{S} - \\mathbf{U}_r\\mathbf{U}_r^\\top\\mathbf{S}\\|_F^2}{\\|\\mathbf{S}\\|_F^2} = \\frac{\\sum_{i=r+1}^{m} \\sigma_i^2}{\\sum_{i=1}^{m} \\sigma_i^2} = 1 - \\eta(r)',
      },
      {
        stepJa: '③ 元の PDE 剛性方程式 K(μ)u = f(μ) へ u ≈ U_r a を代入して U_rᵀ を左から掛けることで、N×N を r×r（例：10⁶ → 10）へ圧縮した高速縮約方程式を得る。',
        stepEn: '③ Galerkin-projecting K(μ)U_r a = f(μ) with U_rᵀ shrinks a million-DOF system into a tiny r × r solve.',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：SVD 特異値から必要 POD モード数 r を決定する',
      titleEn: 'Worked Example: Choosing POD Mode Count r from Singular Values',
      problemJa: 'ある熱伝導 FEM スナップショットの特異値が σ = [100, 30, 10, 2, 0.5, ...] だった。r = 3 モードだけ残したときの相対再構成エネルギー捕捉率 η(3) と相対 L₂ 誤差はいくらか？',
      problemEn: 'Snapshot singular values are σ = [100, 30, 10, 2, 0.5] (others negligible). Find energy capture η(3) and relative L₂ error at r = 3.',
      solutionStepsJa: [
        '全二乗和 Σσ_i² = 10000 + 900 + 100 + 4 + 0.25 = 11,004.25。',
        '上位 3 モード和 = 10000 + 900 + 100 = 11,000 → エネルギー捕捉率 η(3) = 11000 / 11004.25 = 99.961%。',
        '相対 L₂ 誤差 = √(4.25 / 11004.25) ≈ 0.0196（約 2.0%）— わずか 3 次元で全 3D 温度場を 2% 誤差以内に圧縮！',
      ],
      solutionStepsEn: [
        'Total energy ∑σ_i² = 10,000 + 900 + 100 + 4 + 0.25 = 11,004.25.',
        'Top-3 energy = 11,000 → η(3) = 99.961%.',
        'Relative L₂ error = √(4.25 / 11,004.25) ≈ 1.96% using just 3 modes!',
      ],
      answerTex: '\\eta(3) = 99.96\\%, \\qquad \\text{Rel. } L_2\\;\\text{Error} \\approx 1.96\\%',
    },
    misconceptions: [
      {
        mythJa: 'サロゲートモデルが 1 回見つけた「最適設計点」はそのまま製品設計に採用してよい。',
        mythEn: 'An optimum predicted by a surrogate can be used directly without re-running FEM.',
        truthJa: 'サロゲートは訓練点の疎な端で「偽の極値」を作ることがあります。必ず最適候補点を元の高精度 FEM / DFT で検算し、データ追加→再学習を数回回します。',
        truthEn: 'Surrogates can hallucinate false optima in sparse regions; always validate top candidates with the original high-fidelity solver and iterate.',
      },
      {
        mythJa: '多忠実度（Co-Kriging）を使えば、低忠実度モデルがどれほどデタラメでも必ず精度が上がる。',
        mythEn: 'Multi-fidelity Co-Kriging always improves accuracy regardless of low-fidelity quality.',
        truthJa: '低忠実度 f_L と高忠実度 f_H の相関が低い（例：物理機構が全く違う）と、逆に単一忠実度 GPR より誤差が増える場合があります。',
        truthEn: 'If f_L lacks strong correlation with f_H (missing key physics), Co-Kriging can actually underperform single-fidelity GPR.',
      },
    ],
  },

  piml: {
    topic: 'piml',
    derivationTitleJa: 'ハミルトニアン・ニューラルネット（HNN）の厳密エネルギー保存を 3 行で証明する',
    derivationTitleEn: '3-Line Proof of Exact Energy Conservation in Hamiltonian Neural Networks (HNN)',
    derivationSteps: [
      {
        stepJa: '① HNN はニューラルネットでスカラー関数 H_θ(q, p) を出力し、時間発展を正準方程式のシンプレクティック勾配で定義する。',
        stepEn: '① An HNN outputs scalar H_θ(q, p) and defines dynamics through Hamilton\'s symplectic gradient.',
        tex: '\\dot{\\mathbf{q}} = \\frac{\\partial H_\\theta}{\\partial \\mathbf{p}}, \\qquad \\dot{\\mathbf{p}} = -\\frac{\\partial H_\\theta}{\\partial \\mathbf{q}}',
      },
      {
        stepJa: '② 軌道に沿った学習ハミルトニアン H_θ(q(t), p(t)) の時間全微分を連鎖律で計算すると、2 項が重み θ の値によらず恒等的に打ち消し合って厳密に 0 になる！',
        stepEn: '② Taking the total time derivative of H_θ along any trajectory via the chain rule cancels identically to zero for ANY weights θ!',
        tex: '\\frac{d H_\\theta}{dt} = \\frac{\\partial H_\\theta}{\\partial \\mathbf{q}}\\cdot\\dot{\\mathbf{q}} + \\frac{\\partial H_\\theta}{\\partial \\mathbf{p}}\\cdot\\dot{\\mathbf{p}} = \\frac{\\partial H_\\theta}{\\partial \\mathbf{q}}\\cdot\\frac{\\partial H_\\theta}{\\partial \\mathbf{p}} - \\frac{\\partial H_\\theta}{\\partial \\mathbf{p}}\\cdot\\frac{\\partial H_\\theta}{\\partial \\mathbf{q}} \\equiv 0',
      },
      {
        stepJa: '③ さらにベクトル場の発散 ∇·(q̇, ṗ) = ∂²H/(∂q∂p) − ∂²H/(∂p∂q) ≡ 0（リュービルの定理）も自動成立し、黒箱 MLP のような位相空間渦巻き崩壊が原理的に起きない。',
        stepEn: '③ Phase-space divergence also vanishes identically (Liouville\'s theorem), structurally preventing the spiral decay seen in black-box MLPs.',
      },
    ],
    workedExample: {
      titleJa: '手計算ミニ例題：Lagaris ハード境界条件試行解の構成',
      titleEn: 'Worked Example: Constructing a Lagaris Hard-BC Trial Solution',
      problemJa: '1D 定常熱伝導区間 x ∈ [0, 1] で境界温度 u(0) = 20℃, u(1) = 100℃ を誤差ゼロで厳密満足する Lagaris 試行解 u_t(x; θ) を書き下し、境界値を検算せよ。',
      problemEn: 'Construct a Lagaris hard-BC trial solution u_t(x; θ) on x ∈ [0, 1] satisfying u(0) = 20°C and u(1) = 100°C identically for any neural network N(x; θ).',
      solutionStepsJa: [
        '境界値を直線補間する固定項 A(x) = 20(1 − x) + 100x = 20 + 80x。',
        '両端 x = 0, 1 で厳密に 0 になる距離関数 D(x) = x(1 − x)。',
        '試行解 u_t(x; θ) = 20 + 80x + x(1 − x) N(x; θ)。x = 0 で 20 + 0 = 20、x = 1 で 100 + 0 = 100 となり、境界損失項 λ_BC L_BC が一切不要になる！',
      ],
      solutionStepsEn: [
        'Boundary-satisfying term: A(x) = 20(1 − x) + 100x = 20 + 80x.',
        'Distance function vanishing at both endpoints: D(x) = x(1 − x).',
        'Trial solution u_t(x; θ) = 20 + 80x + x(1 − x) N(x; θ) satisfies BCs to machine zero for any weights θ, eliminating λ_BC tuning!',
      ],
      answerTex: 'u_t(x;\\theta) = 20 + 80x + x(1-x)\\,N(x;\\theta)',
    },
    misconceptions: [
      {
        mythJa: 'PINN は FEM を完全に置き換える次世代万能ソルバーなので、あらゆる PDE は PINN で解くべきだ。',
        mythEn: 'PINNs supersede FEM as a universal solver for all forward PDE problems.',
        truthJa: '方程式・物性・境界条件が完全既知の低次元順問題では依然 FEM が高速・高精度です。PINN の主戦場は「ノイズ混じりの少数観測データ＋物理法則」を融合する逆問題・データ同化です。',
        truthEn: 'Classical FEM remains faster and better verified for known low-D forward PDEs; PINNs excel at ill-posed inverse problems, sparse noisy data assimilation, and parameterized families.',
      },
      {
        mythJa: '摩擦や粘性のある現実の振り子にも純粋な HNN を使えば必ず精度が上がる。',
        mythEn: 'Pure HNNs always outperform standard NNs even on damped, frictional systems.',
        truthJa: '純粋 HNN はエネルギー保存（dH/dt ≡ 0）を強制するため、散逸系では物理と矛盾して破綻します。散逸項を分離した Dissipative / Port-Hamiltonian NN を使います。',
        truthEn: 'Pure HNNs strictly enforce dH/dt ≡ 0 and break on dissipative dynamics; use Dissipative or Port-Hamiltonian NNs when friction/damping exists.',
      },
    ],
  },
};

export function detectTheoryTopic(chapterIds: string[]): TheoryTopicKey | null {
  for (const id of chapterIds) {
    if (id.startsWith('surr-')) return 'surrogate';
  }
  const first = chapterIds[0] ?? '';
  if (first.startsWith('dft-')) return 'dft';
  if (first.startsWith('md-')) return 'md';
  if (first.startsWith('mc-')) return 'mc';
  if (first.startsWith('cosmo-')) return 'cosmo';
  if (first.startsWith('mlip-')) return 'mlip';
  if (first.startsWith('fem-') || first.startsWith('cfd-') || first.startsWith('mw-')) return 'fem';
  if (first.startsWith('ml-')) return 'ml';
  if (first.startsWith('mi-')) return 'mi';
  if (first.startsWith('math-')) return 'math';
  if (first.startsWith('neb-')) return 'neb';
  if (first.startsWith('cgmd-')) return 'cgmd';
  if (first.startsWith('piml-')) return 'piml';
  return null;
}
