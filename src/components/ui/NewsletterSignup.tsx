import { useState } from 'react';
import { Send, CheckCircle } from 'lucide-react';

interface NewsletterSignupProps {
  variant?: 'inline' | 'block';
}

export default function NewsletterSignup({ variant = 'block' }: NewsletterSignupProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
    }, 600);
  };

  if (submitted) {
    return (
      <div className="flex items-center gap-3 text-ishare-teal">
        <CheckCircle size={18} />
        <span className="text-sm font-medium">ご登録ありがとうございます。次号をお届けします。</span>
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <form onSubmit={handleSubmit} className="flex gap-2 max-w-sm">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="メールアドレス"
          required
          className="flex-1 px-4 py-2.5 text-sm border border-ishare-border dark:border-dark-border bg-white dark:bg-dark-card text-ishare-text dark:text-dark-text placeholder-ishare-muted focus:outline-none focus:border-ishare-teal transition-colors rounded-btn"
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-primary gap-1.5"
          aria-label="登録"
        >
          {loading
            ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <Send size={14} />
          }
          登録
        </button>
      </form>
    );
  }

  return (
    <div className="bg-ishare-teal rounded-card p-6 sm:p-8 text-white">
      <p className="text-xs font-medium tracking-widest uppercase text-white/70 mb-3">
        ニュースレター
      </p>
      <h3 className="text-xl font-bold mb-2">週1回、編集長の解釈ノート</h3>
      <p className="text-sm text-white/80 mb-6 leading-relaxed">
        速報ではなく、構造として読む視点をお届けします。無料。解除はいつでも可能。
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="メールアドレス"
          required
          className="flex-1 px-4 py-2.5 text-sm border border-white/30 bg-white/10 text-white placeholder-white/60 focus:outline-none focus:border-white transition-colors rounded-btn backdrop-blur-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-white text-ishare-teal text-sm font-semibold rounded-btn hover:bg-white/90 transition-colors"
          aria-label="無料で登録する"
        >
          {loading
            ? <span className="w-4 h-4 border-2 border-ishare-teal border-t-transparent rounded-full animate-spin" />
            : <Send size={14} />
          }
          無料で登録する
        </button>
      </form>
    </div>
  );
}
