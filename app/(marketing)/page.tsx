'use client';

import { useEffect, useRef, useState } from 'react';

const SUPABASE_URL = 'https://kcechkmkitenfrnhdzww.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtjZWNoa21raXRlbmZybmhkend3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4MDM5ODcsImV4cCI6MjEwMDM3OTk4N30.9J_HiuaIqHrUuzBj5Iw-ga5KhwR7VjRLUGvWf7CyJqI';
const WAITLIST_ENDPOINT = SUPABASE_URL + '/rest/v1/waitlist_signups';
const WAITLIST_COUNT_ENDPOINT = SUPABASE_URL + '/rest/v1/rpc/get_waitlist_count';
// Real signups start counting from a baseline so the counter reads as an
// already-active waitlist rather than starting at zero.
const WAITLIST_BASE_COUNT = 168;
const LAUNCH_DATE = new Date('2027-01-01T00:00:00');

const DEFAULT_CHIPS = ['What deal types do you offer?', 'Is it free to join?', 'When do you launch?'];

type ChatKbEntry = { test: RegExp; reply: string; chips: string[] };

// TODO: this is a simple keyword matcher. Swap for a real support/AI
// backend once one exists — this just keeps the widget useful pre-launch.
const CHAT_KB: ChatKbEntry[] = [
  {
    test: /subject.?to|sub.?2/,
    reply:
      "Yes — we do Subject-To deals. You take over the seller's existing mortgage payments and terms, often with little money down while keeping their rate in place.",
    chips: ['What about seller finance?', 'What about cash deals?', 'What about novation?'],
  },
  {
    test: /seller ?financ/,
    reply:
      'We do Seller Finance deals too — the seller acts as the bank, so you negotiate your own rate, term, and down payment directly with them.',
    chips: ['What about subject-to?', 'What about novation?', 'Is it free to join?'],
  },
  {
    test: /novation/,
    reply:
      'Novation deals are part of the mix as well — a contract structure that lets us restructure terms mid-deal so both the seller and the investor land on terms that work.',
    chips: ['What about cash deals?', 'What about subject-to?'],
  },
  {
    test: /cash/,
    reply:
      'Yes, plenty of our deals are straightforward cash purchases — priced at a discount, with a fast, clean close and no financing contingencies.',
    chips: ['What about subject-to?', 'What about seller finance?', 'What markets do you cover?'],
  },
  {
    test: /deal type|deal structure|kind of deal|what deals|\bstructure/,
    reply:
      "We work all kinds of deal structures — cash, Subject-To, Seller Finance, and Novation — whatever fits the seller's situation and your strategy best.",
    chips: ['Tell me about cash deals', 'Tell me about subject-to', 'Tell me about seller finance', 'Tell me about novation'],
  },
  {
    test: /free|cost|price|fee/,
    reply: 'Joining the waitlist is completely free, with no obligation to buy anything.',
    chips: ['When do you launch?', 'What deal types do you offer?'],
  },
  {
    test: /market|location|where|city|state/,
    reply: "We're rolling out market by market. Tell us your target market on the waitlist form and we'll prioritize it.",
    chips: ['Is it free to join?', 'When do you launch?'],
  },
  {
    test: /launch|when/,
    reply:
      "We're finalizing our first markets now — join the waitlist and you'll be the first to know the exact date, plus get early access.",
    chips: ['Is it free to join?', 'What markets do you cover?'],
  },
  {
    test: /contact|email|phone|reach|talk to (a )?human/,
    reply: 'You can reach our team directly at hello@bluebirddisposition.com.',
    chips: [],
  },
  {
    test: /brrrr|flip|rental|long.?term|hold/,
    reply:
      "We source deals for every strategy — fix & flip, BRRRR, rental portfolios, and long-term holds. Tell us which one you're focused on in the waitlist form.",
    chips: ['What deal types do you offer?', 'Is it free to join?'],
  },
  {
    test: /^\s*(hi|hello|hey|yo|sup)\b/,
    reply: 'Hey there! 👋 Ask me about deal types, pricing, markets, or launch timing — or tap a suggestion below.',
    chips: DEFAULT_CHIPS,
  },
  { test: /thank/, reply: "Anytime! If anything else comes up, I'm right here.", chips: [] },
  { test: /bye|goodbye/, reply: "Take care! Don't forget to join the waitlist below before you go. 👋", chips: [] },
];

