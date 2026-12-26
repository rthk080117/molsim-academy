import React from 'react';
import {
  BookOpen,
  Compass,
  FlaskConical,
  HelpCircle,
  Search,
  Bookmark,
  Image as ImageIcon,
  FileSpreadsheet,
  Smartphone,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  SlidersHorizontal,
  Link2,
  AlertTriangle,
} from 'lucide-react';
import { PageId } from '../types';
import { GlossaryScope } from '../components/GlossaryContext';

interface GuidePageProps {
  onNavigate: (page: PageId) => void;
}

export const GuidePage: React.FC<GuidePageProps> = ({ onNavigate }) => {
  const routes: {
    title: string;
    badge: string;
    badgeClass: string;
    target: string;
    steps: { label: string; page: PageId }[];
  }[] = [
    {
      title: '① 分子シミュレーション王道コース',
      badge: '初めての方におすすめ',
      badgeClass: 'badge-beginner',
      target: '原子・分子スケールの原理と使い分けを基礎から体系的に学びたい方向け',
      steps: [
        { label: '全体図', page: 'overview' },
        { label: '基礎数学', page: 'math' },
        { label: 'DFT', page: 'dft' },
        { label: 'MD', page: 'md' },
        { label: 'MC', page: 'mc' },
        { label: 'COSMO-RS/SAC', page: 'cosmo' },
      ],
    },
    {
      title: '② 装置設計・マルチフィジックス＆サロゲートコース',
      badge: '化学工学・CAE 向け',
      badgeClass: 'badge-intermediate',
      target: 'マイクロ波加熱・CFD・COMSOL 連成解析から高速代理モデル・逆設計まで進みたい方向け',
      steps: [
        { label: '全体図', page: 'overview' },
        { label: 'COSMO 物性', page: 'cosmo' },
        { label: 'FEM (CFD/MW)', page: 'fem' },
        { label: 'サロゲートモデル', page: 'surrogate' },
        { label: 'PIML', page: 'piml' },
      ],
    },
    {
      title: '③ 機械学習・MI・AI ポテンシャルコース',
      badge: 'データ駆動・AI 向け',
      badgeClass: 'badge-advanced',
      target: '交差検証・回帰/分類・NN・ベイズ最適化・結晶グラフ・MLIP を一気に身につけたい方向け',
      steps: [
        { label: '基礎数学＆最適化', page: 'math' },
        { label: '機械学習 (ML)', page: 'ml' },
        { label: 'MI（自律探索）', page: 'mi' },
        { label: 'MLIP', page: 'mlip' },
      ],
    },
    {
      title: '④ 反応解析・メソスケール発展コース',
      badge: '応用・研究向け',
      badgeClass: 'badge-amber',
      target: '遷移状態探索（NEB/MetaD）や粗視化 MD（Martini/DPD）の難所・落とし穴まで押さえたい方向け',
      steps: [
        { label: 'DFT', page: 'dft' },
        { label: '反応経路探索', page: 'neb' },
        { label: '粗視化 MD', page: 'cgmd' },
        { label: '総合クイズ', page: 'quiz-hub' },
      ],
    },
  ];

  return (
    <GlossaryScope>
      <section className="hero-card">
        <div className="hero-eyebrow">
          <BookOpen size={14} /> User Guide · Learning Roadmap · Features &amp; Offline Tips
        </div>
        <h1>アプリの使い方・学習ガイド</h1>
        <p>
          <strong>MolSim Academy（マルチスケールシミュレーション学習ラボ）</strong>の基本操作、
          <strong>「入門・基礎・発展」3 段階レベルの使い分け</strong>、目的別のおすすめ学習ルート、
          <strong>体験ラボ・総合ランダムクイズ・検索・データ保存</strong>、そしてスマホ／オフライン活用法までをまとめました。
        </p>
      </section>

      {/* 1. 30-second quick start */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ margin: 0 }}>
          <Sparkles size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          まずはここから！30 秒でわかる基本の 3 ステップ
        </h2>
        <div className="grid-3" style={{ gap: 12 }}>
          <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.85rem' }}>
            <strong>Step 1：左メニューからトピックを選ぶ</strong>
            <br />
            「導入・土台」「分子スケール」「連続体・ML」「発展」の順に並んでいます。迷ったらまず
            <strong>「マルチスケール全体図」</strong>か<strong>「実践ツール ＆ 逆引きナビ」</strong>から始めましょう。
          </div>
          <div className="callout" style={{ margin: 0, fontSize: '0.85rem' }}>
            <strong>Step 2：「入門・基礎・発展」＆ イメージ図を切り替える</strong>
            <br />
            各ページ上部のレベルバーでは、<strong>解説の深さと体験ラボの詳細パラメータ</strong>を段階的に解放できるほか、
            右側の<strong>「イメージ図を表示」チェックボックス</strong>で全ページの解説図を一括 ON/OFF できます。
          </div>
          <div className="callout callout-violet" style={{ margin: 0, fontSize: '0.85rem' }}>
            <strong>Step 3：触る → 読む → クイズで定着</strong>
            <br />
            各ページは「体験ラボ」「原理解説（イメージ図付き）」「比較・実践」「理解度クイズ」のタブ構成です。
            仕上げに左メニューの<strong>「総合理解度クイズ」</strong>でランダム確認テストができます。
          </div>
        </div>
      </div>

      {/* 2. Recommended learning routes */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ margin: 0 }}>
          <Compass size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          目的別おすすめ学習ルート（ボタンから直接ジャンプ）
        </h2>
        <div className="grid-2" style={{ gap: 14 }}>
          {routes.map((rt) => (
            <div
              key={rt.title}
              style={{
                padding: '14px 16px',
                borderRadius: 12,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                <strong style={{ fontSize: '0.92rem' }}>{rt.title}</strong>
                <span className={`badge ${rt.badgeClass}`}>{rt.badge}</span>
              </div>
              <div className="text-secondary" style={{ fontSize: '0.8rem' }}>{rt.target}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 4 }}>
                {rt.steps.map((st, idx) => (
                  <React.Fragment key={st.page + idx}>
                    <button
                      className="btn-secondary btn-sm"
                      onClick={() => onNavigate(st.page)}
                      style={{ fontSize: '0.78rem' }}
                    >
                      {st.label}
                    </button>
                    {idx < rt.steps.length - 1 && (
                      <ArrowRight size={13} className="text-muted" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Feature map */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ margin: 0 }}>
          <SlidersHorizontal size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          便利な機能マップ（使いこなすコツ）
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="styled-table">
            <thead>
              <tr>
                <th>機能・ボタン</th>
                <th>場所</th>
                <th>できること・活用のコツ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong><FlaskConical size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />体験ラボ ＆ 物性リレー</strong>
                </td>
                <td>各トピックの先頭タブ</td>
                <td>
                  スライダーやプリセット操作に加え、ML 回帰・過学習・勾配降下ラボでは<strong>グラフ内をクリックしてデータ点や初期点を直接配置</strong>できます。
                  また <strong>COSMO → FEM → サロゲート → MI</strong> と計算物性を引き継ぐマルチスケール連携ボタンも備えています。
                </td>
              </tr>
              <tr>
                <td>
                  <strong>実装体験（手順シミュレータ）</strong>
                </td>
                <td>全 13 トピックの「実装体験」タブ</td>
                <td>
                  <strong>COSMO-RS（構造→DFT→.cosmo→統計熱力学→γ）</strong>や<strong>FEM（ジオメトリ→境界条件→メッシュ→ソルバー→検証）</strong>など、
                  全 13 手法の標準実装手順をステップ形式で実践体験できます。<strong>「推奨ベストプラクティス」</strong>と<strong>「典型的な失敗例」</strong>を切り替えて上流ミスが下流へ波及する様子も確認できます。
                </td>
              </tr>
              <tr>
                <td>
                  <strong><HelpCircle size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />総合理解度クイズ</strong>
                </td>
                <td>左メニュー「実務ガイド &amp; 辞典」</td>
                <td>
                  全 14 トピック・164 問から<strong>難易度（入門/基礎/発展）とトピックをチェックボックスで自由選択</strong>してランダムテストを実行できます。
                  未正解・苦手問題の優先出題や、テスト後の誤答だけ再挑戦にも対応。
                </td>
              </tr>
              <tr>
                <td>
                  <strong><Search size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />横断検索（Ctrl+K）</strong>
                </td>
                <td>画面右上ツールバー</td>
                <td>
                  キーワード 1 つでページ・用語集・トラブルシューティングを瞬時に横断検索できます（Mac は <code>Cmd+K</code>）。
                </td>
              </tr>
              <tr>
                <td>
                  <strong><ImageIcon size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />PNG / <FileSpreadsheet size={14} style={{ verticalAlign: 'middle', marginRight: 2 }} />CSV 保存</strong>
                </td>
                <td>画面右上ツールバー</td>
                <td>
                  現在開いている体験ラボのグラフ画像を <strong>PNG</strong> で、表・計測値を <strong>CSV</strong> でワンクリック保存し、レポートや発表資料にそのまま活用できます。
                </td>
              </tr>
              <tr>
                <td>
                  <strong><Bookmark size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />ブックマーク・メモ・復習</strong>
                </td>
                <td>画面右上ツールバー</td>
                <td>
                  ページごとの自由メモ・お気に入り登録・間違えたクイズの一覧復習ができます。JSON 形式での書き出し／読み込みによるバックアップにも対応。
                </td>
              </tr>
              <tr>
                <td>
                  <strong><Link2 size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />用語リンク ＆ 参考文献プルタブ</strong>
                </td>
                <td>解説文中 ＆ ページ最下部</td>
                <td>
                  点線下線の専門用語をクリックすると用語集へジャンプし、上部の戻るボタンで元のページへ 1 クリック復帰できます。
                  各ページ最下部の「参考文献」はプルタブ開閉式で、<strong>PDF バッジは一次論文全文確認済み</strong>を示します。
                </td>
              </tr>
              <tr>
                <td>
                  <strong>💬 学習質問ボット（完全オフライン）</strong>
                </td>
                <td>画面右上ツールバー（「メモ・復習」の隣）</td>
                <td>
                  アプリ内の用語集・全 13 分野理論・トラブル診断・ソフト図鑑・参考文献 114 報をオフライン検索して即答します。
                  「MDとMCの違い」「溶解度を予測したい」「DFTのSCFが収束しない」など自然な言葉で質問でき、関連ページへ直接ジャンプできます。
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Mobile & Offline guide */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0 }}>
          <Smartphone size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          スマートフォン（iPhone / Android）・オフラインでの使い方
        </h2>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="callout callout-emerald" style={{ margin: 0, fontSize: '0.84rem' }}>
            <strong>方法 A：公開 URL（PWA）をホーム画面に追加（おすすめ）</strong>
            <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
              <li><strong>iPhone (Safari)</strong>：共有ボタン（□↑）→「ホーム画面に追加」</li>
              <li><strong>Android (Chrome)</strong>：右上メニュー（︙）→「アプリをインストール / ホーム画面に追加」</li>
              <li>一度開くと Service Worker が自動キャッシュするため、<strong>2 回目以降は機内モードでも数式・ラボ含め完全動作</strong>します。</li>
            </ul>
          </div>
          <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
            <strong>方法 B：オフライン単一 HTML をローカル保存</strong>
            <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
              <li>左サイドバー下部の<strong>「オフライン版を保存 (iOS/Android)」</strong>から単一 HTML をダウンロード可能。</li>
              <li>PC ブラウザで直接開くだけでネット不要で動作します（※Android でローカル HTML を開く際は Chrome または HTML Viewer 系アプリから開いてください）。</li>
            </ul>
          </div>
        </div>
        <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.82rem' }}>
          <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          <strong>プライバシーと進捗データの保存について：</strong>
          閲覧履歴・クイズ正誤・ブックマーク・学習メモはすべてお使いのブラウザ内（<code>localStorage</code>）にのみ保存され、外部サーバーへ送信されることはありません。
        </div>
      </div>

      {/* 4.5 Usage, Download & Disclaimer Notice */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0 }}>
          <AlertTriangle size={18} style={{ verticalAlign: 'middle', marginRight: 6, color: 'var(--amber)' }} />
          ご利用・ダウンロード時の注意点（免責事項・引用・動作環境）
        </h2>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="callout callout-amber" style={{ margin: 0, fontSize: '0.84rem' }}>
            <strong>URL を開いてブラウザで利用する際の注意</strong>
            <ul style={{ margin: '6px 0 0 18px', padding: 0, lineHeight: 1.65 }}>
              <li><strong>生成 AI による作成（妥当性確認は利用者責任）：</strong>本アプリの解説・数式・コード・クイズ等は<strong>生成 AI を用いて作成されています</strong>。誤記や過度な簡略化が含まれる可能性を排除できないため、<strong>内容の科学的妥当性の確認および利用判断はあくまでも利用者ご自身に委ねられます</strong>。</li>
              <li><strong>教育・学習目的の近似モデル：</strong>体験ラボや「実装体験」で出力される計算結果・設定プレビューは原理理解のための簡易モデルです。実設計・研究論文・安全評価には必ず専門ソフトと公式マニュアルで再検証してください。</li>
              <li><strong>参考文献・原著引用ルール：</strong>レポート・論文へ引用する際は本アプリの解説ではなく、必ず原著論文（DOI リンク先）の原文を確認してください（有料誌は所属機関購読等が必要）。</li>
              <li><strong>代表ソフト図鑑のライセンス：</strong>無償・学術無償・有償区分は作成時点の目安です。商用利用可否・最新条項は必ず各ソフトの公式サイトで確認してください。</li>
              <li><strong>CSV 読み込みと機密データ（MI ラボ）：</strong>CSV データはブラウザ内のみで処理され外部送信されませんが、未公開研究データや企業機密を扱う際は所属組織の情報管理規定に従ってください。</li>
              <li><strong>質問ボットの仕様：</strong>オンライン生成 AI ではなくアプリ内知識ベースのオフライン検索のため、外部送信されない一方、未収録の話題には回答できない場合があります。</li>
            </ul>
          </div>
          <div className="callout" style={{ margin: 0, fontSize: '0.84rem' }}>
            <strong>データ管理・ダウンロード・動作環境に関する注意</strong>
            <ul style={{ margin: '6px 0 0 18px', padding: 0, lineHeight: 1.65 }}>
              <li><strong>データ保存と消去リスク：</strong>進捗・メモ・クイズ履歴はブラウザの <code>localStorage</code> にのみ保存され、端末間同期されません。履歴削除で消えるため、右上の「メモ・復習」から JSON バックアップを推奨します。</li>
              <li><strong>通常利用はダウンロード不要：</strong>公開 URL を開くだけで全機能が使えます（初回のみ約 3 MB 読込、最新 Chrome / Edge / Safari / Firefox 推奨）。</li>
              <li><strong>スマホ単体 HTML の OS 制限：</strong>Android / iOS では単体 HTML ファイルを直接タップしてもセキュリティ制限で開けない場合があります。スマホは公開 URL から「ホーム画面に追加（PWA）」を推奨します（更新反映時はリロード）。</li>
              <li><strong>ソースコード実行要件：</strong>GitHub からソースをダウンロードしてローカル起動する場合は <strong>Node.js 20 以上</strong>と初回 <code>npm install</code> が必要です。</li>
              <li><strong>端末負荷・公開変更・無保証：</strong>リアルタイム計算は端末 CPU を使用するため、古いスマホ等では動作が重くなる場合があります。個人公開教材のため予告なく内容変更・公開停止を行う場合があり、MIT License のもと一切の無保証（AS IS）で提供されます。</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 5. Quick jump buttons */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <strong style={{ fontSize: '0.92rem' }}>さっそく学習を始めてみましょう！</strong>
        <div className="preset-row">
          <button className="btn-primary btn-sm" onClick={() => onNavigate('overview')}>
            マルチスケール全体図へ
          </button>
          <button className="btn-secondary btn-sm" onClick={() => onNavigate('toolkit')}>
            手法逆引きナビ（どれを使う？）
          </button>
          <button className="btn-secondary btn-sm" onClick={() => onNavigate('quiz-hub')}>
            総合理解度クイズ（ランダム）
          </button>
        </div>
      </div>
    </GlossaryScope>
  );
};
