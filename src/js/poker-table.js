import { LitElement, html, css } from './lit.min.js';
import './poker-card.js';
import { sound } from './sound.js';
import { i18n } from './i18n.js';

export class PokerTable extends LitElement {
    static properties = {
        gameState: { type: Object },
        viewerSeat: { type: Number },
        currency: { type: String },
        raiseAmount: { type: Number },
        selectedSeat: { type: Object },
        showRaiseModal: { type: Boolean },
        _confirmAllIn: { type: Boolean, state: true },
        isAdmin: { type: Boolean },
        timerPaused: { type: Boolean },
        timeBankCards: { type: Number },
        _timerPhase: { type: String },
        _timerSecondsLeft: { type: Number },
        _timerKey: { type: Number }
    };

    static styles = css`
        :host {
            display: flex;
            flex-direction: column;
            flex: 1;
            min-height: 0;
            width: 100%;
            justify-content: space-between;
            gap: 10px;
            padding: 8px 12px 14px;
            box-sizing: border-box;
        }

        .table-arena {
            position: relative;
            flex: 1;
            min-height: 0;
            width: 100%;
            max-width: clamp(320px, 92vw, 740px);
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .seat-box {
            position: absolute;
            z-index: 3;
            background: rgba(15, 23, 42, 0.92);
            border: 1px solid rgba(255, 255, 255, 0.16);
            border-radius: 8px;
            padding: 2px 4px;
            min-width: 52px;
            text-align: center;
            font-size: 0.56rem;
            cursor: pointer;
            transform: translate(-50%, -50%);
            transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .seat-box.active {
            border-color: #fbbf24;
            box-shadow: 0 0 12px rgba(251, 191, 36, 0.35);
        }

        .turn-timer-track {
            position: absolute;
            left: 3px;
            right: 3px;
            bottom: 1px;
            height: 2.5px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.14);
            overflow: hidden;
        }

        .turn-timer-fill {
            height: 100%;
            width: 100%;
            background: linear-gradient(90deg, #ef4444 0%, #fbbf24 50%, #34d399 100%);
            transform-origin: left center;
            animation: turnCountdown var(--turn-duration, 20s) linear forwards;
        }

        .hero-timer-track {
            width: 100%;
            max-width: 240px;
            height: 3px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.14);
            overflow: hidden;
        }

        .hero-timer-fill {
            height: 100%;
            width: 100%;
            background: linear-gradient(90deg, #ef4444 0%, #fbbf24 50%, #34d399 100%);
            transform-origin: left center;
            animation: turnCountdown var(--turn-duration, 30s) linear forwards;
        }

        .hero-timer-fill.overtime {
            background: #ef4444;
            box-shadow: 0 0 8px rgba(239, 68, 68, 0.85);
        }

        .hero-timer-row {
            width: 100%;
            max-width: 300px;
            display: flex;
            align-items: center;
            gap: 8px;
            justify-content: center;
        }

        .hero-timer-sec {
            font-size: 0.72rem;
            font-weight: 800;
            min-width: 28px;
            text-align: right;
            color: #cbd5e1;
            white-space: nowrap;
        }

        .hero-timer-sec.overtime {
            color: #f87171;
        }

        .timebank-row {
            display: flex;
            align-items: center;
            gap: 6px;
            justify-content: center;
            font-size: 0.72rem;
        }

        .timebank-card {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 2px 6px;
            border-radius: 6px;
            background: rgba(59, 130, 246, 0.22);
            border: 1px solid rgba(96, 165, 250, 0.5);
            color: #93c5fd;
            font-weight: 700;
        }

        .timebank-card.used {
            opacity: 0.28;
            background: rgba(255, 255, 255, 0.06);
            border-color: rgba(255, 255, 255, 0.15);
            color: #64748b;
        }

        .timebank-use-btn {
            border: 1px solid #b45309;
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            color: #1e293b;
            border-radius: 8px;
            padding: 3px 9px;
            font-size: 0.72rem;
            font-weight: 800;
            cursor: pointer;
        }

        .timebank-use-btn:active {
            transform: translateY(1px);
        }

        @keyframes turnCountdown {
            from { transform: scaleX(1); }
            to { transform: scaleX(0); }
        }

        @keyframes turnCountdownAlt {
            from { transform: scaleX(1); }
            to { transform: scaleX(0); }
        }

        .conn-dot {
            position: absolute;
            top: 4px;
            left: 4px;
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: #34d399;
            box-shadow: 0 0 4px rgba(52, 211, 153, 0.7);
        }

        .conn-dot.slow {
            background: #fbbf24;
            box-shadow: 0 0 4px rgba(251, 191, 36, 0.7);
        }

        .conn-dot.offline {
            background: #ef4444;
            box-shadow: 0 0 4px rgba(239, 68, 68, 0.7);
        }

        .seat-box.folded {
            opacity: 0.65;
        }

        .seat-box.folded .seat-cards {
            opacity: 0.35;
        }

        .dealer-chip {
            position: absolute;
            top: -7px;
            right: -7px;
            width: 17px;
            height: 17px;
            border-radius: 50%;
            background: linear-gradient(135deg, #fef08a 0%, #f59e0b 100%);
            color: #1e293b;
            font-size: 0.58rem;
            font-weight: 900;
            display: grid;
            place-items: center;
            border: 1.5px solid #fff;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.55);
            z-index: 5;
        }

        .ai-source-chip {
            position: absolute;
            top: 5px;
            right: 5px;
            width: 7px;
            height: 7px;
            border-radius: 50%;
            z-index: 4;
            box-shadow: 0 0 4px rgba(0, 0, 0, 0.5);
        }

        .ai-source-chip.ai {
            background: #a855f7;
            box-shadow: 0 0 6px rgba(168, 85, 247, 0.8);
        }

        .ai-source-chip.local {
            background: #38bdf8;
            box-shadow: 0 0 6px rgba(56, 189, 248, 0.8);
        }

        .ai-source-chip.pending {
            background: #64748b;
        }

        .dealer-chip-inline {
            display: inline-grid;
            place-items: center;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: linear-gradient(135deg, #fef08a 0%, #f59e0b 100%);
            color: #1e293b;
            font-size: 0.56rem;
            font-weight: 900;
            border: 1.5px solid #fff;
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
            vertical-align: middle;
        }

        .blind-chip {
            position: absolute;
            top: 5px;
            left: 5px;
            width: 7px;
            height: 7px;
            border-radius: 50%;
            z-index: 4;
            box-shadow: 0 0 4px rgba(0, 0, 0, 0.5);
        }

        .blind-chip.sb,
        .blind-chip-inline.sb {
            background: #38bdf8;
            box-shadow: 0 0 6px rgba(56, 189, 248, 0.8);
        }

        .blind-chip.bb,
        .blind-chip-inline.bb {
            background: #fb923c;
            box-shadow: 0 0 6px rgba(251, 146, 60, 0.8);
        }

        .blind-chip-inline.ante {
            background: #facc15;
            box-shadow: 0 0 6px rgba(250, 204, 21, 0.8);
        }

        .blind-chip-inline {
            display: inline-block;
            width: 7px;
            height: 7px;
            border-radius: 50%;
            vertical-align: middle;
        }

        .blinds-legend {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            font-size: 0.65rem;
            color: #cbd5e1;
            margin-top: 2px;
        }

        .blinds-legend-item {
            display: inline-flex;
            align-items: center;
            gap: 4px;
        }

        .action-badge {
            margin-top: 2px;
            display: inline-block;
            padding: 1px 5px;
            border-radius: 999px;
            font-size: 0.48rem;
            font-weight: 800;
            letter-spacing: 0.4px;
            text-transform: uppercase;
        }

        .action-badge.fold { background: rgba(239, 68, 68, 0.25); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.45); }
        .action-badge.check { background: rgba(59, 130, 246, 0.25); color: #93c5fd; border: 1px solid rgba(59, 130, 246, 0.45); }
        .action-badge.call { background: rgba(59, 130, 246, 0.25); color: #93c5fd; border: 1px solid rgba(59, 130, 246, 0.45); }
        .action-badge.raise { background: rgba(16, 185, 129, 0.25); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.45); }

        .seat-name {
            font-weight: 700;
            color: #f8fafc;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 90px;
        }

        .seat-chips {
            color: #34d399;
            font-weight: 600;
            margin-top: 2px;
        }

        .seat-bet {
            color: #fbbf24;
            font-size: 0.7rem;
            margin-top: 2px;
        }

        .seat-cards {
            display: flex;
            justify-content: center;
            gap: 3px;
            margin-top: 4px;
        }

        .felt {
            width: clamp(180px, 54vw, 260px);
            min-height: 118px;
            margin-top: 14px;
            background: radial-gradient(circle, #0f5132 0%, #063b23 75%, #042817 100%);
            border: 4px solid #3f2e21;
            box-shadow: inset 0 0 30px rgba(0, 0, 0, 0.6), 0 10px 24px rgba(0, 0, 0, 0.5);
            border-radius: 40px;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 5px;
            padding: 10px 8px;
        }

        .pot-badge {
            background: rgba(0, 0, 0, 0.55);
            border: 1px solid rgba(251, 191, 36, 0.5);
            color: #fde68a;
            padding: 4px 12px;
            border-radius: 999px;
            font-size: 0.82rem;
            font-weight: 800;
            letter-spacing: 0.5px;
        }

        .community {
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 4px;
            width: 100%;
            max-width: 100%;
            align-items: center;
            justify-items: center;
        }

        .community poker-card[size="fit"] {
            width: 100%;
        }

        .empty-slot {
            width: 100%;
            max-width: 56px;
            aspect-ratio: 54 / 76;
            border-radius: 7px;
            border: 1px dashed rgba(255, 255, 255, 0.22);
            background: rgba(0, 0, 0, 0.15);
        }

        .hero-hand-badge {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 3px 10px;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.85);
            border: 1px solid rgba(52, 211, 153, 0.45);
            color: #6ee7b7;
            font-size: 0.72rem;
            font-weight: 800;
            letter-spacing: 0.3px;
        }

        .stage-label {
            font-size: 0.68rem;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: rgba(255, 255, 255, 0.65);
        }

        .seat-modal {
            position: absolute;
            inset: 0;
            z-index: 20;
            background: transparent;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
        }

        .seat-modal.raise-modal {
            background: transparent;
        }

        .seat-modal-card {
            width: 100%;
            max-width: 260px;
            background: linear-gradient(180deg, #162336 0%, #0c1420 100%);
            border: 1px solid rgba(16, 185, 129, 0.55);
            box-shadow: 0 14px 32px rgba(0, 0, 0, 0.65);
            border-radius: 16px;
            padding: 16px;
            color: #f8fafc;
            font-size: 0.85rem;
        }

        .seat-modal-head {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
            font-weight: 800;
            color: #fde68a;
        }

        .seat-modal-close {
            background: rgba(255, 255, 255, 0.1);
            border: none;
            color: #f8fafc;
            border-radius: 8px;
            padding: 4px 8px;
            cursor: pointer;
            font-weight: 700;
        }

        .hero-area {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
            position: relative;
        }

        .tv-badge {
            position: absolute;
            top: -18px;
            left: 50%;
            transform: translateX(-50%);
            padding: 2px 7px;
            border-radius: 999px;
            font-size: 0.62rem;
            font-weight: 800;
            letter-spacing: 0.04em;
            white-space: nowrap;
            max-width: clamp(90px, 28vw, 160px);
            overflow: hidden;
            text-overflow: ellipsis;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
            z-index: 5;
        }

        .tv-badge.align-left {
            left: 0;
            right: auto;
            transform: none;
        }

        .tv-badge.align-right {
            right: 0;
            left: auto;
            transform: none;
        }

        .tv-bet {
            background: linear-gradient(135deg, #f59e0b, #d97706);
            color: #111827;
        }

        .tv-allin {
            background: linear-gradient(135deg, #ef4444, #b91c1c);
            color: #fff;
            animation: tvPulse 1.1s ease-in-out infinite;
        }

        .tv-winner {
            background: linear-gradient(135deg, #10b981, #047857);
            color: #fff;
            animation: tvPulse 1.1s ease-in-out infinite;
        }

        .seat-box.winner {
            border-color: #34d399;
            box-shadow: 0 0 14px rgba(52, 211, 153, 0.55);
        }

        .hero-tv-badge {
            padding: 4px 12px;
            border-radius: 999px;
            font-size: 0.72rem;
            font-weight: 800;
            letter-spacing: 0.05em;
            background: linear-gradient(135deg, #f59e0b, #d97706);
            color: #111827;
            box-shadow: 0 4px 14px rgba(245, 158, 11, 0.4);
            animation: tvPulse 1.2s ease-in-out infinite;
        }

        .hero-tv-badge.allin {
            background: linear-gradient(135deg, #ef4444, #991b1b);
            color: #fff;
            box-shadow: 0 4px 16px rgba(239, 68, 68, 0.5);
        }

        .hero-tv-badge.winner {
            background: linear-gradient(135deg, #10b981, #047857);
            color: #fff;
            box-shadow: 0 4px 16px rgba(16, 185, 129, 0.5);
        }

        @keyframes tvPulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.06); }
        }

        .flying-chip {
            position: absolute;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: radial-gradient(circle at 35% 35%, #fde047, #eab308 60%, #a16207);
            border: 2px dashed #fff;
            box-shadow: 0 3px 8px rgba(0, 0, 0, 0.5);
            pointer-events: none;
            z-index: 30;
            transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.38s ease;
        }

        .pot-badge.pulse {
            transform: scale(1.12);
            transition: transform 0.2s ease;
        }

        .hero-cards {
            display: flex;
            gap: 10px;
            justify-content: center;
        }

        .hero-info {
            display: flex;
            gap: 12px;
            align-items: center;
            font-size: 0.85rem;
            font-weight: 700;
        }

        .controls {
            width: 100%;
            max-width: 360px;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
        }

        .act-btn {
            border: none;
            border-radius: 12px;
            padding: 12px 6px;
            font-size: 0.78rem;
            font-weight: 800;
            text-transform: uppercase;
            cursor: pointer;
            color: #fff;
            transition: transform 0.1s ease;
        }

        .act-btn:active {
            transform: translateY(2px);
        }

        .act-btn:disabled {
            opacity: 0.4;
            cursor: not-allowed;
        }

        .act-fold { background: linear-gradient(180deg, #ef4444, #b91c1c); box-shadow: 0 4px 0 #7f1d1d; }
        .act-check { background: linear-gradient(180deg, #3b82f6, #1d4ed8); box-shadow: 0 4px 0 #1e3a8a; }
        .act-raise { background: linear-gradient(180deg, #10b981, #047857); box-shadow: 0 4px 0 #064e3b; }
        .act-allin { background: linear-gradient(180deg, #f59e0b, #b45309); box-shadow: 0 4px 0 #78350f; }
    `;