function matchReply(raw: string): { reply: string; chips: string[] } {
  const t = raw.toLowerCase();
  for (const entry of CHAT_KB) {
    if (entry.test.test(t)) return entry;
  }
  return {
    reply:
      'Good question! For a detailed answer, join our waitlist below and our team will follow up directly — or ask me about cash deals, subject-to, seller finance, or novation.',
    chips: DEFAULT_CHIPS,
  };
}

type ChatMsg = { text: string; who: 'user' | 'bot' };

type BirdSpot = {
  top: string;
  left: string;
  size: number;
  opacity: number;
  rotate: number;
  delay: number;
  duration: number;
  // How far (px) the bird roams horizontally — animation direction is
  // "alternate", so it glides right to `left + range`, then smoothly back.
  range: number;
};

// Scattered across the hero's negative space (avoids the copy block on the
// left and the floating deal-card stack on the right) and the signup
// section's dark left column (avoids the white form card, where a white
// silhouette would just vanish). Left positions are biased away from the
// right edge since each bird also roams rightward from its start point.
const HERO_BIRDS: BirdSpot[] = [
  { top: '8%', left: '38%', size: 22, opacity: 0.14, rotate: -12, delay: 0, duration: 11, range: 110 },
  { top: '68%', left: '32%', size: 16, opacity: 0.1, rotate: 8, delay: 1.4, duration: 13, range: 90 },
  { top: '20%', left: '78%', size: 18, opacity: 0.12, rotate: -20, delay: 0.6, duration: 10, range: 130 },
  { top: '78%', left: '4%', size: 26, opacity: 0.09, rotate: 15, delay: 2.1, duration: 14, range: 150 },
  { top: '40%', left: '0%', size: 14, opacity: 0.1, rotate: -6, delay: 0.9, duration: 12, range: 70 },
];

const SIGNUP_BIRDS: BirdSpot[] = [
  { top: '10%', left: '10%', size: 18, opacity: 0.1, rotate: 10, delay: 0.3, duration: 12, range: 100 },
  { top: '55%', left: '2%', size: 24, opacity: 0.08, rotate: -14, delay: 1.8, duration: 14, range: 80 },
  { top: '85%', left: '14%', size: 16, opacity: 0.11, rotate: 6, delay: 1, duration: 10, range: 120 },
  { top: '30%', left: '30%', size: 14, opacity: 0.09, rotate: -8, delay: 2.4, duration: 13, range: 70 },
];

