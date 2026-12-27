import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Send,
  RotateCcw,
  Sparkles,
  ArrowUpRight,
  WifiOff,
} from 'lucide-react';
import { PageId } from '../types';
import { AppLanguage, useLanguage } from '../i18n/LanguageContext';
import {
  BotReply,
  askLocalChatbot,
  getContextualSuggestions,
} from '../utils/chatbotEngine';

interface LocalChatbotWidgetProps {
  open: boolean;
  onClose: () => void;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onJumpGlossary: (termId: string) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text?: string;
  reply?: BotReply;
}

function makeWelcomeMessage(lang: AppLanguage): ChatMessage {
  if (lang === 'en') {
    return {
      id: 'welcome',
      sender: 'bot',
      reply: {
        headline: 'MolSim Study Assistant (100% Offline Built-In)',
        sourceLabel: 'In-App Knowledge Base (Glossary, 13 Domains, Software & 114 References)',
        paragraphs: [
          'Hi! I am a zero-API, fully offline study assistant built right into MolSim Academy. Ask me in English about method comparisons ("MD vs MC"), troubleshooting ("DFT SCF not converging"), free software, solubility prediction, or classic papers!',
        ],
        actions: [],
        followUps: [
          'Difference between MD and MC?',
          'Predict solubility',
          'PINN vs FEM?',
          'Free MD software?',
          'DFT SCF not converging',
          'How to use random quiz?',
        ],
      },
    };
  }
  return {
    id: 'welcome',
    sender: 'bot',
    reply: {
      headline: 'MolSim 学習アシスタント（完全オフライン内蔵）',
      sourceLabel: 'アプリ内知識ベース（用語集・全13分野理論・ソフト・文献114報）',
      paragraphs: [
        'こんにちは！API 通信や課金ゼロで動作するアプリ内蔵チャットボットです。用語の意味、手法同士の比較（「〜と〜の違い」）、計算トラブル対策、無料ソフト、一次論文（PDF）などをそのまま日本語で聞いてみてください。',
      ],
      actions: [],
      followUps: [
        'MDとMCの違いは？',
        '溶解度を予測したい',
        'PINNとFEMの違いは？',
        'L1とL2の違いは？',
        'DFTのSCFが収束しない',
        'ランダムクイズのやり方は？',
      ],
    },
  };
}