    constructor() {
        super();
        this.gameState = null;
        this.viewerSeat = 0;
        this.currency = 'COP';
        this.raiseAmount = 40;
        this.selectedSeat = null;
        this.showRaiseModal = false;
        this.isAdmin = false;
        this.timerPaused = false;
        this.timeBankCards = 3;
        this._timerPhase = 'idle';
        this._timerSecondsLeft = 0;
        this._timerKey = 0;
        this._turnInterval = null;
        this._activeTurnSignature = null;
        this._prevGameState = null;
        this._seatActions = {};
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._clearTurnTimer();
    }

    _evaluateHeroHand(holeCards = [], community = []) {
        const all = [...holeCards, ...community].filter((c) => c && c.rank && c.suit);
        if (all.length < 2) return '';
        const rankMap = { '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, 'T': 10, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14 };
        const counts = {};
        const suits = {};
        const vals = [];
        for (const c of all) {
            const v = rankMap[String(c.rank).toUpperCase()] || 0;
            if (!v) continue;
            vals.push(v);
            counts[v] = (counts[v] || 0) + 1;
            suits[c.suit] = (suits[c.suit] || 0) + 1;
        }
        const freq = Object.values(counts).sort((a, b) => b - a);
        const isFlush = Object.values(suits).some((n) => n >= 5);
        const unique = [...new Set(vals)].sort((a, b) => a - b);
        if (unique.includes(14)) unique.unshift(1);
        let maxRun = 1, run = 1;
        for (let i = 1; i < unique.length; i++) {
            run = unique[i] === unique[i - 1] + 1 ? run + 1 : 1;
            if (run > maxRun) maxRun = run;
        }
        const isStraight = maxRun >= 5;
        const es = i18n.lang === 'es';
        if (isFlush && isStraight) return es ? 'Escalera de Color' : 'Straight Flush';
        if (freq[0] === 4) return es ? 'Póker' : 'Four of a Kind';
        if (freq[0] === 3 && freq[1] >= 2) return es ? 'Full House' : 'Full House';
        if (isFlush) return es ? 'Color' : 'Flush';
        if (isStraight) return es ? 'Escalera' : 'Straight';
        if (freq[0] === 3) return es ? 'Trío' : 'Three of a Kind';
        if (freq[0] === 2 && freq[1] === 2) return es ? 'Doble Pareja' : 'Two Pair';
        if (freq[0] === 2) return es ? 'Pareja' : 'One Pair';
        if (community.length >= 3 && community.length < 5) {
            if (Object.values(suits).some((n) => n === 4)) return es ? 'Proyecto de Color' : 'Flush Draw';
            if (maxRun === 4) return es ? 'Proyecto de Escalera' : 'Straight Draw';
        }
        return es ? 'Carta Alta' : 'High Card';
    }

    updated(changedProps) {
        if (changedProps.has('gameState') && this.gameState) {
            const st = this.gameState;
            const prev = this._prevGameState;
            if (!prev || prev.hand_number !== st.hand_number || prev.dealer !== st.dealer) {
                this._seatActions = {};
            } else if (prev.stage !== st.stage) {
                const nextActions = {};
                (st.seats || []).forEach((s, idx) => {
                    if (s.folded) nextActions[idx] = 'FOLD';
                });
                this._seatActions = nextActions;
            } else {
                const prevSeats = prev.seats || [];
                const nextActions = { ...this._seatActions };
                (st.seats || []).forEach((s, idx) => {
                    const ps = prevSeats[idx];
                    if (!ps) return;
                    if (s.folded && !ps.folded) {
                        nextActions[idx] = 'FOLD';
                    } else if (s.all_in && !ps.all_in) {
                        nextActions[idx] = 'ALL-IN';
                    } else if ((s.bet || 0) > (ps.bet || 0)) {
                        nextActions[idx] = (s.bet || 0) > (prev.current_bet || 0) ? 'RAISE' : 'CALL';
                    } else if (prev.turn === idx && st.turn !== idx && !s.folded && (s.bet || 0) === (ps.bet || 0)) {
                        nextActions[idx] = 'CHECK';
                    }
                });
                this._seatActions = nextActions;
            }
            this._prevGameState = st;

            const seats = st.seats || [];
            const hero = seats[this.viewerSeat];
            const isHeroTurn = Boolean(
                hero &&
                st.stage !== 'showdown' &&
                st.turn === this.viewerSeat &&
                !hero.folded &&
                !hero.all_in
            );

            if (isHeroTurn) {
                const sig = `${st.hand_number ?? 0}-${st.stage}-${st.turn}-${st.current_bet ?? 0}`;
                if (this._activeTurnSignature !== sig) {
                    this._activeTurnSignature = sig;
                    this._startTurnTimer();
                }
            } else {
                this._activeTurnSignature = null;
                this._clearTurnTimer();
            }
        }
    }

    _clearTurnTimer() {
        if (this._turnInterval) {
            clearInterval(this._turnInterval);
            this._turnInterval = null;
        }
        this._timerPhase = 'idle';
        this._timerSecondsLeft = 0;
    }

    _startTurnTimer() {
        this._clearTurnTimer();
        this._timerPhase = 'base';
        this._timerSecondsLeft = 30;
        this._timerKey = (this._timerKey || 0) + 1;

        this._turnInterval = setInterval(() => {
            if (this.timerPaused) return;
            if (this._timerSecondsLeft > 1) {
                this._timerSecondsLeft -= 1;
                return;
            }

            if (this._timerPhase === 'base') {
                this._timerPhase = 'overtime';
                this._timerSecondsLeft = 10;
                this._timerKey += 1;
                return;
            }

            if (this._timerPhase === 'overtime') {
                const st = this.gameState;
                const seats = st?.seats || [];
                const hero = seats[this.viewerSeat];
                const toCall = hero ? Math.max(0, (st.current_bet || 0) - (hero.bet || 0)) : 0;
                this._clearTurnTimer();
                this._emitAction(toCall > 0 ? 'fold' : 'check');
            }
        }, 1000);
    }

    _useTimeCard() {
        if (this.timeBankCards <= 0 || this._timerPhase === 'idle') return;
        this.timeBankCards -= 1;
        this._startTurnTimer();
    }

    _emitAction(action, amount = 0) {
        this._clearTurnTimer();
        this._activeTurnSignature = null;
        if (action === 'fold') sound.fold();
        else if (action === 'check') sound.check();
        else if (action === 'allin') sound.allin();
        else sound.chips();

        if (action === 'call' || action === 'raise' || action === 'allin') {
            this._spawnFlyingChips();
        }

        this.dispatchEvent(new CustomEvent('poker-action', {
            detail: { action, amount },
            bubbles: true,
            composed: true
        }));
    }

    _spawnFlyingChips() {
        const arena = this.renderRoot?.querySelector('.table-arena');
        const pot = this.renderRoot?.querySelector('.pot-badge');
        if (!arena || !pot) return;

        const aRect = arena.getBoundingClientRect();
        const pRect = pot.getBoundingClientRect();
        const targetX = pRect.left - aRect.left + pRect.width / 2 - 8;
        const targetY = pRect.top - aRect.top + pRect.height / 2 - 8;
        const startX = aRect.width / 2 - 8;
        const startY = aRect.height - 10;

        for (let i = 0; i < 4; i++) {
            const chip = document.createElement('div');
            chip.className = 'flying-chip';
            const offsetX = (i - 1.5) * 10;
            chip.style.left = `${startX + offsetX}px`;
            chip.style.top = `${startY}px`;
            chip.style.opacity = '1';
            arena.appendChild(chip);

            requestAnimationFrame(() => {
                chip.style.transform = `translate(${targetX - (startX + offsetX)}px, ${targetY - startY}px) scale(0.75)`;
                chip.style.opacity = '0.2';
            });

            setTimeout(() => {
                chip.remove();
            }, 400 + i * 35);
        }

        pot.classList.add('pulse');
        setTimeout(() => pot.classList.remove('pulse'), 260);
    }

    _seatPos(idx, total) {
        // Distribute opponents along the outer screen edge (left -> top -> right)
        const angleDeg = total === 1 ? 90 : 195 - (idx * (210 / (total - 1)));
        const rad = (angleDeg * Math.PI) / 180;
        const rx = 43;
        const ry = 43;
        const left = 50 + rx * Math.cos(rad);
        const top = 53 - ry * Math.sin(rad);
        return `left: ${left.toFixed(1)}%; top: ${top.toFixed(1)}%;`;
    }

    render() {
        if (!this.gameState) {
            return html``;
        }

        const st = this.gameState;
        const seats = st.seats || [];
        const hero = seats[this.viewerSeat] || null;
        const opponents = seats.filter((_, idx) => idx !== this.viewerSeat);
        const isHeroTurn = st.turn === this.viewerSeat && st.stage !== 'showdown';
        const toCall = hero ? Math.max(0, (st.current_bet || 0) - (hero.bet || 0)) : 0;

        const community = st.community || [];
        const slots = Array.from({ length: 5 }, (_, i) => community[i] || null);

        return html`
            <div class="table-arena">
                ${opponents.map((op, opIdx) => {
                    const seatIdx = seats.indexOf(op);
                    const isTurn = st.turn === seatIdx && st.stage !== 'showdown';
                    const isWinner = st.stage === 'showdown' && (st.winners || []).some((w) => w.seat === seatIdx);
                    const seatPosStyle = this._seatPos(opIdx, opponents.length);
                    const leftMatch = seatPosStyle.match(/left:\s*([\d.]+)%/);
                    const leftPct = leftMatch ? parseFloat(leftMatch[1]) : 50;
                    const badgeAlign = leftPct > 62 ? 'align-right' : (leftPct < 38 ? 'align-left' : '');
                    return html`
                        <div
                            class="seat-box ${isTurn ? 'active' : ''} ${op.folded ? 'folded' : ''} ${isWinner ? 'winner' : ''}"
                            style=${seatPosStyle}
                            @click=${() => { this.selectedSeat = op; }}>
                            ${(() => {
                                const connClass = op.connected === false || op.connection === 'offline'
                                    ? 'offline'
                                    : ((op.latency && op.latency > 250) || op.connection === 'slow' ? 'slow' : '');
                                return html`<span class="conn-dot ${connClass}" title=${op.latency ? `${op.latency}ms` : 'Online'}></span>`;
                            })()}
                            ${seatIdx === (st.dealer || 0) ? html`<span class="dealer-chip">D</span>` : ''}
                            ${op.is_ai ? html`
                                <span
                                    class="ai-source-chip ${op.ai_source === 'ai' ? 'ai' : (op.ai_source === 'local' ? 'local' : 'pending')}"
                                    title=${op.ai_source === 'ai' ? 'IA (LLM)' : (op.ai_source === 'local' ? 'Motor local' : 'IA pendiente')}></span>
                            ` : ''}
                            ${isWinner
                                ? html`<div class="tv-badge tv-winner ${badgeAlign}">${(st.winners || []).length > 1 ? `🤝 ${i18n.lang === 'es' ? 'EMPATE' : 'SPLIT'}` : `🏆 ${i18n.lang === 'es' ? 'GANADOR' : 'WINNER'}`}</div>`
                                : (op.all_in && !op.folded
                                    ? html`<div class="tv-badge tv-allin ${badgeAlign}">ALL-IN</div>`
                                    : (op.bet > 0 && !op.folded
                                        ? html`<div class="tv-badge tv-bet ${badgeAlign}">${i18n.formatCurrency(op.bet, this.currency)}</div>`
                                        : ''))}
                            ${(() => {
                                const count = seats.length;
                                const dealerIdx = st.dealer || 0;
                                const sbIdx = count === 2 ? dealerIdx : (dealerIdx + 1) % count;
                                const bbIdx = count === 2 ? (dealerIdx + 1) % count : (dealerIdx + 2) % count;
                                const blindDot = seatIdx === sbIdx && (st.small_blind || 0) > 0
                                    ? html`<span class="blind-chip-inline sb" title="SB"></span> `
                                    : (seatIdx === bbIdx && (st.big_blind || 0) > 0
                                        ? html`<span class="blind-chip-inline bb" title="BB"></span> `
                                        : '');
                                return html`
                                    <div class="seat-name">${op.name}</div>
                                    <div class="seat-chips">${blindDot}${i18n.formatCurrency(op.chips, this.currency)}</div>
                                `;
                            })()}
                            ${(() => {
                                const act = op.folded ? 'FOLD' : (this._seatActions?.[seatIdx] || '');
                                if (!act || act === 'ALL-IN') return '';
                                return html`<div class="action-badge ${act.toLowerCase()}">${act}</div>`;
                            })()}
                            <div class="seat-cards">
                                ${(() => {
                                    const dealerIdx = st.dealer || 0;
                                    const posFromDealer = (seatIdx - dealerIdx - 1 + seats.length) % seats.length;
                                    const handKey = st.hand_number ?? st.dealer ?? 0;
                                    const d0 = posFromDealer * 140;
                                    const d1 = (seats.length + posFromDealer) * 140;
                                    return op.cards && op.cards.length === 2
                                        ? op.cards.map((c, cIdx) => html`<poker-card size="xs" from="bottom" rank=${c.rank} suit=${c.suit} .hand=${handKey} .delay=${cIdx === 0 ? d0 : d1}></poker-card>`)
                                        : html`<poker-card size="xs" from="bottom" facedown .hand=${handKey} .delay=${d0}></poker-card><poker-card size="xs" from="bottom" facedown .hand=${handKey} .delay=${d1}></poker-card>`;
                                })()}
                            </div>
                            ${isTurn ? html`
                                <div class="turn-timer-track">
                                    <div class="turn-timer-fill" style="--turn-duration: ${st.turn_timeout || 20}s;"></div>
                                </div>
                            ` : ''}
                        </div>
                    `;
                })}

                <div class="felt">
                    <span class="stage-label">🃏 DEALER • ${st.stage}</span>
                    ${((st.small_blind || 0) > 0 || (st.big_blind || 0) > 0 || (st.ante || 0) > 0) ? html`
                        <div class="blinds-legend">
                            ${(st.small_blind || 0) > 0 ? html`<span class="blinds-legend-item"><span class="blind-chip-inline sb"></span>SB ${i18n.formatCurrency(st.small_blind, this.currency)}</span>` : ''}
                            ${(st.big_blind || 0) > 0 ? html`<span class="blinds-legend-item"><span class="blind-chip-inline bb"></span>BB ${i18n.formatCurrency(st.big_blind, this.currency)}</span>` : ''}
                            ${(st.ante || 0) > 0 ? html`<span class="blinds-legend-item"><span class="blind-chip-inline ante"></span>Ante ${i18n.formatCurrency(st.ante, this.currency)}</span>` : ''}
                        </div>
                    ` : ''}
                    <div class="pot-badge">${i18n.lang === 'es' ? 'BOTE' : 'POT'}: ${i18n.formatCurrency(st.pot || 0, this.currency)}</div>
                    ${(() => {
                        const levels = [...new Set(seats.map((s) => Number(s.total_bet || 0)).filter((v) => v > 0))].sort((a, b) => a - b);
                        if (levels.length < 2) return '';
                        const pots = [];
                        let prev = 0;
                        for (const lvl of levels) {
                            let slice = 0;
                            let eligible = 0;
                            for (const s of seats) {
                                const tb = Number(s.total_bet || 0);
                                if (tb > prev) slice += Math.min(tb, lvl) - prev;
                                if (!s.folded && tb >= lvl) eligible++;
                            }
                            prev = lvl;
                            if (slice > 0 && eligible > 0) pots.push(slice);
                        }
                        if (pots.length < 2) return '';
                        return html`<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:0.65rem;color:#cbd5e1;margin-top:-2px;">
                            ${pots.map((p, idx) => html`<span style="background:rgba(15,23,42,0.75);padding:2px 6px;border-radius:6px;border:1px solid rgba(255,255,255,0.12);">${idx === 0 ? (i18n.lang === 'es' ? 'PRINCIPAL' : 'MAIN') : `${i18n.lang === 'es' ? 'SECUNDARIO' : 'SIDE'} ${idx}`}: ${i18n.formatCurrency(p, this.currency)}</span>`)}
                        </div>`;
                    })()}
                    <div class="community">
                        ${slots.map((c, idx) => c
                            ? html`<poker-card size="fit" rank=${c.rank} suit=${c.suit} .delay=${idx * 120}></poker-card>`
                            : html`<div class="empty-slot"></div>`)}
                    </div>
                </div>

                ${this.showRaiseModal ? (() => {
                    const baseIncrement = st.min_raise || st.big_blind || st.ante || 1;
                    const minR = (st.current_bet || 0) + baseIncrement;
                    const maxR = hero ? hero.chips + (hero.bet || 0) : minR;
                    const twoX = (st.current_bet || 0) > 0 ? st.current_bet * 2 : baseIncrement * 2;
                    const potRaise = (st.current_bet || 0) + (st.pot || baseIncrement);
                    return html`
                    <div class="seat-modal raise-modal" @click=${() => { this.showRaiseModal = false; }}>
                        <div class="seat-modal-card" @click=${(e) => e.stopPropagation()}>
                            <div class="seat-modal-head">
                                <span>${i18n.lang === 'es' ? 'Subir Apuesta' : 'Raise'}</span>
                                <button class="seat-modal-close" @click=${() => { this.showRaiseModal = false; }}>✕</button>
                            </div>
                            <input
                                type="number"
                                inputmode="numeric"
                                min=${Math.min(minR, maxR)}
                                max=${maxR}
                                .value=${this.raiseAmount > 0 ? String(this.raiseAmount) : ''}
                                @keydown=${(e) => {
                                    if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
                                }}
                                @input=${(e) => {
                                    const raw = e.target.value;
                                    if (raw === '') {
                                        this.raiseAmount = 0;
                                        return;
                                    }
                                    let val = Math.floor(Number(raw));
                                    if (Number.isNaN(val) || val < 0) val = 0;
                                    if (val > maxR) val = maxR;
                                    this.raiseAmount = val;
                                    if (String(val) !== raw) e.target.value = String(val);
                                }}
                                @blur=${(e) => {
                                    const clamped = Math.max(Math.min(minR, maxR), Math.min(maxR, Number(this.raiseAmount) || 0));
                                    this.raiseAmount = clamped;
                                    e.target.value = String(clamped);
                                }}
                                style="width:100%;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#fff;font-size:1rem;box-sizing:border-box;margin-bottom:10px;"
                            />
                            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px;">
                                <button class="act-btn act-check" style="padding:8px 4px;" @click=${() => { this.raiseAmount = Math.min(Math.max(minR, Math.round((st.pot || baseIncrement) * 0.5)), maxR); }}>${i18n.lang === 'es' ? '1/2 Bote' : '1/2 Pot'}</button>
                                <button class="act-btn act-check" style="padding:8px 4px;" @click=${() => { this.raiseAmount = Math.min(potRaise, maxR); }}>${i18n.lang === 'es' ? 'Bote' : 'Pot'}</button>
                                <button class="act-btn act-check" style="padding:8px 4px;" @click=${() => { this.raiseAmount = maxR; }}>${i18n.lang === 'es' ? 'Máximo' : 'Max'}</button>
                            </div>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                                <button class="act-btn act-fold" style="width:100%;padding:11px;" @click=${() => {
                                    if (!this._confirmAllIn) {
                                        this._confirmAllIn = true;
                                        return;
                                    }
                                    this._confirmAllIn = false;
                                    this.showRaiseModal = false;
                                    this._emitAction('allin');
                                }}>${this._confirmAllIn ? (i18n.lang === 'es' ? '¿Seguro?' : 'Confirm?') : 'All-In'}</button>
                                <button class="act-btn act-raise" style="width:100%;padding:11px;" @click=${() => {
                                    const finalAmt = Math.max(Math.min(minR, maxR), Math.min(maxR, Number(this.raiseAmount) || minR));
                                    this._confirmAllIn = false;
                                    this.showRaiseModal = false;
                                    this._emitAction('raise', finalAmt);
                                }}>${i18n.lang === 'es' ? 'Confirmar' : 'Confirm Raise'}</button>
                            </div>
                        </div>
                    </div>
                `;
                })() : ''}

                ${this.selectedSeat ? html`
                    <div class="seat-modal" @click=${() => { this.selectedSeat = null; }}>
                        <div class="seat-modal-card" @click=${(e) => e.stopPropagation()}>
                            <div class="seat-modal-head">
                                <span>${this.selectedSeat.name}</span>
                                <button class="seat-modal-close" @click=${() => { this.selectedSeat = null; }}>✕</button>
                            </div>
                            <div>${i18n.lang === 'es' ? 'Fichas' : 'Chips'}: <strong style="color:#34d399">${i18n.formatCurrency(this.selectedSeat.chips, this.currency)}</strong></div>
                            <div style="margin-top:4px;">${i18n.lang === 'es' ? 'Apuesta actual' : 'Current bet'}: <strong style="color:#fbbf24">${i18n.formatCurrency(this.selectedSeat.bet || 0, this.currency)}</strong></div>
                            <div style="margin-top:4px;">${i18n.lang === 'es' ? 'Total en mano' : 'Total in hand'}: <strong>${i18n.formatCurrency(this.selectedSeat.total_bet || 0, this.currency)}</strong></div>
                            <div style="margin-top:6px;color:#94a3b8;">
                                ${i18n.lang === 'es' ? 'Estado' : 'Status'}: ${this.selectedSeat.folded ? (i18n.lang === 'es' ? 'Retirado' : 'Folded') : this.selectedSeat.all_in ? 'All-In' : (i18n.lang === 'es' ? 'Activo' : 'Active')}
                            </div>
                            ${this.isAdmin ? html`
                                <div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.12);display:flex;gap:6px;align-items:center;">
                                    <input
                                        id="refill-amt"
                                        type="number"
                                        value="1000"
                                        min="1"
                                        style="width:90px;padding:6px 8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#34d399;font-weight:700;"
                                    />
                                    <button class="act-btn act-raise" style="padding:7px 10px;flex:1;" @click=${() => {
                                        const val = Number(this.renderRoot?.querySelector('#refill-amt')?.value || 0);
                                        if (val > 0) {
                                            this.dispatchEvent(new CustomEvent('admin-refill', {
                                                detail: { playerId: this.selectedSeat.id, amount: (this.selectedSeat.chips || 0) + val },
                                                bubbles: true,
                                                composed: true
                                            }));
                                            this.selectedSeat = null;
                                        }
                                    }}>${i18n.lang === 'es' ? '+ Recargar' : '+ Refill'}</button>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                ` : ''}
            </div>

            ${hero ? html`
                <div class="hero-area">
                    ${st.stage === 'showdown' && (st.winners || []).some((w) => w.seat === this.viewerSeat) ? html`
                        <div class="hero-tv-badge winner">
                            ${(st.winners || []).length > 1 ? `🤝 ${i18n.lang === 'es' ? 'EMPATE' : 'SPLIT'}` : `🏆 ${i18n.lang === 'es' ? '¡GANASTE!' : 'WINNER!'}`}
                        </div>
                    ` : (isHeroTurn && toCall > 0 ? html`
                        <div class="hero-tv-badge ${opponents.some((o) => o.all_in && !o.folded) ? 'allin' : ''}">
                            ${opponents.some((o) => o.all_in && !o.folded)
                                ? (i18n.lang === 'es' ? '🔥 RIVAL ALL-IN' : '🔥 FACING ALL-IN')
                                : (i18n.lang === 'es' ? '⚡ PARA IGUALAR' : '⚡ TO CALL')} · ${i18n.formatCurrency(toCall, this.currency)}
                        </div>
                    ` : '')}
                    <div class="hero-cards">
                        ${(hero.cards || []).map((c, idx) => {
                            const dealerIdx = st.dealer || 0;
                            const posFromDealer = (this.viewerSeat - dealerIdx - 1 + seats.length) % seats.length;
                            const handKey = st.hand_number ?? st.dealer ?? 0;
                            const delay = ((idx * seats.length) + posFromDealer) * 140;
                            return html`<poker-card size="md" rank=${c.rank} suit=${c.suit} .hand=${handKey} .delay=${delay}></poker-card>`;
                        })}
                    </div>
                    ${(() => {
                        const handLabel = this._evaluateHeroHand(hero.cards, community);
                        return handLabel ? html`<div class="hero-hand-badge">🃏 ${handLabel}</div>` : '';
                    })()}
                    <div class="hero-info">
                        <span>${this.viewerSeat === (st.dealer || 0) ? html`<span class="dealer-chip-inline">D</span> ` : ''}${(() => {
                            const count = seats.length;
                            const dealerIdx = st.dealer || 0;
                            const sbIdx = count === 2 ? dealerIdx : (dealerIdx + 1) % count;
                            const bbIdx = count === 2 ? (dealerIdx + 1) % count : (dealerIdx + 2) % count;
                            if (this.viewerSeat === sbIdx && (st.small_blind || 0) > 0) return html`<span class="blind-chip-inline sb" title="SB"></span> `;
                            if (this.viewerSeat === bbIdx && (st.big_blind || 0) > 0) return html`<span class="blind-chip-inline bb" title="BB"></span> `;
                            return '';
                        })()}${hero.name}</span>
                        <span style="color:#34d399">${i18n.formatCurrency(hero.chips, this.currency)}</span>
                        ${st.stage === 'showdown' && this.isAdmin ? html`
                            <button
                                class="act-btn act-raise"
                                title=${i18n.lang === 'es' ? 'Siguiente Mano' : 'Next Hand'}
                                style="width:34px;height:34px;min-width:34px;padding:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:0.95rem;margin-left:6px;box-shadow:0 0 12px rgba(16,185,129,0.5);"
                                @click=${() => {
                                    this.dispatchEvent(new CustomEvent('next-hand', { bubbles: true, composed: true }));
                                }}>▶</button>
                        ` : ''}
                    </div>
                    ${isHeroTurn ? html`
                        <div class="hero-timer-row">
                            <div class="hero-timer-track">
                                ${this._timerKey >= 0 ? html`
                                    <div
                                        class="hero-timer-fill ${this._timerPhase === 'overtime' ? 'overtime' : ''}"
                                        style="--turn-duration: ${this._timerPhase === 'overtime' ? 10 : 30}s; animation-name: ${this._timerKey % 2 === 0 ? 'turnCountdown' : 'turnCountdownAlt'}; animation-play-state: ${this.timerPaused ? 'paused' : 'running'};"
                                        data-timer-key=${this._timerKey}
                                    ></div>
                                ` : ''}
                            </div>
                            <span class="hero-timer-sec ${this._timerPhase === 'overtime' ? 'overtime' : ''}">
                                ${this._timerPhase === 'overtime'
                                    ? `${this._timerSecondsLeft}s ${toCall > 0 ? (i18n.lang === 'es' ? 'para retirarse' : 'to fold') : (i18n.lang === 'es' ? 'para pasar' : 'to check')}`
                                    : `${this._timerSecondsLeft}s`}
                            </span>
                        </div>
                        <div class="timebank-row">
                            ${[0, 1, 2].map((idx) => html`
                                <span class="timebank-card ${idx >= this.timeBankCards ? 'used' : ''}">⏱</span>
                            `)}
                            ${this._timerPhase === 'overtime' && this.timeBankCards > 0 ? html`
                                <button class="timebank-use-btn" @click=${() => this._useTimeCard()}>
                                    ${i18n.lang === 'es' ? 'Usar carta (+30s)' : 'Use Time Card (+30s)'}
                                </button>
                            ` : ''}
                        </div>
                    ` : ''}
                    ${st.stage === 'showdown' ? '' : html`
                        <div class="controls">
                            <button class="act-btn act-fold" ?disabled=${!isHeroTurn} @click=${() => this._emitAction('fold')}>${i18n.lang === 'es' ? 'Retirarse' : 'Fold'}</button>
                            <button class="act-btn act-check" ?disabled=${!isHeroTurn} @click=${() => this._emitAction(toCall > 0 ? 'call' : 'check')}>
                                ${toCall > 0 ? `${i18n.lang === 'es' ? 'Igualar' : 'Call'} ${i18n.formatCurrency(toCall, this.currency)}` : (i18n.lang === 'es' ? 'Pasar' : 'Check')}
                            </button>
                            <button class="act-btn act-raise" ?disabled=${!isHeroTurn} @click=${() => {
                                const baseIncrement = st.min_raise || st.big_blind || st.ante || 1;
                                const minR = (st.current_bet || 0) + baseIncrement;
                                const maxR = hero ? hero.chips + (hero.bet || 0) : minR;
                                this.raiseAmount = Math.min(minR, maxR);
                                this.showRaiseModal = true;
                            }}>
                                ${i18n.lang === 'es' ? 'Subir' : 'Raise'}
                            </button>
                        </div>
                    `}
                </div>
            ` : ''}
        `;
    }
}

customElements.define('poker-table', PokerTable);