function FloatingBirds({ spots }: { spots: BirdSpot[] }) {
  return (
    <div className="float-birds" aria-hidden="true">
      {spots.map((s, i) => (
        <span
          key={i}
          className="float-bird"
          style={
            {
              top: s.top,
              left: s.left,
              width: s.size,
              height: s.size,
              opacity: s.opacity,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
              '--bird-rotate': `${s.rotate}deg`,
              '--bird-range': `${s.range}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

const FAQS = [
  {
    q: 'Is there a cost to join the waitlist?',
    a: 'No — joining the waitlist is completely free, with no obligation to buy anything, ever.',
  },
  {
    q: 'What kind of deals will I see?',
    a: 'Off-market and pre-market properties sourced directly from motivated sellers and wholesalers — priced below retail, with comps, repair estimates, and ARV included.',
  },
  {
    q: 'What markets do you cover?',
    a: "We're rolling out market by market as we launch. Tell us your target market on the waitlist form and we'll prioritize accordingly.",
  },
  {
    q: 'When exactly do you launch?',
    a: "We're finalizing our first markets now. Join the waitlist and you'll be the first to know the exact date — plus get early access before the public launch.",
  },
];

export default function MarketingPage() {
  // ---------- reveal-on-scroll ----------
  const revealRefs = useRef<(HTMLElement | null)[]>([]);
  let revealIndex = 0;
  const revealRef = (el: HTMLElement | null) => {
    revealRefs.current[revealIndex++] = el;
  };

  useEffect(() => {
    const els = revealRefs.current.filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Scoped smooth-scroll for anchor nav, cleaned up on unmount so it never
  // leaks into the rest of the app.
  useEffect(() => {
    const prev = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'smooth';
    return () => {
      document.documentElement.style.scrollBehavior = prev;
    };
  }, []);

  // ---------- mobile nav ----------
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // ---------- FAQ accordion ----------
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const faqAnswerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    faqAnswerRefs.current.forEach((el, i) => {
      if (!el) return;
      el.style.maxHeight = openFaq === i ? el.scrollHeight + 'px' : '';
    });
  }, [openFaq]);

  // ---------- chat widget ----------
  const [chatClosed, setChatClosed] = useState(true);
  const [chatGreeted, setChatGreeted] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [typing, setTyping] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [badgeHidden, setBadgeHidden] = useState(true);
  const chatMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setBadgeHidden(false), 2500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [messages, typing]);

  function addChatMessage(text: string, who: 'user' | 'bot') {
    setMessages((m) => [...m, { text, who }]);
  }

  function sendChat(raw: string) {
    const text = (raw || '').trim();
    if (!text) return;
    addChatMessage(text, 'user');
    setChips([]);
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      const match = matchReply(text);
      addChatMessage(match.reply, 'bot');
      setChips(match.chips);
    }, 700 + Math.random() * 400);
  }

  function openChat() {
    setChatClosed(false);
    setBadgeHidden(true);
    if (!chatGreeted) {
      setChatGreeted(true);
      setTyping(true);
      window.setTimeout(() => {
        setTyping(false);
        addChatMessage(
          '👋 Hi there! Have questions about our deals — cash, subject-to, seller finance, or novation? Ask me anything, or tap a suggestion below.',
          'bot'
        );
        setChips(DEFAULT_CHIPS);
      }, 550);
    }
  }

  function handleFabClick() {
    if (chatClosed) openChat();
    else setChatClosed(true);
  }

  function handleChatSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendChat(chatInput);
    setChatInput('');
  }

  // ---------- waitlist form ----------
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const investorTypeRef = useRef<HTMLSelectElement>(null);
  const [role, setRole] = useState('');
  const [roleOther, setRoleOther] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ name: false, phone: false, email: false });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [successFirstName, setSuccessFirstName] = useState('');

  // ---------- live waitlist counter ----------
  // Real row count only, layered under the baseline for display — polled
  // rather than a Realtime subscription, since a postgres_changes INSERT
  // event would broadcast the new signup's actual name/email/phone to every
  // visitor's browser (Realtime sends the full row, not just "a row changed").
  const [waitlistCount, setWaitlistCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchCount() {
      try {
        const res = await fetch(WAITLIST_COUNT_ENDPOINT, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
            'Content-Type': 'application/json',
          },
          body: '{}',
        });
        if (!res.ok) return;
        const count = await res.json();
        if (!cancelled && typeof count === 'number') setWaitlistCount(count);
      } catch {
        // Non-fatal — the counter just keeps showing its last known value.
      }
    }

    fetchCount();
    const interval = setInterval(fetchCount, 20000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  // ---------- launch countdown ----------
  // `now` starts null so the server render and first client paint match
  // exactly (avoids a hydration mismatch) — the live countdown swaps in
  // right after mount, same pattern as the app's auction countdown.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const countdown = (() => {
    if (!now) return { days: '--', hours: '--', minutes: '--', seconds: '--' };
    const totalSeconds = Math.max(0, Math.floor((LAUNCH_DATE.getTime() - now.getTime()) / 1000));
    return {
      days: String(Math.floor(totalSeconds / 86400)),
      hours: String(Math.floor((totalSeconds % 86400) / 3600)).padStart(2, '0'),
      minutes: String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0'),
      seconds: String(totalSeconds % 60).padStart(2, '0'),
    };
  })();

  function isValidEmail(v: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }
  function isValidPhone(v: string) {
    return v.replace(/\D/g, '').length >= 10;
  }

  async function handleWaitlistSubmit(e: React.FormEvent) {
    e.preventDefault();

    const name = nameRef.current?.value.trim() || '';
    const phone = phoneRef.current?.value.trim() || '';
    const email = emailRef.current?.value.trim() || '';

    const nameOk = name.length > 1;
    const phoneOk = isValidPhone(phone);
    const emailOk = isValidEmail(email);

    setFieldErrors({ name: !nameOk, phone: !phoneOk, email: !emailOk });
    if (!nameOk || !phoneOk || !emailOk) return;

    setSubmitError(false);
    setSubmitting(true);

    try {
      const res = await fetch(WAITLIST_ENDPOINT, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          name,
          phone,
          email,
          role: role || '',
          role_other: role === 'other' ? roleOther.trim() : '',
          investor_type: investorTypeRef.current?.value || '',
        }),
      });
      if (!res.ok) throw new Error('Request failed with status ' + res.status);
      setSuccessFirstName(name.split(' ')[0]);
      setSubmitted(true);
      setWaitlistCount((c) => (c ?? 0) + 1);
    } catch {
      setSubmitting(false);
      setSubmitError(true);
    }
  }

  const checkIcon = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );

  return (
    <div className="marketing-page">
      <header>
        <nav>
          <a href="#top" className="logo">
            <img className="brand-mark" src="/assets/logo-bird-icon.png" alt="Bluebird Disposition hummingbird mark" />
            <span className="logo-word1">Bluebird</span>
            <span className="logo-word2">Disposition</span>
          </a>
          <ul className="nav-links">
            <li><a href="#audience">Who It&apos;s For</a></li>
            <li><a href="#how">How It Works</a></li>
            <li><a href="#deals">Deal Types</a></li>
            <li><a href="#why">Our Promise</a></li>
            <li><a href="#faq">FAQ</a></li>
          </ul>
          <a href="/login" className="nav-login">Log In</a>
          <a href="#signup" className="btn btn-dark nav-cta">Get Early Access →</a>
          <button
            className="menu-btn"
            aria-label="menu"
            onClick={() => setMobileNavOpen((v) => !v)}
          >
            ☰
          </button>
        </nav>
        <div id="mobileNav" style={{ display: 'none' }} className={`container${mobileNavOpen ? ' show' : ''}`}>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '16px 0', fontWeight: 500 }}>
            <li><a href="#audience">Who It&apos;s For</a></li>
            <li><a href="#how">How It Works</a></li>
            <li><a href="#deals">Deal Types</a></li>
            <li><a href="#why">Our Promise</a></li>
            <li><a href="#faq">FAQ</a></li>
            <li><a href="/login">Log In</a></li>
            <li><a href="#signup" className="btn btn-primary btn-block">Get Early Access</a></li>
          </ul>
        </div>
      </header>

      <div className="launch-banner">
        <div className="container launch-banner-inner">
          <span>🚀 Launching in</span>
          <span className="launch-banner-countdown">
            {countdown.days}d {countdown.hours}h {countdown.minutes}m {countdown.seconds}s
          </span>
          <a href="#signup" className="launch-banner-cta">Reserve your spot →</a>
        </div>
      </div>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <FloatingBirds spots={HERO_BIRDS} />
          <div className="container">
            <div className="hero-copy">
              <div className="eyebrow"><span className="dot"></span> OFF-MARKET DEAL FLOW</div>
              <h1>We find the deal.<br />You <em>keep the profit.</em></h1>
              <p className="lead">
                Tired of the MLS, retail markups, and bidding wars? Bluebird Disposition delivers off-market,
                investor-ready properties straight to your inbox — priced for your strategy, not the open market.
              </p>
              <div className="hero-actions">
                <a href="#signup" className="btn btn-primary">Reserve My Spot →</a>
                <a href="#how" className="text-link">See how it works →</a>
              </div>
              <div className="hero-trust">
                {checkIcon}
                No cost to join. No obligation to buy. Just first look at real deals.
              </div>
            </div>

            <div className="hero-visual">
              <img className="bird-watermark" src="/assets/logo-bird-white.png" alt="" />

              <div className="deal-card card-1">
                <span className="tag new">New Listing</span>
                <div className="label">Off-Market Deal</div>
                <div className="value">412 Maple Ave</div>
                <div className="bar w70"></div>
                <div className="bar w45"></div>
              </div>

              <div className="deal-card card-2">
                <span className="tag hot">ARV Estimate</span>
                <div className="label">After Repair Value</div>
                <div className="value">$285,000</div>
                <div className="bar w70"></div>
                <div className="bar w45"></div>
              </div>

              <div className="deal-card card-3">
                <span className="tag new">Matched</span>
                <div className="label">Investor Match</div>
                <div className="value">Fix &amp; Flip · BRRRR</div>
                <div className="bar w70"></div>
                <div className="bar w45"></div>
              </div>
            </div>
          </div>
        </section>

        {/* SIGNUP */}
        <section id="signup" className="signup">
          <FloatingBirds spots={SIGNUP_BIRDS} />
          <div className="container signup-wrap">
            <div>
              <div className="eyebrow">Founding investor access</div>
              <h2 style={{ marginTop: 14 }}>Be first in line when we launch</h2>
              <p className="section-sub">
                Founding members get free early access and first pick of deals in their market — before we open up to the public.
              </p>

              <div className="waitlist-stats">
                <div>
                  <div className="waitlist-stat-value">
                    {(WAITLIST_BASE_COUNT + (waitlistCount ?? 0)).toLocaleString('en-US')}+
                  </div>
                  <div className="waitlist-stat-label">On the waitlist</div>
                </div>
              </div>

              <ul className="signup-points">
                <li>{checkIcon} Free to join, always</li>
                <li>{checkIcon} First look at deals in your market</li>
                <li>{checkIcon} No spam — we respect your inbox</li>
              </ul>
            </div>

            <div className="form-card">
              {!submitted ? (
                <form id="waitlistForm" noValidate onSubmit={handleWaitlistSubmit}>
                  <h3>Reserve your spot</h3>
                  <p className="form-sub">Takes less than 30 seconds.</p>

                  <div className={`field${fieldErrors.name ? ' invalid' : ''}`}>
                    <label htmlFor="name">Full name</label>
                    <input ref={nameRef} type="text" id="name" name="name" placeholder="Jane Smith" autoComplete="name" />
                    <div className="error-msg">Please enter your name.</div>
                  </div>

                  <div className={`field${fieldErrors.phone ? ' invalid' : ''}`}>
                    <label htmlFor="phone">Phone number</label>
                    <input ref={phoneRef} type="tel" id="phone" name="phone" placeholder="(555) 123-4567" autoComplete="tel" />
                    <div className="error-msg">Please enter a valid phone number.</div>
                  </div>

                  <div className={`field${fieldErrors.email ? ' invalid' : ''}`}>
                    <label htmlFor="email">Email address</label>
                    <input ref={emailRef} type="email" id="email" name="email" placeholder="jane@email.com" autoComplete="email" />
                    <div className="error-msg">Please enter a valid email address.</div>
                  </div>

                  <div className="field">
                    <label htmlFor="role">You are</label>
                    <select id="role" name="role" value={role} onChange={(e) => setRole(e.target.value)}>
                      <option value="">Select one</option>
                      <option value="investor">Investor</option>
                      <option value="wholesaler">Wholesaler</option>
                      <option value="realtor">Realtor</option>
                      <option value="contractor">Contractor</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {role === 'other' && (
                    <div className="field">
                      <label htmlFor="roleOther">Tell us more</label>
                      <input
                        type="text"
                        id="roleOther"
                        value={roleOther}
                        onChange={(e) => setRoleOther(e.target.value)}
                        placeholder="e.g. Property Manager"
                      />
                    </div>
                  )}

                  {role === 'investor' && (
                    <div className="field">
                      <label htmlFor="investorType">I&apos;m mainly interested in</label>
                      <select ref={investorTypeRef} id="investorType" name="investorType" defaultValue="">
                        <option value="">Select one</option>
                        <option value="fix-flip">Fix &amp; Flip</option>
                        <option value="brrrr">BRRRR</option>
                        <option value="rental">Rental Portfolio</option>
                        <option value="long-term">Long-Term Hold</option>
                        <option value="other">Other / Not sure yet</option>
                      </select>
                    </div>
                  )}

                  <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                    {submitting ? 'Submitting…' : 'Join the Waitlist'}
                  </button>
                  {submitError && (
                    <p className="privacy-note" style={{ display: 'block', color: '#dc2626' }}>
                      Something went wrong — please try again in a moment.
                    </p>
                  )}
                  <p className="privacy-note">We respect your inbox. No spam, ever.</p>
                </form>
              ) : (
                <div className="success-box" style={{ display: 'block' }}>
                  <div className="check">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </div>
                  <h3>You&apos;re on the list!</h3>
                  <p>
                    Thanks for joining, {successFirstName || 'there'}. We&apos;ll email you the moment Bluebird
                    Disposition launches in your market.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* AUDIENCE */}
        <section id="audience">
          <div className="container">
            <div className="eyebrow" style={{ color: 'var(--blue-500)' }}>
              <span className="dot" style={{ background: 'var(--blue-500)' }}></span> Built for every strategy
            </div>
            <h2 style={{ marginTop: 14 }}>Whatever your investing playbook, we&apos;ve got deals for it.</h2>
            <p className="section-sub">
              From quick flips to lifelong portfolios — Bluebird Disposition sources properties that pencil out for
              how you actually invest.
            </p>

            <div className="audience-grid">
              <div className="card reveal" ref={revealRef}>
                <div className="icon">🔨</div>
                <h3>Fix &amp; Flip Investors</h3>
                <p>Get in, renovate, and sell for profit. Deals are priced with your rehab budget and margin in mind.</p>
              </div>
              <div className="card reveal" ref={revealRef}>
                <div className="icon">🔁</div>
                <h3>BRRRR Investors</h3>
                <p>Buy, rehab, rent, refinance, repeat — sourced with ARV and rent comps already considered.</p>
              </div>
              <div className="card reveal" ref={revealRef}>
                <div className="icon">🏘️</div>
                <h3>Rental Portfolio Builders</h3>
                <p>Add cash-flowing rentals to your portfolio without competing in retail bidding wars.</p>
              </div>
              <div className="card reveal" ref={revealRef}>
                <div className="icon">🏦</div>
                <h3>Long-Term Holders</h3>
                <p>Buy and hold for equity and appreciation — get in before properties are marked up for retail buyers.</p>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="how-section">
          <div className="container">
            <div className="eyebrow" style={{ color: 'var(--blue-500)' }}>
              <span className="dot" style={{ background: 'var(--blue-500)' }}></span> The process
            </div>
            <h2 style={{ marginTop: 14 }}>How Bluebird Disposition works</h2>
            <p className="section-sub">Simple, fast, and built around getting you to a closing table — not a bidding war.</p>

            <div className="steps">
              <div className="step reveal" ref={revealRef}>
                <div className="num">1</div>
                <h3>Join the waitlist</h3>
                <p>Tell us your market and how you invest — flip, BRRRR, rental, or long-term hold.</p>
              </div>
              <div className="step reveal" ref={revealRef}>
                <div className="num">2</div>
                <h3>Get matched</h3>
                <p>We surface off-market and pre-market deals that fit your buy box.</p>
              </div>
              <div className="step reveal" ref={revealRef}>
                <div className="num">3</div>
                <h3>Review the numbers</h3>
                <p>Every deal comes with comps, repair estimates, and ARV — no guesswork.</p>
              </div>
              <div className="step reveal" ref={revealRef}>
                <div className="num">4</div>
                <h3>Close with confidence</h3>
                <p>Connect directly with sellers and close on terms that work for you.</p>
              </div>
            </div>
          </div>
        </section>

        {/* DEAL STRUCTURES */}
        <section id="deals" className="how-section">
          <div className="container">
            <div className="eyebrow" style={{ color: 'var(--blue-500)' }}>
              <span className="dot" style={{ background: 'var(--blue-500)' }}></span> Flexible deal structures
            </div>
            <h2 style={{ marginTop: 14 }}>We structure every deal to fit how you invest</h2>
            <p className="section-sub">
              Every seller&apos;s situation is different, so we don&apos;t force one structure on every deal. Cash,
              subject-to, seller finance, novation — we do all kinds of deals suitable for you.
            </p>

            <div className="audience-grid">
              <div className="card reveal" ref={revealRef}>
                <div className="icon">💵</div>
                <h3>Cash Deals</h3>
                <p>Straightforward purchases at a discount. No financing contingencies or appraisal delays — just a fast, clean close.</p>
              </div>
              <div className="card reveal" ref={revealRef}>
                <div className="icon">🏠</div>
                <h3>Subject-To</h3>
                <p>Take over the seller&apos;s existing mortgage payments and terms. Keep their rate in place, often with little money down.</p>
              </div>
              <div className="card reveal" ref={revealRef}>
                <div className="icon">🤝</div>
                <h3>Seller Finance</h3>
                <p>The seller acts as the bank. Negotiate your own rate, term, and down payment directly — no bank underwriting required.</p>
              </div>
              <div className="card reveal" ref={revealRef}>
                <div className="icon">🔄</div>
                <h3>Novation</h3>
                <p>A hybrid contract structure that lets us restructure terms mid-deal, so the seller and the investor both land on terms that work.</p>
              </div>
            </div>
            <p className="section-sub" style={{ marginTop: 32, marginBottom: 0 }}>
              Don&apos;t see the structure you&apos;re looking for? Tell us on the waitlist form below — chances are, we can still make it work.
            </p>
          </div>
        </section>

        {/* WHY US / OUR PROMISE */}
        <section id="why">
          <div className="container">
            <div className="eyebrow" style={{ color: 'var(--blue-500)' }}>
              <span className="dot" style={{ background: 'var(--blue-500)' }}></span> Our promise
            </div>
            <h2 style={{ marginTop: 14 }}>Deal flow built for investors, not retail buyers</h2>
            <p className="section-sub">
              We cut out the noise of the MLS and bring you properties sourced directly from motivated sellers and wholesalers.
            </p>

            <div className="features">
              <div className="feature reveal" ref={revealRef}>
                <div className="icon">💲</div>
                <div><h3>Below-market pricing</h3><p>Deals sourced directly from motivated sellers — not marked-up retail listings.</p></div>
              </div>
              <div className="feature reveal" ref={revealRef}>
                <div className="icon">🚫</div>
                <div><h3>No bidding wars</h3><p>Get first access before properties ever go public.</p></div>
              </div>
              <div className="feature reveal" ref={revealRef}>
                <div className="icon">📊</div>
                <div><h3>Real numbers, no guesswork</h3><p>ARV, repair estimates, and comps included with every deal.</p></div>
              </div>
              <div className="feature reveal" ref={revealRef}>
                <div className="icon">🎯</div>
                <div><h3>Matched to your strategy</h3><p>Flip it, BRRRR it, rent it, or hold it — deals filtered to fit your buy box.</p></div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq">
          <div className="container">
            <div className="eyebrow center" style={{ color: 'var(--blue-500)', display: 'flex', justifyContent: 'center' }}>
              <span className="dot" style={{ background: 'var(--blue-500)' }}></span> Questions
            </div>
            <h2 className="center" style={{ marginTop: 14 }}>Frequently asked questions</h2>
            <p className="section-sub center">Everything you want to know before you sign up.</p>

            <div className="faq-list">
              {FAQS.map((faq, i) => (
                <div key={faq.q} className={`faq-item${openFaq === i ? ' open' : ''}`}>
                  <button
                    className="faq-q"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    {faq.q} <span className="plus">+</span>
                  </button>
                  <div
                    className="faq-a"
                    ref={(el) => {
                      faqAnswerRefs.current[i] = el;
                    }}
                  >
                    <p>{faq.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="container">
          <div className="footer-top">
            <a href="#top" className="logo">
              <img className="brand-mark" src="/assets/logo-bird-icon.png" alt="Bluebird Disposition hummingbird mark" />
              <span className="logo-word1">Bluebird</span>
              <span className="logo-word2">Disposition</span>
            </a>
            <a href="#signup" className="btn btn-primary">Get Early Access</a>
          </div>
          <div className="foot-bottom">
            <span>© 2026 Bluebird Disposition. All rights reserved.</span>
            <span><a href="mailto:hello@bluebirddisposition.com">hello@bluebirddisposition.com</a></span>
          </div>
        </div>
      </footer>

      {/* CHAT WIDGET */}
      <div className={`chat-widget${chatClosed ? ' closed' : ''}`}>
        <div className="chat-panel">
          <div className="chat-panel-header">
            <img src="/assets/logo-bird-icon.png" alt="" />
            <div>
              <div className="title">Bluebird Assistant</div>
              <div className="subtitle">Usually replies instantly</div>
            </div>
            <button className="close-x" aria-label="Close chat" onClick={() => setChatClosed(true)}>✕</button>
          </div>
          <div className="chat-messages" ref={chatMessagesRef}>
            {messages.map((m, i) => (
              <div key={i} className={`msg ${m.who}`}>{m.text}</div>
            ))}
            {typing && (
              <div className="msg bot typing">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
            )}
          </div>
          <div className="chat-quick-replies">
            {chips.map((q) => (
              <button key={q} type="button" className="chat-chip" onClick={() => sendChat(q)}>
                {q}
              </button>
            ))}
          </div>
          <form className="chat-input-row" onSubmit={handleChatSubmit}>
            <input
              type="text"
              placeholder="Ask about cash, subject-to, seller finance…"
              autoComplete="off"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button type="submit" aria-label="Send message">➤</button>
          </form>
        </div>
        <button className="chat-fab" aria-label="Open chat" onClick={handleFabClick}>
          💬
          <span className={`fab-badge${badgeHidden ? ' hidden' : ''}`}></span>
        </button>
      </div>
    </div>
  );
}