export const LocalChatbotWidget: React.FC<LocalChatbotWidgetProps> = ({
  open,
  onClose,
  currentPage,
  onNavigate,
  onJumpGlossary,
}) => {
  const { lang, t } = useLanguage();
  const [input, setInput] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [makeWelcomeMessage(lang)]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome' ? [makeWelcomeMessage(lang)] : prev
    );
  }, [lang]);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  if (!open) return null;

  const submitQuestion = (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    const reply = askLocalChatbot(q, lang);
    const ts = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `u-${ts}`, sender: 'user', text: q },
      { id: `b-${ts + 1}`, sender: 'bot', reply },
    ]);
    setInput('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuestion(input);
  };

  const handleActionClick = (action: { page?: PageId; glossaryTermId?: string }) => {
    if (action.glossaryTermId) {
      onJumpGlossary(action.glossaryTermId);
    } else if (action.page) {
      onNavigate(action.page);
    }
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const contextChips = getContextualSuggestions(currentPage, lang);

  return (
    <div
      role="dialog"
      aria-label={t('MolSim ローカル質問チャットボット', 'MolSim Local Study Assistant')}
      style={{
        position: 'fixed',
        top: 64,
        right: 16,
        zIndex: 960,
        width: 'min(420px, calc(100vw - 24px))',
        height: 'min(560px, calc(100vh - 140px))',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 16,
        background: 'var(--bg-card)',
        border: '1px solid var(--border-strong)',
        boxShadow: '0 20px 50px rgba(15, 23, 42, 0.32)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '12px 14px',
          background: 'linear-gradient(135deg, #0f172a, #1e293b)',
          color: '#f8fafc',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={17} style={{ color: '#38bdf8' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', lineHeight: 1.2 }}>
              {t('MolSim 学習質問ボット', 'MolSim Study Assistant')}
            </div>
            <div style={{ fontSize: '0.68rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
              <WifiOff size={10} />{' '}
              {t('完全オフライン・アプリ内知識ベース検索', '100% Offline • Built-in Knowledge Search')}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            onClick={() => setMessages([makeWelcomeMessage(lang)])}
            title={t('会話をリセット', 'Reset conversation')}
            aria-label={t('会話をリセット', 'Reset conversation')}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              color: '#cbd5e1',
              borderRadius: 8,
              padding: 6,
              cursor: 'pointer',
              display: 'flex',
            }}
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            onClick={onClose}
            title={t('閉じる', 'Close')}
            aria-label={t('チャットボットを閉じる', 'Close assistant')}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              color: '#f8fafc',
              borderRadius: 8,
              padding: 6,
              cursor: 'pointer',
              display: 'flex',
            }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Current page quick suggestions bar */}
      <div
        style={{
          padding: '8px 12px',
          background: 'var(--bg-subtle)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          gap: 6,
          overflowX: 'auto',
          flexShrink: 0,
        }}
      >
        {contextChips.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => submitQuestion(chip)}
            style={{
              whiteSpace: 'nowrap',
              fontSize: '0.72rem',
              padding: '4px 9px',
              borderRadius: 999,
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
            }}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {messages.map((msg) => {
          if (msg.sender === 'user') {
            return (
              <div
                key={msg.id}
                style={{
                  alignSelf: 'flex-end',
                  maxWidth: '84%',
                  padding: '8px 12px',
                  borderRadius: '14px 14px 4px 14px',
                  background: 'linear-gradient(135deg, #0284c7, #4f46e5)',
                  color: '#ffffff',
                  fontSize: '0.84rem',
                  lineHeight: 1.5,
                }}
              >
                {msg.text}
              </div>
            );
          }

          const r = msg.reply!;
          return (
            <div
              key={msg.id}
              style={{
                alignSelf: 'flex-start',
                maxWidth: '94%',
                padding: '10px 12px',
                borderRadius: '14px 14px 14px 4px',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                fontSize: '0.81rem',
                lineHeight: 1.55,
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
              }}
            >
              <div style={{ fontSize: '0.68rem', color: 'var(--accent)', fontWeight: 700 }}>
                {r.sourceLabel}
              </div>
              <strong style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                {r.headline}
              </strong>
              {r.paragraphs.map((p, idx) => (
                <p key={idx} style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  {p}
                </p>
              ))}
              {r.bullets && r.bullets.length > 0 && (
                <ul style={{ margin: '2px 0 0 16px', padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {r.bullets.map((b, idx) => (
                    <li key={idx} style={{ color: 'var(--text-primary)', fontSize: '0.78rem' }}>
                      {b}
                    </li>
                  ))}
                </ul>
              )}

              {r.actions.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                  {r.actions.map((act, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="btn-primary btn-sm"
                      style={{ fontSize: '0.74rem', padding: '4px 9px' }}
                      onClick={() => handleActionClick(act)}
                    >
                      {act.label} <ArrowUpRight size={12} />
                    </button>
                  ))}
                </div>
              )}

              {r.followUps.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 3 }}>
                  {r.followUps.map((fu) => (
                    <button
                      key={fu}
                      type="button"
                      onClick={() => submitQuestion(fu)}
                      style={{
                        fontSize: '0.71rem',
                        padding: '3px 8px',
                        borderRadius: 999,
                        border: '1px solid var(--border-strong)',
                        background: 'var(--bg-card)',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                      }}
                    >
                      💬 {fu}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Input bar */}
      <form
        onSubmit={handleFormSubmit}
        style={{
          padding: '10px 12px',
          borderTop: '1px solid var(--border)',
          background: 'var(--bg-card)',
          display: 'flex',
          gap: 8,
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t(
            '例：MDとMCの違い、BFGS、無料のDFTソフト…',
            'e.g., MD vs MC, Predict solubility, Free DFT software...'
          )}
          aria-label={t('チャットボットへの質問入力', 'Ask the study assistant')}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 10,
            border: '1px solid var(--border-strong)',
            background: 'var(--bg-subtle)',
            color: 'var(--text-primary)',
            fontSize: '0.84rem',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          className="btn-primary btn-sm"
          disabled={!input.trim()}
          aria-label={t('送信', 'Send')}
          style={{ padding: '8px 12px' }}
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
};
