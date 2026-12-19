import { LitElement, html, css } from './lit.min.js';
import { i18n } from './i18n.js';
import { sound } from './sound.js';
import { rtcLounge } from './rtc-lounge.js';
import './poker-table.js';
import './guayabita-table.js';
import './ambicioso-table.js';

export class PokerApp extends LitElement {
    static properties = {
        activeTab: { type: String },
        ready: { type: Boolean },
        settings: { type: Object },
        savedNotice: { type: Boolean },
        trainingSeats: { type: Number },
        trainingChips: { type: Number },
        trainingSessionId: { type: Number },
        trainingState: { type: Object },
        trainingOdds: { type: Object },
        trainingLoading: { type: Boolean },
        showOddsModal: { type: Boolean },
        muted: { type: Boolean },
        loungeData: { type: Object },
        loungeName: { type: String },
        loungeCode: { type: String },
        joiningTable: { type: Boolean },
        joinError: { type: String },
        loungeSmallBlind: { type: Number },
        loungeBigBlind: { type: Number },
        loungeAnte: { type: Number },
        showAdminPlayersModal: { type: Boolean },
        showSummaryModal: { type: Boolean },
        timerPaused: { type: Boolean },
        hostDisconnected: { type: Boolean },
        hostRejoinedNotice: { type: Boolean }
    };

    static styles = css`
        :host {
            display: flex;
            flex-direction: column;
            height: 100dvh;
            width: 100%;
            background:
                radial-gradient(circle at 50% 20%, rgba(16, 185, 129, 0.18) 0%, transparent 55%),
                radial-gradient(circle at 50% 80%, rgba(251, 191, 36, 0.08) 0%, transparent 50%),
                #070d14;
            color: #f1f5f9;
            position: relative;
            overflow: hidden;
            box-sizing: border-box;
        }

        :host([theme="light"]) {
            background:
                radial-gradient(circle at 50% 20%, rgba(16, 185, 129, 0.14) 0%, transparent 55%),
                #f1f5f9;
            color: #0f172a;
        }

        :host([theme="light"]) .bg-suits {
            opacity: 0.05;
            color: #0f172a;
        }

        :host([theme="light"]) .logo-box p {
            color: #475569;
        }

        :host([theme="light"]) .game-btn.lounge,
        :host([theme="light"]) .game-btn.guayabita,
        :host([theme="light"]) .game-btn.training,
        :host([theme="light"]) .game-btn.options,
        :host([theme="light"]) .back-btn,
        :host([theme="light"]) button.primary,
        :host([theme="light"]) button.secondary {
            background: linear-gradient(180deg, #ffffff 0%, #e2e8f0 100%);
            color: #0f172a;
            border: 1px solid rgba(16, 185, 129, 0.55);
            box-shadow: 0 5px 0 #cbd5e1, 0 0 14px rgba(16, 185, 129, 0.2);
        }

        :host([theme="light"]) .card {
            background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
            border: 1px solid rgba(16, 185, 129, 0.4);
            box-shadow: 0 12px 28px rgba(15, 23, 42, 0.12);
        }

        :host([theme="light"]) .card h2 {
            color: #047857;
        }

        :host([theme="light"]) .card p,
        :host([theme="light"]) .field label {
            color: #475569;
        }

        :host([theme="light"]) .field select,
        :host([theme="light"]) .field input {
            background: #ffffff;
            color: #0f172a;
            border-color: #cbd5e1;
        }

        :host([theme="light"]) .lang-badge,
        :host([theme="light"]) .status-pill {
            background: #fef3c7;
            color: #92400e;
            border-color: #f59e0b;
        }

        :host([theme="light"]) .logo-box h1 {
            background: linear-gradient(180deg, #b45309 0%, #92400e 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            text-shadow: none;
        }

        .bg-suits {
            position: absolute;
            inset: -25%;
            pointer-events: none;
            opacity: 0.06;
            font-size: 1.5rem;
            display: grid;
            grid-template-columns: repeat(8, 1fr);
            gap: 10px;
            place-items: center;
            transform: rotate(-15deg);
        }

        .lobby {
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            padding: 24px;
            z-index: 1;
            gap: 28px;
        }

        .logo-box {
            text-align: center;
            margin-top: clamp(8px, 2dvh, 24px);
        }

        .logo-emblem {
            font-size: 3.2rem;
            line-height: 1;
            margin-bottom: 10px;
            display: flex;
            justify-content: center;
            gap: 14px;
        }

        .suit-spade {
            color: #e0f2fe;
            text-shadow: 0 0 10px #38bdf8, 0 0 24px #0284c7;
        }

        .suit-heart {
            color: #fee2e2;
            text-shadow: 0 0 10px #ef4444, 0 0 24px #dc2626;
        }

        .suit-diamond {
            color: #ffe4e6;
            text-shadow: 0 0 10px #f43f5e, 0 0 24px #e11d48;
        }

        .suit-club {
            color: #d1fae5;
            text-shadow: 0 0 10px #10b981, 0 0 24px #059669;
        }

        .logo-box h1 {
            font-size: 2rem;
            font-weight: 900;
            letter-spacing: 2px;
            text-transform: uppercase;
            background: linear-gradient(180deg, #fde68a 0%, #f59e0b 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            text-shadow: 0 4px 20px rgba(245, 158, 11, 0.25);
        }

        .logo-box p {
            font-size: 0.82rem;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            color: #94a3b8;
            margin-top: 6px;
        }

        .menu-stack {
            width: 100%;
            max-width: 340px;
            max-height: 100%;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: clamp(8px, 1.6vh, 14px);
            padding-bottom: 4px;
        }

        .game-btn {
            width: 100%;
            border: none;
            border-radius: 16px;
            padding: clamp(11px, 2vh, 16px) 18px;
            display: flex;
            align-items: center;
            gap: clamp(10px, 2vw, 14px);
            text-align: left;
            cursor: pointer;
            transition: transform 0.12s ease, filter 0.12s ease;
            position: relative;
            flex-shrink: 0;
        }

        .game-btn:active {
            transform: translateY(3px);
        }

        .game-btn.lounge,
        .game-btn.guayabita,
        .game-btn.training,
        .game-btn.options {
            background: linear-gradient(180deg, #162336 0%, #0c1420 100%);
            color: #f8fafc;
            border: 1px solid rgba(16, 185, 129, 0.6);
            box-shadow: 0 5px 0 #050b12, 0 0 18px rgba(16, 185, 129, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.1);
        }

        .game-btn .btn-icon {
            font-size: 1.7rem;
            line-height: 1;
        }

        .game-btn .btn-text {
            display: flex;
            flex-direction: column;
        }

        .game-btn .btn-title {
            font-size: 1.05rem;
            font-weight: 800;
            letter-spacing: 0.6px;
            text-transform: uppercase;
        }

        .game-btn .btn-sub {
            font-size: 0.74rem;
            opacity: 0.85;
            margin-top: 2px;
        }

        .topbar {
            position: sticky;
            top: 0;
            padding: calc(env(safe-area-inset-top, 20px) + 12px) 20px 10px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: rgba(8, 15, 26, 0.72);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            z-index: 50;
        }

        .back-btn {
            background: linear-gradient(180deg, #162336 0%, #0c1420 100%);
            border: 1px solid rgba(16, 185, 129, 0.55);
            box-shadow: 0 4px 0 #050b12, 0 0 14px rgba(16, 185, 129, 0.25);
            color: #f8fafc;
            border-radius: 12px;
            padding: 8px 14px;
            font-size: 0.82rem;
            font-weight: 800;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            cursor: pointer;
            transition: transform 0.1s ease;
        }

        .back-btn:active {
            transform: translateY(2px);
        }

        .lang-badge {
            font-size: 0.72rem;
            text-transform: uppercase;
            padding: 4px 9px;
            border-radius: 999px;
            background: rgba(251, 191, 36, 0.15);
            color: #fcd34d;
            border: 1px solid rgba(251, 191, 36, 0.3);
        }

        main {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            padding: clamp(10px, 2dvh, 20px) clamp(14px, 3vw, 28px) max(24px, env(safe-area-inset-bottom, 24px));
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            align-items: center;
            z-index: 1;
        }

        main.table-view {
            overflow: hidden;
            padding: 4px clamp(8px, 2vw, 16px) max(8px, env(safe-area-inset-bottom, 8px));
        }

        .card {
            width: 100%;
            max-width: clamp(320px, 88vw, 520px);
            background: linear-gradient(180deg, rgba(22, 35, 54, 0.92) 0%, rgba(12, 20, 32, 0.96) 100%);
            border: 1px solid rgba(16, 185, 129, 0.45);
            box-shadow: 0 16px 36px rgba(0, 0, 0, 0.6), 0 0 24px rgba(16, 185, 129, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.08);
            border-radius: 20px;
            padding: clamp(14px, 2.5dvh, 26px) clamp(14px, 3vw, 24px);
            margin-bottom: clamp(10px, 1.8dvh, 18px);
        }

        .card h2 {
            font-size: 1.2rem;
            font-weight: 900;
            letter-spacing: 1px;
            text-transform: uppercase;
            margin-bottom: 10px;
            color: #fde68a;
        }

        .card p {
            font-size: 0.88rem;
            line-height: 1.45;
            color: #cbd5e1;
            margin-bottom: 16px;
        }

        .status-pill {
            display: inline-block;
            font-size: 0.76rem;
            padding: 6px 10px;
            border-radius: 8px;
            background: rgba(251, 191, 36, 0.12);
            color: #fcd34d;
            border: 1px solid rgba(251, 191, 36, 0.25);
        }

        .actions {
            display: flex;
            flex-direction: column;
            gap: 12px;
            margin-top: 18px;
        }

        button.primary {
            background: linear-gradient(180deg, #162336 0%, #0c1420 100%);
            border: 1px solid rgba(16, 185, 129, 0.65);
            box-shadow: 0 5px 0 #050b12, 0 0 18px rgba(16, 185, 129, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1);
            color: #f8fafc;
            border-radius: 14px;
            padding: 14px 16px;
            font-size: 0.92rem;
            font-weight: 800;
            letter-spacing: 0.6px;
            text-transform: uppercase;
            cursor: pointer;
            transition: transform 0.1s ease;
        }

        button.primary:active {
            transform: translateY(3px);
        }

        button.secondary {
            background: linear-gradient(180deg, #162336 0%, #0c1420 100%);
            border: 1px solid rgba(16, 185, 129, 0.35);
            box-shadow: 0 5px 0 #050b12, 0 0 12px rgba(16, 185, 129, 0.15);
            color: #cbd5e1;
            border-radius: 14px;
            padding: 13px 16px;
            font-size: 0.9rem;
            font-weight: 700;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            cursor: pointer;
            transition: transform 0.1s ease;
        }

        button.secondary:active {
            transform: translateY(3px);
        }

        .field {
            margin-bottom: 14px;
        }

        .field label {
            display: block;
            font-size: 0.82rem;
            color: #94a3b8;
            margin-bottom: 6px;
        }

        .field select,
        .field input {
            width: 100%;
            box-sizing: border-box;
            padding: 11px 12px;
            border-radius: 10px;
            border: 1px solid rgba(255, 255, 255, 0.15);
            background: rgba(15, 23, 42, 0.85);
            color: #f8fafc;
            font-size: 0.92rem;
        }

        .saved-msg {
            margin-top: 10px;
            font-size: 0.85rem;
            color: #34d399;
            text-align: center;
        }
    `;

    constructor() {
        super();
        this.activeTab = 'menu';
        this.ready = false;
        this.savedNotice = false;
        this.trainingSeats = 2;
        this.trainingChips = 1000;
        this.trainingSessionId = 0;
        this.trainingState = null;
        this.trainingOdds = null;
        this.trainingLoading = false;
        this.showOddsModal = false;
        this.muted = false;
        this.loungeData = null;
        this.loungeName = '';
        this.loungeCode = '';
        this.joiningTable = false;
        this.joinError = '';
        this.loungeSmallBlind = 10;
        this.loungeBigBlind = 20;
        this.loungeAnte = 0;
        this.guayabitaAnte = 10;
        this.guayabitaPenalty = 10;
        this.guayabitaMinBet = 10;
        this.ambiciosoAnte = 10;
        this.ambiciosoDiceCount = 1;
        this.ambiciosoTargetPoints = 100;
        this.ambiciosoTwoDiceRule = 'classic';
        this.showAdminPlayersModal = false;
        this.settings = {
            language: 'auto',
            theme: 'dark',
            currency: 'COP',
            ai_provider: 'gemini',
            api_key: '',
            username: ''
        };
    }

    async connectedCallback() {
        super.connectedCallback();
        this._onVisibilityChange = () => {
            if (document.visibilityState !== 'visible') return;
            const tid = this.loungeData?.table_id;
            if (!tid) return;
            if (this.loungeData.is_admin) {
                if (!rtcLounge._pollTimer) {
                    this.loungeCode = tid;
                    this.joinTable();
                }
            } else if (rtcLounge.hostDc?.readyState !== 'open' && !this.joiningTable) {
                this.loungeCode = tid;
                this.joinTable();
            }
        };
        document.addEventListener('visibilitychange', this._onVisibilityChange);
        this._onPopState = () => {
            if (this.showOddsModal) {
                this.showOddsModal = false;
                return;
            }
            if (this.activeTab === 'training' && this.trainingState) {
                this.resetTraining();
                return;
            }
            if (this.activeTab !== 'menu') {
                this.activeTab = 'menu';
            }
        };
        window.addEventListener('popstate', this._onPopState);
        await this.loadSettings();
        this.setAttribute('theme', this.settings.theme || 'dark');
        await i18n.init(this.settings.language);
        this.ready = true;
        this._tryRestoreSession();
    }

    async _tryRestoreSession() {
        try {
            const raw = localStorage.getItem('pm_active_session');
            if (!raw) return;
            const sess = JSON.parse(raw);
            if (!sess?.code || !sess?.player_id) return;
            const payload = {
                cmd: 'get_state',
                code: sess.code,
                player_id: sess.player_id,
                admin_token: sess.admin_token || ''
            };
            const res = await fetch('api/lounge.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (data.ok && !data.state?.closed) {
                this.loungeData = data;
                this.loungeCode = sess.code;
                this.loungePlayerId = sess.player_id;
                this.loungeAdminToken = sess.admin_token || '';
                const m = data.state?.mode;
                this.activeTab = m === 'guayabita' ? 'guayabita' : (m === 'ambicioso' ? 'ambicioso' : 'lounge');
            } else {
                localStorage.removeItem('pm_active_session');
            }
        } catch (e) {
            localStorage.removeItem('pm_active_session');
        }
    }

    async loadSettings() {
        try {
            const local = localStorage.getItem('pm_settings');
            if (local) {
                this.settings = { ...this.settings, ...JSON.parse(local) };
                return;
            }
        } catch {
            // Ignore localStorage error
        }
        try {
            const res = await fetch('api/settings.php');
            const data = await res.json();
            if (data.ok && data.settings) {
                this.settings = { ...this.settings, ...data.settings };
            }
        } catch {
            // Fallback to defaults if offline/first boot
        }
    }

    async _fetchGeminiDecision(state, seatIdx) {
        const seat = state.seats?.[seatIdx];
        const toCall = Math.max(0, (state.current_bet || 0) - (seat?.bet || 0));
        const bb = state.big_blind || 20;
        const myChips = seat?.chips || 0;
        const stackBb = Number((myChips / bb).toFixed(1));
        const activePlayers = (state.seats || []).filter((s) => !s.folded).length;
        const prompt = [
            'You are a pro GTO Texas Holdem AI.',
            'Rules:',
            '1) Preflop: play ~20% VPIP, open-raise 2.2x-3x big_blind (avoid limping), 3-bet ~8% polarized (premiums + occasional blocker bluffs), fold weak hands facing raises.',
            '2) Short stack (stack_bb < 12): use Push/Fold (allin or fold with playable hands, no small raises).',
            '3) Postflop: on flop when to_call=0, c-bet 33%-50% pot on dry boards or 60%-75% on wet boards (~60% heads-up, ~30% multiway).',
            '4) Balance & mixed frequencies: mix value bets with ~25% semi-bluffs (flush/straight draws) and occasional traps; never be predictable.',
            'Reply ONLY with compact JSON: {"action":"fold|check|call|raise|allin","amount":number}.',
            'State: ' + JSON.stringify({
                stage: state.stage,
                my_cards: seat?.cards || [],
                community: state.community,
                pot: state.pot,
                current_bet: state.current_bet || 0,
                to_call: toCall,
                my_chips: myChips,
                big_blind: bb,
                stack_bb: stackBb,
                active_players: activePlayers
            })
        ].join(' ');
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(this.settings.api_key)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.65, maxOutputTokens: 60 }
                })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const match = text.match(/\{[\s\S]*\}/);
            if (!match) throw new Error('No JSON in Gemini response');
            const parsed = JSON.parse(match[0]);
            const action = ['fold', 'check', 'call', 'raise', 'allin'].includes(parsed.action) ? parsed.action : (toCall > 0 ? 'call' : 'check');
            return { action, amount: Number(parsed.amount || 0), source: 'LLM' };
        } catch (err) {
            console.warn('Gemini fallback:', err);
            return { action: toCall > 0 ? 'call' : 'check', amount: 0, source: 'Local' };
        }
    }

    async _processClientAiTurns() {
        if (!this.settings.api_key) return;
        let guard = 0;
        while (
            guard < 24 &&
            this.trainingState &&
            this.trainingState.stage !== 'showdown' &&
            this.trainingState.seats?.[this.trainingState.turn]?.is_ai
        ) {
            guard++;
            const turn = this.trainingState.turn;
            const decision = await this._fetchGeminiDecision(this.trainingState, turn);
            this.aiSource = decision.source;
            const payload = {
                cmd: 'action',
                session_id: this.trainingSessionId,
                seat: turn,
                action: decision.action,
                amount: decision.amount,
                use_client_ai: true,
                ai_source: decision.source
            };
            const res = await fetch('api/training.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (!data.ok) break;
            this.trainingState = data.state;
            this.trainingOdds = data.odds;
        }
    }

    async saveSettings() {
        const root = this.shadowRoot;
        const rawName = (root.querySelector('[name="username"]')?.value || '').trim();
        const payload = {
            language: root.querySelector('[name="language"]')?.value || 'auto',
            theme: root.querySelector('[name="theme"]')?.value || 'dark',
            currency: root.querySelector('[name="currency"]')?.value || 'COP',
            ai_provider: root.querySelector('[name="ai_provider"]')?.value || 'gemini',
            api_key: (root.querySelector('[name="api_key"]')?.value || '').trim(),
            username: rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : ''
        };

        this.settings = payload;
        this.setAttribute('theme', payload.theme);
        await i18n.init(payload.language);

        try {
            localStorage.setItem('pm_settings', JSON.stringify(payload));
        } catch {
            // Ignore localStorage error
        }

        this.savedNotice = true;
        setTimeout(() => {
            this.savedNotice = false;
        }, 2200);
        this.activeTab = 'menu';
        this.requestUpdate();
    }

    async loungeCall(payload) {
        const res = await fetch('api/lounge.php?data=' + encodeURIComponent(JSON.stringify(payload)));
        const data = await res.json();
        if (data.ok) {
            this.loungeData = data;
            if (data.table_id && data.player_id) {
                localStorage.setItem('pm_table_' + data.table_id, data.player_id);
            }
        } else if (data.error) {
            alert(data.error);
        }
        return data;
    }

    async _broadcastLoungeState() {
        if (!this.loungeData || rtcLounge.role !== 'host') return;
        const tid = this.loungeData.table_id;
        for (const [guestId, p] of rtcLounge.peers.entries()) {
            if (!p.dc || p.dc.readyState !== 'open') continue;
            try {
                const pid = p.playerId || guestId;
                const res = await fetch('api/lounge.php?data=' + encodeURIComponent(JSON.stringify({
                    cmd: 'state',
                    table_id: tid,
                    player_id: pid
                })));
                const peerData = await res.json();
                if (peerData?.ok) {
                    peerData.is_admin = false;
                    peerData.admin_token = '';
                    p.dc.send(JSON.stringify({ type: 'state', loungeData: peerData }));
                }
            } catch (_) {}
        }
    }

    async _fetchGeminiDecision(state, seatIdx) {
        const seat = state.seats?.[seatIdx];
        const toCall = Math.max(0, (state.current_bet || 0) - (seat?.bet || 0));
        const bb = state.big_blind || 20;
        const myChips = seat?.chips || 0;
        const stackBb = Number((myChips / bb).toFixed(1));
        const activePlayers = (state.seats || []).filter((s) => !s.folded).length;
        const prompt = [
            'You are a pro GTO Texas Holdem AI.',
            'Rules:',
            '1) Preflop: play ~20% VPIP, open-raise 2.2x-3x big_blind (avoid limping), 3-bet ~8% polarized (premiums + occasional blocker bluffs), fold weak hands facing raises.',
            '2) Short stack (stack_bb < 12): use Push/Fold (allin or fold with playable hands, no small raises).',
            '3) Postflop: on flop when to_call=0, c-bet 33%-50% pot on dry boards or 60%-75% on wet boards (~60% heads-up, ~30% multiway).',
            '4) Balance & mixed frequencies: mix value bets with ~25% semi-bluffs (flush/straight draws) and occasional traps; never be predictable.',
            'Reply ONLY with compact JSON: {"action":"fold|check|call|raise|allin","amount":number}.',
            'State: ' + JSON.stringify({
                stage: state.stage,
                my_cards: seat?.cards || [],
                community: state.community,
                pot: state.pot,
                current_bet: state.current_bet || 0,
                to_call: toCall,
                my_chips: myChips,
                big_blind: bb,
                stack_bb: stackBb,
                active_players: activePlayers
            })
        ].join(' ');
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(this.settings.api_key)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.65, maxOutputTokens: 60 }
                })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const match = text.match(/\{[\s\S]*\}/);
            if (!match) throw new Error('No JSON in Gemini response');
            const parsed = JSON.parse(match[0]);
            const action = ['fold', 'check', 'call', 'raise', 'allin'].includes(parsed.action) ? parsed.action : (toCall > 0 ? 'call' : 'check');
            return { action, amount: Number(parsed.amount || 0), source: 'LLM' };
        } catch (err) {
            console.warn('Gemini fallback:', err);
            return { action: toCall > 0 ? 'call' : 'check', amount: 0, source: 'Local' };
        }
    }

    async _processClientAiTurns() {
        if (!this.settings.api_key) return;
        let guard = 0;
        while (
            guard < 24 &&
            this.trainingState &&
            this.trainingState.stage !== 'showdown' &&
            this.trainingState.seats?.[this.trainingState.turn]?.is_ai
        ) {
            guard++;
            const turn = this.trainingState.turn;
            const decision = await this._fetchGeminiDecision(this.trainingState, turn);
            this.aiSource = decision.source;
            const payload = {
                cmd: 'action',
                session_id: this.trainingSessionId,
                seat: turn,
                action: decision.action,
                amount: decision.amount,
                use_client_ai: true,
                ai_source: decision.source
            };
            const res = await fetch('api/training.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (!data.ok) break;
            this.trainingState = data.state;
            this.trainingOdds = data.odds;
        }
    }

    async createTable(mode = 'poker') {
        if (!(this.settings.username || '').trim()) return;
        const data = await this.loungeCall({
            cmd: 'create',
            mode,
            currency: this.settings.currency,
            name: this.loungeName || this.settings.username || 'Admin',
            base_bet: 100,
            small_blind: Math.max(0, Number(this.loungeSmallBlind) || 0),
            big_blind: Math.max(0, Number(this.loungeBigBlind) || 0),
            ante: mode === 'guayabita' ? Math.max(1, Number(this.guayabitaAnte) || 10) : (mode === 'ambicioso' ? Math.max(1, Number(this.ambiciosoAnte) || 10) : Math.max(0, Number(this.loungeAnte) || 0)),
            penalty: mode === 'guayabita' ? Math.max(1, Number(this.guayabitaPenalty) || 10) : 0,
            min_bet: mode === 'guayabita' ? Math.max(1, Number(this.guayabitaMinBet) || 10) : 0,
            dice_count: mode === 'ambicioso' ? (Number(this.ambiciosoDiceCount) === 2 ? 2 : 1) : 1,
            target_points: mode === 'ambicioso' ? Math.max(10, Number(this.ambiciosoTargetPoints) || 100) : 100,
            two_dice_rule: mode === 'ambicioso' ? (this.ambiciosoTwoDiceRule || 'classic') : 'classic'
        });
        if (data?.ok && data.table_id) {
            rtcLounge.createRoom(
                data.table_id,
                async (guestId, msg) => {
                    const adminPid = this.loungeData?.player_id;
                    const adminTok = this.loungeData?.admin_token;
                    const tid = this.loungeData?.table_id;
                    if (!tid) return;
                    if (msg?.type === 'sync_req') {
                        const jRes = await fetch('api/lounge.php?data=' + encodeURIComponent(JSON.stringify({
                            cmd: 'join',
                            table_id: tid,
                            name: msg.playerName || msg.name || 'Player',
                            player_id: msg.player_id || guestId
                        })));
                        const jData = await jRes.json();
                        const peerObj = rtcLounge.peers.get(guestId);
                        if (peerObj && jData?.player_id) {
                            peerObj.playerId = jData.player_id;
                        }
                        await this.loungeCall({ cmd: 'state', table_id: tid, player_id: adminPid, admin_token: adminTok });
                        this._broadcastLoungeState();
                    } else if (msg?.type === 'action') {
                        await fetch('api/lounge.php?data=' + encodeURIComponent(JSON.stringify({
                            cmd: 'action',
                            table_id: tid,
                            player_id: msg.player_id || guestId,
                            action: msg.action,
                            amount: msg.amount || 0
                        })));
                        await this.loungeCall({ cmd: 'state', table_id: tid, player_id: adminPid, admin_token: adminTok });
                        this._broadcastLoungeState();
                    }
                },
                () => {
                    this._broadcastLoungeState();
                }
            );
        }
    }

    async _fetchGeminiDecision(state, seatIdx) {
        const seat = state.seats?.[seatIdx];
        const toCall = Math.max(0, (state.current_bet || 0) - (seat?.bet || 0));
        const bb = state.big_blind || 20;
        const myChips = seat?.chips || 0;
        const stackBb = Number((myChips / bb).toFixed(1));
        const activePlayers = (state.seats || []).filter((s) => !s.folded).length;
        const prompt = [
            'You are a pro GTO Texas Holdem AI.',
            'Rules:',
            '1) Preflop: play ~20% VPIP, open-raise 2.2x-3x big_blind (avoid limping), 3-bet ~8% polarized (premiums + occasional blocker bluffs), fold weak hands facing raises.',
            '2) Short stack (stack_bb < 12): use Push/Fold (allin or fold with playable hands, no small raises).',
            '3) Postflop: on flop when to_call=0, c-bet 33%-50% pot on dry boards or 60%-75% on wet boards (~60% heads-up, ~30% multiway).',
            '4) Balance & mixed frequencies: mix value bets with ~25% semi-bluffs (flush/straight draws) and occasional traps; never be predictable.',
            'Reply ONLY with compact JSON: {"action":"fold|check|call|raise|allin","amount":number}.',
            'State: ' + JSON.stringify({
                stage: state.stage,
                my_cards: seat?.cards || [],
                community: state.community,
                pot: state.pot,
                current_bet: state.current_bet || 0,
                to_call: toCall,
                my_chips: myChips,
                big_blind: bb,
                stack_bb: stackBb,
                active_players: activePlayers
            })
        ].join(' ');
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(this.settings.api_key)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.65, maxOutputTokens: 60 }
                })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const match = text.match(/\{[\s\S]*\}/);
            if (!match) throw new Error('No JSON in Gemini response');
            const parsed = JSON.parse(match[0]);
            const action = ['fold', 'check', 'call', 'raise', 'allin'].includes(parsed.action) ? parsed.action : (toCall > 0 ? 'call' : 'check');
            return { action, amount: Number(parsed.amount || 0), source: 'LLM' };
        } catch (err) {
            console.warn('Gemini fallback:', err);
            return { action: toCall > 0 ? 'call' : 'check', amount: 0, source: 'Local' };
        }
    }

    async _processClientAiTurns() {
        if (!this.settings.api_key) return;
        let guard = 0;
        while (
            guard < 24 &&
            this.trainingState &&
            this.trainingState.stage !== 'showdown' &&
            this.trainingState.seats?.[this.trainingState.turn]?.is_ai
        ) {
            guard++;
            const turn = this.trainingState.turn;
            const decision = await this._fetchGeminiDecision(this.trainingState, turn);
            this.aiSource = decision.source;
            const payload = {
                cmd: 'action',
                session_id: this.trainingSessionId,
                seat: turn,
                action: decision.action,
                amount: decision.amount,
                use_client_ai: true,
                ai_source: decision.source
            };
            const res = await fetch('api/training.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (!data.ok) break;
            this.trainingState = data.state;
            this.trainingOdds = data.odds;
        }
    }

    async joinTable() {
        if (!(this.settings.username || '').trim()) return;
        const code = (this.loungeCode || '').trim().toUpperCase();
        if (!code) return;
        this.joiningTable = true;
        this.joinError = '';
        const savedPid = localStorage.getItem('pm_table_' + code) || '';
        const recent = this._getRecentTables().find((t) => t.table_id === code);
        if (recent?.is_admin && recent.admin_token) {
            const data = await this.loungeCall({
                cmd: 'join',
                table_id: code,
                player_id: savedPid || recent.player_id || '',
                admin_token: recent.admin_token,
                name: this.loungeName || this.settings.username || 'Admin'
            });
            if (data?.ok && data.is_admin) {
                this.joiningTable = false;
                rtcLounge.createRoom(
                    data.table_id,
                    async (guestId, msg) => {
                        const adminPid = this.loungeData?.player_id;
                        const adminTok = this.loungeData?.admin_token;
                        const tid = this.loungeData?.table_id;
                        if (!tid) return;
                        if (msg?.type === 'sync_req') {
                            const jRes = await fetch('api/lounge.php?data=' + encodeURIComponent(JSON.stringify({
                                cmd: 'join',
                                table_id: tid,
                                name: msg.playerName || msg.name || 'Player',
                                player_id: msg.player_id || ''
                            })));
                            const jData = await jRes.json();
                            if (jData?.ok) {
                                rtcLounge.sendToGuest(guestId, { type: 'state', loungeData: jData });
                                this._broadcastLoungeState();
                            }
                        } else if (msg?.type === 'lounge_cmd' && msg.payload) {
                            const p = { ...msg.payload, table_id: tid };
                            const r = await fetch('api/lounge.php?data=' + encodeURIComponent(JSON.stringify(p)));
                            const d = await r.json();
                            if (d?.ok) {
                                this.loungeData = { ...d, player_id: adminPid, admin_token: adminTok, is_admin: true };
                                this._broadcastLoungeState();
                            }
                        }
                    }
                );
                return;
            }
        }
        await this._connectAsGuest(code, savedPid);
    }

    _stopGuestReconnect() {
        if (this._guestReconnectTimer) {
            clearInterval(this._guestReconnectTimer);
            this._guestReconnectTimer = null;
        }
        this._guestReconnecting = false;
    }

    _startGuestReconnect(code, savedPid) {
        if (this._guestReconnectTimer) return;
        this._guestReconnectTimer = setInterval(async () => {
            if (!this.hostDisconnected || !this.loungeData || this._guestReconnecting) return;
            this._guestReconnecting = true;
            try {
                await this._connectAsGuest(code, savedPid);
            } catch (_) {
                // Will retry on next interval
            } finally {
                this._guestReconnecting = false;
            }
        }, 3000);
    }

    async _connectAsGuest(code, savedPid) {
        await rtcLounge.joinRoom(
            code,
            this.loungeName || this.settings.username || 'Player',
            (msg) => {
                if (msg?.type === 'state' && msg.loungeData) {
                    const data = msg.loungeData;
                    const seats = data.state?.game?.seats || [];
                    if (seats.length) {
                        const myName = (this.loungeName || this.settings.username || '').trim().toLowerCase();
                        const myPid = String(this.loungePlayerId || savedPid || data.player_id || '');
                        const idx = seats.findIndex((s) =>
                            (myPid && String(s.id) === myPid) ||
                            (myName && String(s.name || '').trim().toLowerCase() === myName)
                        );
                        if (idx >= 0) {
                            data.viewer_seat = idx;
                            data.player_id = seats[idx].id;
                        }
                    }
                    this.joiningTable = false;
                    this.joinError = '';
                    this.loungeData = data;
                } else if (msg?.type === 'game_ended') {
                    this._stopGuestReconnect();
                    this.hostDisconnected = false;
                    if (this.loungeData && Array.isArray(msg.players)) {
                        this.loungeData = { ...this.loungeData, players: msg.players };
                    }
                    this.showSummaryModal = true;
                } else if (msg?.type === 'table_closed') {
                    const ld = this.loungeData;
                    const seats = ld?.state?.game?.seats || [];
                    const mySeat = seats.find((s) => String(s.id) === String(ld?.player_id));
                    const myPlayer = (ld?.players || []).find((p) => String(p.id) === String(ld?.player_id));
                    const finalChips = mySeat ? Number(mySeat.chips ?? 0) : Number(myPlayer?.balance ?? 0);
                    const chipsText = i18n.formatCurrency(finalChips, ld?.currency || 'COP');
                    this._removeRecentTable(ld?.table_id);
                    this._resetLoungeSession();
                    this.activeTab = 'menu';
                    alert(i18n.lang === 'es'
                        ? `El administrador cerró la sala.\nTus fichas finales: ${chipsText}`
                        : `The host closed the table.\nYour final chips: ${chipsText}`);
                } else if (msg?.type === 'kicked') {
                    if (!msg.player_id || String(msg.player_id) === String(this.loungeData?.player_id)) {
                        this._removeRecentTable(this.loungeData?.table_id);
                        this._resetLoungeSession();
                        this.activeTab = 'menu';
                        alert(i18n.lang === 'es' ? 'Fuiste expulsado de la sala.' : 'You were kicked from the table.');
                    }
                } else if (msg?.type === 'timer_paused') {
                    this.timerPaused = Boolean(msg.paused);
                }
            },
            (status) => {
                if (status === 'connected') {
                    const wasDisconnected = this.hostDisconnected;
                    this.hostDisconnected = false;
                    this._stopGuestReconnect();
                    if (wasDisconnected) {
                        this.hostRejoinedNotice = true;
                        setTimeout(() => { this.hostRejoinedNotice = false; }, 3500);
                    }
                    rtcLounge.sendToHost({
                        type: 'sync_req',
                        player_id: savedPid,
                        playerName: this.loungeName || this.settings.username || 'Player'
                    });
                } else if (status === 'failed' || status === 'disconnected') {
                    if (this.loungeData) {
                        this.hostDisconnected = true;
                        this._startGuestReconnect(code, savedPid);
                    } else {
                        this.joiningTable = false;
                        this.joinError = i18n.lang === 'es'
                            ? 'No se pudo conectar con la sala. Verifica que el anfitrión esté conectado.'
                            : 'Could not connect to the table. Make sure the host is online.';
                    }
                }
            }
        );
    }

    async assignChips(targetPlayerId, amount, mode = 'add') {
        if (!this.loungeData || !this.loungeData.is_admin) return;
        await this.loungeCall({
            cmd: 'assign_chips',
            table_id: this.loungeData.table_id,
            player_id: this.loungeData.player_id,
            admin_token: this.loungeData.admin_token,
            target_player_id: targetPlayerId,
            amount: Number(amount),
            mode
        });
        this._broadcastLoungeState();
    }

    async startLoungeGame() {
        if (!this.loungeData || !this.loungeData.is_admin) return;
        await this.loungeCall({
            cmd: 'start',
            table_id: this.loungeData.table_id,
            player_id: this.loungeData.player_id,
            admin_token: this.loungeData.admin_token
        });
        this._broadcastLoungeState();
    }

    async sendLoungeAction(action, amount = 0) {
        if (!this.loungeData) return;
        if (rtcLounge.role === 'guest') {
            rtcLounge.sendToHost({
                type: 'action',
                player_id: this.loungeData.player_id,
                action,
                amount
            });
            return;
        }
        await this.loungeCall({
            cmd: 'action',
            table_id: this.loungeData.table_id,
            player_id: this.loungeData.player_id,
            admin_token: this.loungeData.admin_token,
            action,
            amount
        });
        this._broadcastLoungeState();
    }

    _formatWinnersText(gameState, currency) {
        const winners = gameState?.winners || [];
        const handMapEs = {
            'High Card': 'Carta Alta',
            'One Pair': 'Par',
            'Pair': 'Par',
            'Two Pair': 'Doble Par',
            'Three of a Kind': 'Trío',
            'Straight': 'Escalera',
            'Flush': 'Color',
            'Full House': 'Full House',
            'Four of a Kind': 'Póker',
            'Straight Flush': 'Escalera de Color',
            'Royal Flush': 'Escalera Real',
            'Opponents folded': 'Rivales se retiraron',
            'opponents folded': 'Rivales se retiraron'
        };
        const hands = gameState?.showdown_hands;
        if (Array.isArray(hands) && hands.length > 0) {
            return hands.map((h) => {
                const seat = gameState.seats?.[h.seat];
                const name = (seat?.id === 'hero' || seat?.name === 'You')
                    ? (i18n.lang === 'es' ? 'Tú' : 'You')
                    : (h.name || seat?.name || '');
                const handName = i18n.lang === 'es' ? (handMapEs[h.hand] || h.hand) : h.hand;
                const amt = h.is_winner ? ` (+${i18n.formatCurrency(h.amount, currency)})` : '';
                const color = h.is_winner ? '#34d399' : '#94a3b8';
                return html`<div style="color:${color};font-size:0.9rem;line-height:1.4;">${h.is_winner ? '🏆 ' : ''}${name}: ${handName}${amt}</div>`;
            });
        }

        return winners.map((w) => {
            const seat = gameState.seats?.[w.seat];
            const name = (seat?.id === 'hero' || seat?.name === 'You')
                ? (i18n.lang === 'es' ? 'Tú' : 'You')
                : (seat?.name || '');
            const handName = i18n.lang === 'es' ? (handMapEs[w.hand] || w.hand) : w.hand;
            return `${name}: ${handName} (+${i18n.formatCurrency(w.amount, currency)})`;
        }).join(' | ');
    }

    async requestRefill(amount) {
        if (!this.loungeData?.code) return;
        const amt = Math.max(1, Number(amount) || 1000);
        const payload = {
            cmd: 'request_refill',
            code: this.loungeData.code,
            player_id: this.loungePlayerId,
            amount: amt
        };
        const res = await fetch('api/lounge.php?data=' + encodeURIComponent(JSON.stringify(payload)));
        const data = await res.json();
        if (data.ok) {
            this.loungeData = data;
        }
    }

    async approveRefill(targetPlayerId, approve = true, amount = null) {
        if (!this.loungeData?.code) return;
        const payload = {
            cmd: 'approve_refill',
            code: this.loungeData.code,
            player_id: this.loungePlayerId,
            admin_token: this.loungeAdminToken,
            target_player_id: targetPlayerId,
            approve,
            ...(amount ? { amount } : {})
        };
        const res = await fetch('api/lounge.php?data=' + encodeURIComponent(JSON.stringify(payload)));
        const data = await res.json();
        if (data.ok) {
            this.loungeData = data;
        }
    }

    _getRecentTables() {
        try {
            const arr = JSON.parse(localStorage.getItem('pm_recent_tables') || '[]');
            return Array.isArray(arr) ? arr : [];
        } catch (_) {
            return [];
        }
    }

    _saveRecentTable(ld) {
        if (!ld?.table_id) return;
        const list = this._getRecentTables().filter((t) => t.table_id !== ld.table_id);
        list.unshift({
            table_id: ld.table_id,
            mode: ld.state?.mode || 'poker',
            is_admin: Boolean(ld.is_admin),
            player_id: ld.player_id || '',
            admin_token: ld.admin_token || '',
            updated_at: Date.now()
        });
        localStorage.setItem('pm_recent_tables', JSON.stringify(list.slice(0, 8)));
    }

    _removeRecentTable(tableId) {
        if (!tableId) return;
        const list = this._getRecentTables().filter((t) => t.table_id !== tableId);
        localStorage.setItem('pm_recent_tables', JSON.stringify(list));
        this.requestUpdate();
    }

    _toggleTimerPause() {
        this.timerPaused = !this.timerPaused;
        if (rtcLounge.role === 'host') {
            const msg = JSON.stringify({ type: 'timer_paused', paused: this.timerPaused });
            for (const p of rtcLounge.peers.values()) {
                if (p.dc && p.dc.readyState === 'open') {
                    try { p.dc.send(msg); } catch (_) {}
                }
            }
        }
    }

    async _kickPlayer(targetId) {
        const ld = this.loungeData;
        if (!ld?.is_admin || !targetId) return;
        const confirmMsg = i18n.lang === 'es'
            ? '¿Expulsar a este jugador de la mesa?'
            : 'Kick this player from the table?';
        if (!confirm(confirmMsg)) return;
        const res = await this.loungeCall({
            cmd: 'kick_player',
            table_id: ld.table_id,
            player_id: ld.player_id,
            admin_token: ld.admin_token,
            target_player_id: targetId
        });
        if (res?.ok && rtcLounge.role === 'host') {
            const kickMsg = JSON.stringify({ type: 'kicked', player_id: targetId });
            for (const p of rtcLounge.peers.values()) {
                if (p.dc && p.dc.readyState === 'open') {
                    try { p.dc.send(kickMsg); } catch (_) {}
                }
            }
            this._broadcastLoungeState();
        }
    }

    async _shareTableCode(tableId) {
        const text = i18n.lang === 'es'
            ? `Únete a mi mesa en Flopzy con el código: ${tableId}`
            : `Join my Flopzy table with code: ${tableId}`;
        const res = await this.loungeCall({ cmd: 'share_summary', text });
        if (res?.ok) return;
        if (navigator.share) {
            try { await navigator.share({ text }); return; } catch (_) {}
        }
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            alert(i18n.lang === 'es' ? 'Código copiado al portapapeles' : 'Code copied to clipboard');
        }
    }

    _endLoungeGame() {
        const msg = i18n.lang === 'es'
            ? 'Esto finalizará la partida y mostrará el resumen final de fichas a todos los jugadores. ¿Estás seguro?'
            : 'This will end the match and show the final chip summary to all players. Are you sure?';
        if (!confirm(msg)) return;
        const ld = this.loungeData;
        const seats = ld?.state?.game?.seats || [];
        const finalPlayers = (ld?.players || []).map((p) => {
            const seat = seats.find((s) => String(s.id) === String(p.id) || s.name === p.name);
            return { ...p, balance: seat ? Number(seat.chips ?? p.balance) : p.balance };
        });
        if (ld) {
            this.loungeData = { ...ld, players: finalPlayers };
        }
        this.showSummaryModal = true;
        if (rtcLounge.role !== 'host') return;
        const payload = JSON.stringify({
            type: 'game_ended',
            players: finalPlayers,
            currency: ld?.currency || 'USD'
        });
        for (const p of rtcLounge.peers.values()) {
            if (p.dc && p.dc.readyState === 'open') {
                try { p.dc.send(payload); } catch (_) {}
            }
        }
    }

    _renderSummaryModal(ld) {
        if (!this.showSummaryModal) return '';
        const seats = ld?.state?.game?.seats || [];
        const players = (ld.players || []).map((p) => {
            const seat = seats.find((s) => String(s.id) === String(p.id) || s.name === p.name);
            return { ...p, balance: seat ? Number(seat.chips ?? p.balance) : p.balance };
        });
        const lines = players.map((p) => `${p.name} ${i18n.formatCurrency(p.balance, ld.currency)}`);
        const shareText = `${i18n.lang === 'es' ? 'Resultado:' : 'Results:'}\n\n${lines.join('\n')}`;
        return html`
            <div class="card" style="position:absolute;top:36px;left:0;right:0;z-index:26;margin:0 auto;padding:16px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <strong style="color:inherit;">🏁 ${i18n.lang === 'es' ? 'Partida Terminada - Resumen' : 'Game Ended - Summary'}</strong>
                    <button class="back-btn" style="padding:4px 8px;font-size:0.72rem;" @click=${() => { this.showSummaryModal = false; }}>✕</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">
                    ${players.map((p) => html`
                        <div style="display:flex;justify-content:space-between;font-size:0.9rem;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.08);">
                            <span>${p.name}</span>
                            <strong style="color:#34d399;">${i18n.formatCurrency(p.balance, ld.currency)}</strong>
                        </div>
                    `)}
                </div>
                <button class="primary" style="width:100%;" @click=${async () => {
                    const res = await this.loungeCall({
                        cmd: 'share_summary',
                        table_id: ld.table_id,
                        player_id: ld.player_id,
                        text: shareText
                    });
                    if (res?.ok) return;
                    if (navigator.share) {
                        try {
                            await navigator.share({ text: shareText });
                            return;
                        } catch (e) {}
                    }
                    if (navigator.clipboard?.writeText) {
                        await navigator.clipboard.writeText(shareText);
                        alert(i18n.lang === 'es' ? 'Resultado copiado al portapapeles' : 'Result copied to clipboard');
                    }
                }}>📤 ${i18n.lang === 'es' ? 'Compartir Resultado' : 'Share Result'}</button>
            </div>
        `;
    }

    renderLoungeActive() {
        const ld = this.loungeData;
        if (ld?.table_id) {
            this._saveRecentTable(ld);
        }
        const st = ld.state || {};

        if (st.started && st.game) {
            if (st.mode === 'guayabita') {
                const seats = st.game?.seats || [];
                return html`
                    <div style="width:100%;max-width:clamp(340px, 94vw, 760px);display:flex;flex-direction:column;gap:8px;position:relative;">
                        ${ld.is_admin ? html`
                            <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
                                <button class="back-btn" style="padding:5px 10px;font-size:0.75rem;" @click=${() => this._toggleTimerPause()}>
                                    ${this.timerPaused ? (i18n.lang === 'es' ? '▶ Reanudar Timer' : '▶ Resume Timer') : (i18n.lang === 'es' ? '⏸ Pausar Timer' : '⏸ Pause Timer')}
                                </button>
                                <button class="back-btn" style="padding:5px 10px;font-size:0.75rem;" @click=${() => this._endLoungeGame()}>
                                    🏁 ${i18n.lang === 'es' ? 'Terminar / Resumen' : 'End / Summary'}
                                </button>
                                <button class="secondary" style="padding:5px 10px;font-size:0.75rem;" @click=${() => {
                                    this._showGuayabitaRefill = !this._showGuayabitaRefill;
                                    this.requestUpdate();
                                }}>💰 Refill</button>
                            </div>
                            ${this._showGuayabitaRefill ? html`
                                <div class="card" style="padding:10px;border:1px solid #f59e0b;">
                                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                                        <span style="font-size:0.8rem;font-weight:700;color:#fbbf24;">
                                            ${i18n.lang === 'es' ? 'Refill de Participantes' : 'Participant Refill'}
                                        </span>
                                        <button class="secondary" style="padding:2px 8px;font-size:0.75rem;" @click=${() => { this._showGuayabitaRefill = false; this.requestUpdate(); }}>✕</button>
                                    </div>
                                    ${seats.map((s) => html`
                                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;font-size:0.8rem;">
                                            <span><strong>${s.name}</strong> (${i18n.formatCurrency(s.chips)})</span>
                                            <div style="display:flex;gap:4px;align-items:center;">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    id="refill-${s.id}"
                                                    value="1000"
                                                    style="width:76px;padding:4px 6px;border-radius:6px;border:1px solid rgba(255,255,255,0.2);background:rgba(15,23,42,0.7);color:#fff;font-size:0.75rem;"
                                                />
                                                <button class="primary" style="padding:4px 8px;font-size:0.75rem;" @click=${(e) => {
                                                    const val = Number(e.currentTarget.previousElementSibling?.value || 1000);
                                                    this.assignChips(s.id, val, 'add');
                                                }}>+</button>
                                                ${String(s.id) !== String(ld.player_id) ? html`
                                                    <button class="back-btn" style="padding:4px 8px;font-size:0.75rem;border-color:#ef4444;color:#fca5a5;" @click=${() => this._kickPlayer(s.id)}>🚫</button>
                                                ` : ''}
                                            </div>
                                        </div>
                                    `)}
                                </div>
                            ` : ''}
                        ` : ''}
                        ${this._renderHostConnectionBanner()}
                        <guayabita-table
                            .gameState=${st.game}
                            .viewerSeat=${ld.viewer_seat}
                            .currency=${ld.currency}
                            @guayabita-action=${(e) => this.sendLoungeAction(e.detail.action, e.detail.amount)}>
                        </guayabita-table>
                        ${this._renderSummaryModal(ld)}
                    </div>
                `;
            }
            if (st.mode === 'ambicioso') {
                const seats = st.game?.seats || [];
                return html`
                    <div style="width:100%;max-width:clamp(340px, 94vw, 760px);display:flex;flex-direction:column;gap:8px;position:relative;">
                        ${ld.is_admin ? html`
                            <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
                                <button class="back-btn" style="padding:5px 10px;font-size:0.75rem;" @click=${() => this._toggleTimerPause()}>
                                    ${this.timerPaused ? (i18n.lang === 'es' ? '▶ Reanudar Timer' : '▶ Resume Timer') : (i18n.lang === 'es' ? '⏸ Pausar Timer' : '⏸ Pause Timer')}
                                </button>
                                <button class="back-btn" style="padding:5px 10px;font-size:0.75rem;" @click=${() => this._endLoungeGame()}>
                                    🏁 ${i18n.lang === 'es' ? 'Terminar / Resumen' : 'End / Summary'}
                                </button>
                                <button class="secondary" style="padding:5px 10px;font-size:0.75rem;" @click=${() => {
                                    this._showGuayabitaRefill = !this._showGuayabitaRefill;
                                    this.requestUpdate();
                                }}>💰 Refill</button>
                                ${st.game?.phase === 'finished' ? html`
                                    <button class="primary" style="padding:5px 10px;font-size:0.75rem;" @click=${() => this.startLoungeGame()}>
                                        🔄 ${i18n.lang === 'es' ? 'Nueva Partida' : 'New Match'}
                                    </button>
                                ` : ''}
                            </div>
                            ${this._showGuayabitaRefill ? html`
                                <div class="card" style="padding:10px;border:1px solid #f59e0b;">
                                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                                        <span style="font-size:0.8rem;font-weight:700;color:#fbbf24;">
                                            ${i18n.lang === 'es' ? 'Refill de Participantes' : 'Participant Refill'}
                                        </span>
                                        <button class="secondary" style="padding:2px 8px;font-size:0.75rem;" @click=${() => { this._showGuayabitaRefill = false; this.requestUpdate(); }}>✕</button>
                                    </div>
                                    ${seats.map((s) => html`
                                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;font-size:0.8rem;">
                                            <span><strong>${s.name}</strong> (${i18n.formatCurrency(s.chips)})</span>
                                            <div style="display:flex;gap:4px;align-items:center;">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    id="refill-${s.id}"
                                                    value="1000"
                                                    style="width:76px;padding:4px 6px;border-radius:6px;border:1px solid rgba(255,255,255,0.2);background:rgba(15,23,42,0.7);color:#fff;font-size:0.75rem;"
                                                />
                                                <button class="primary" style="padding:4px 8px;font-size:0.75rem;" @click=${(e) => {
                                                    const val = Number(e.currentTarget.previousElementSibling?.value || 1000);
                                                    this.assignChips(s.id, val, 'add');
                                                }}>+</button>
                                                ${String(s.id) !== String(ld.player_id) ? html`
                                                    <button class="back-btn" style="padding:4px 8px;font-size:0.75rem;border-color:#ef4444;color:#fca5a5;" @click=${() => this._kickPlayer(s.id)}>🚫</button>
                                                ` : ''}
                                            </div>
                                        </div>
                                    `)}
                                </div>
                            ` : ''}
                        ` : ''}
                        ${this._renderHostConnectionBanner()}
                        <ambicioso-table
                            .gameState=${st.game}
                            .viewerSeat=${ld.viewer_seat}
                            .currency=${ld.currency}
                            @ambicioso-action=${(e) => this.sendLoungeAction(e.detail.action, 0)}>
                        </ambicioso-table>
                        ${this._renderSummaryModal(ld)}
                    </div>
                `;
            }
            return html`
                <div style="width:100%;max-width:clamp(340px, 94vw, 760px);display:flex;flex-direction:column;gap:8px;height:100%;position:relative;">
                    ${ld.is_admin ? html`
                        <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
                            <button class="back-btn" style="padding:6px 10px;font-size:0.75rem;" @click=${() => this._toggleTimerPause()}>
                                ${this.timerPaused ? (i18n.lang === 'es' ? '▶ Reanudar Timer' : '▶ Resume Timer') : (i18n.lang === 'es' ? '⏸ Pausar Timer' : '⏸ Pause Timer')}
                            </button>
                            <button class="back-btn" style="padding:6px 10px;font-size:0.75rem;" @click=${() => this._endLoungeGame()}>
                                🏁 ${i18n.lang === 'es' ? 'Terminar / Resumen' : 'End / Summary'}
                            </button>
                            <button class="back-btn" style="padding:6px 10px;font-size:0.75rem;" @click=${() => { this.showAdminPlayersModal = !this.showAdminPlayersModal; }}>
                                👥 ${i18n.lang === 'es' ? 'Jugadores / Refill' : 'Players / Refill'}
                            </button>
                        </div>
                    ` : ''}
                    ${this._renderSummaryModal(ld)}
                    ${this.showAdminPlayersModal && ld.is_admin ? html`
                        <div class="card" style="position:absolute;top:36px;left:0;right:0;z-index:25;margin:0 auto;padding:14px;">
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                                <strong style="color:#fde68a;">👥 ${i18n.lang === 'es' ? 'Jugadores en Sala' : 'Room Players'}</strong>
                                <button class="back-btn" style="padding:4px 8px;font-size:0.72rem;" @click=${() => { this.showAdminPlayersModal = false; }}>✕</button>
                            </div>
                            <div style="display:flex;flex-direction:column;gap:6px;">
                                ${(ld.players || []).map((p) => html`
                                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                                        <span style="font-size:0.85rem;flex:1;">${p.name}</span>
                                        <input
                                            id="refill-${p.id}"
                                            type="number"
                                            .value=${String(p.balance)}
                                            style="width:90px;padding:5px 8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#34d399;font-weight:700;"
                                        />
                                        <button
                                            class="primary"
                                            style="padding:5px 10px;font-size:0.75rem;"
                                            @click=${() => {
                                                const input = this.renderRoot.querySelector('#refill-' + p.id);
                                                const val = Number(input?.value ?? 0);
                                                if (!Number.isNaN(val) && val !== 0) {
                                                    this.assignChips(p.id, val, 'add');
                                                }
                                            }}>+ Refill</button>
                                    </div>
                                `)}
                            </div>
                        </div>
                    ` : ''}
                    ${st.game?.stage === 'showdown' && (st.game?.winners || []).length > 0 ? html`
                        <div class="card" style="padding:12px;margin-bottom:4px;text-align:center;">
                            <div style="font-weight:800;color:#34d399;">
                                ${this._formatWinnersText(st.game, ld.currency)}
                            </div>
                        </div>
                    ` : ''}
                    ${this._renderHostConnectionBanner()}
                    <poker-table
                        .gameState=${st.game}
                        .viewerSeat=${ld.viewer_seat}
                        .currency=${ld.currency}
                        .isAdmin=${ld.is_admin}
                        .timerPaused=${this.timerPaused}
                        @admin-refill=${(e) => this.assignChips(e.detail.playerId, e.detail.amount)}
                        @next-hand=${this.startLoungeGame}
                        @poker-action=${(e) => this.sendLoungeAction(e.detail.action, e.detail.amount)}>
                    </poker-table>
                </div>
            `;
        }

        return html`
            <div class="card">
                <h2>${i18n.lang === 'es' ? 'Mesa' : 'Table'} ${ld.table_id} (${st.mode})</h2>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
                    <p style="margin:0;">${i18n.lang === 'es' ? 'Comparte el código' : 'Share code'} <strong>${ld.table_id}</strong> ${i18n.lang === 'es' ? 'para que se unan.' : 'to let friends join.'}</p>
                    <button class="secondary" style="padding:6px 10px;font-size:0.78rem;" @click=${() => this._shareTableCode(ld.table_id)}>
                        📤 ${i18n.lang === 'es' ? 'Compartir código' : 'Share code'}
                    </button>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
                    ${(ld.players || []).map((p) => html`
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:rgba(255,255,255,0.05);padding:8px 10px;border-radius:10px;">
                            <span>${p.name}</span>
                            ${ld.is_admin ? html`
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <input
                                        type="text"
                                        inputmode="numeric"
                                        .value=${Number(p.balance || 0).toLocaleString('en-US')}
                                        @input=${(e) => {
                                            const raw = e.target.value.replace(/\D/g, '');
                                            e.target.value = raw ? Number(raw).toLocaleString('en-US') : '';
                                        }}
                                        @change=${(e) => {
                                            const raw = e.target.value.replace(/\D/g, '');
                                            this.assignChips(p.id, raw || '0', 'set');
                                        }}
                                        @blur=${(e) => {
                                            const raw = e.target.value.replace(/\D/g, '');
                                            this.assignChips(p.id, raw || '0', 'set');
                                        }}
                                        style="width:100px;padding:6px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#34d399;font-weight:700;"
                                    />
                                    <button
                                        class="btn btn-secondary"
                                        style="padding:6px 10px;font-size:0.85rem;"
                                        @click=${(e) => {
                                            const input = e.currentTarget.previousElementSibling;
                                            const raw = (input?.value || '').replace(/\D/g, '');
                                            this.assignChips(p.id, raw || '0', 'set');
                                        }}
                                    >✓</button>
                                </div>
                            ` : html`<strong style="color:#34d399">${i18n.formatCurrency(p.balance, ld.currency)}</strong>`}
                        </div>
                    `)}
                </div>
                ${(ld.players || []).length < 2 ? html`
                    <p style="color:#fbbf24;font-size:0.85rem;margin-bottom:10px;">⏳ ${i18n.lang === 'es' ? 'Esperando que se unan más jugadores...' : 'Waiting for more players to join...'}</p>
                ` : ''}
                <div class="actions">
                    <button class="secondary" @click=${() => {
                        if (rtcLounge.role === 'guest') {
                            rtcLounge.sendToHost({ type: 'sync_req', player_id: ld.player_id, name: this.settings.username || 'Player' });
                        } else {
                            this.loungeCall({ cmd: 'state', table_id: ld.table_id, player_id: ld.player_id, admin_token: ld.admin_token });
                        }
                    }}>↻ ${i18n.lang === 'es' ? 'Actualizar' : 'Refresh'}</button>
                    ${ld.is_admin ? html`<button class="primary" ?disabled=${(ld.players || []).length < 2} @click=${this.startLoungeGame}>${i18n.lang === 'es' ? 'Iniciar Partida' : 'Start Game'}</button>` : ''}
                </div>
            </div>
        `;
    }

    renderLounge() {
        if (this.loungeData && (!this.loungeData.state?.mode || this.loungeData.state?.mode === 'poker')) {
            return this.renderLoungeActive();
        }
        return html`
            <div class="card">
                <h2>${i18n.t('lounge.title')}</h2>
                <p>
                    ${(this.settings.username || '').trim()
                        ? (() => {
                            const u = this.settings.username.trim();
                            const cap = u.charAt(0).toUpperCase() + u.slice(1);
                            return html`<strong style="color:#34d399;">${i18n.lang === 'es' ? '¡Hola,' : 'Hello,'} ${cap}!</strong> `;
                        })()
                        : ''}
                    ${i18n.t('lounge.description')}
                </p>
                ${!(this.settings.username || '').trim() ? html`
                    <p style="color:#fbbf24;font-size:0.85rem;margin-bottom:10px;">⚠️ ${i18n.lang === 'es' ? 'Configura tu nombre de usuario en Opciones antes de crear o unirte.' : 'Set your username in Options before creating or joining.'}</p>
                ` : ''}
                <div style="display:flex;gap:8px;">
                    <div class="field" style="flex:1;">
                        <label>${i18n.lang === 'es' ? 'Ciega Peq.' : 'Small Blind'}</label>
                        <input type="number" min="0" .value=${this.loungeSmallBlind > 0 ? String(this.loungeSmallBlind) : ''} @input=${(e) => { this.loungeSmallBlind = Number(e.target.value) || 0; }} placeholder="" />
                    </div>
                    <div class="field" style="flex:1;">
                        <label>${i18n.lang === 'es' ? 'Ciega Gde.' : 'Big Blind'}</label>
                        <input type="number" min="0" .value=${this.loungeBigBlind > 0 ? String(this.loungeBigBlind) : ''} @input=${(e) => { this.loungeBigBlind = Number(e.target.value) || 0; }} placeholder="" />
                    </div>
                    <div class="field" style="flex:1;">
                        <label>Ante</label>
                        <input type="number" min="0" .value=${this.loungeAnte > 0 ? String(this.loungeAnte) : ''} @input=${(e) => { this.loungeAnte = Number(e.target.value) || 0; }} placeholder="" />
                    </div>
                </div>
                <div class="actions">
                    <button class="primary" ?disabled=${!(this.settings.username || '').trim()} @click=${() => this.createTable('poker')}>${i18n.t('lounge.create_table')}</button>
                </div>
                <div class="field" style="margin-top:16px;">
                    <label>${i18n.lang === 'es' ? 'Código de Mesa (mayús. o minús.)' : 'Table Code (case-insensitive)'}</label>
                    <input type="text" .value=${this.loungeCode} @input=${(e) => { this.loungeCode = e.target.value; }} placeholder="${i18n.lang === 'es' ? 'Ej: A1B2C3 o a1b2c3' : 'e.g. A1B2C3 or a1b2c3'}" />
                </div>
                <div class="actions">
                    <button class="secondary" ?disabled=${!(this.settings.username || '').trim()} @click=${this.joinTable}>${i18n.t('lounge.join_table')}</button>
                </div>
                ${this.joiningTable ? html`
                    <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(59,130,246,0.16);border:1px solid rgba(59,130,246,0.4);color:#93c5fd;font-size:0.85rem;font-weight:600;text-align:center;">
                        ⏳ ${i18n.lang === 'es' ? 'Intentando unirse a la partida...' : 'Joining table...'}
                    </div>
                ` : ''}
                ${this.joinError ? html`
                    <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(239,68,68,0.16);border:1px solid rgba(239,68,68,0.4);color:#fca5a5;font-size:0.84rem;text-align:center;">
                        ${this.joinError}
                    </div>
                ` : ''}
                ${(() => {
                    const recents = this._getRecentTables().filter((t) => t.mode !== 'guayabita');
                    if (!recents.length) return '';
                    return html`
                        <div style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);">
                            <div style="font-size:0.82rem;font-weight:700;margin-bottom:8px;opacity:0.85;">
                                🕒 ${i18n.lang === 'es' ? 'Partidas vigentes' : 'Active tables'}
                            </div>
                            <div style="display:flex;flex-direction:column;gap:6px;">
                                ${recents.map((t) => html`
                                    <div style="display:flex;align-items:center;gap:6px;">
                                        <button class="secondary" style="flex:1;justify-content:space-between;display:flex;padding:8px 10px;font-size:0.82rem;" ?disabled=${!(this.settings.username || '').trim()} @click=${() => {
                                            this.loungeCode = t.table_id;
                                            this.joinTable();
                                        }}>
                                            <span><strong>${t.table_id}</strong> (${t.mode === 'guayabita' ? 'Guayabita' : 'Poker'})</span>
                                            <span style="color:#34d399;">${t.is_admin ? 'Host' : 'Guest'} →</span>
                                        </button>
                                        <button class="back-btn" style="padding:8px 10px;font-size:0.78rem;" @click=${() => this._removeRecentTable(t.table_id)}>✕</button>
                                    </div>
                                `)}
                            </div>
                        </div>
                    `;
                })()}
            </div>
        `;
    }

    renderAmbicioso() {
        if (this.loungeData && this.loungeData.state?.mode === 'ambicioso') {
            return this.renderLoungeActive();
        }
        const es = i18n.lang === 'es';
        return html`
            <div class="card">
                <h2>${i18n.t('ambicioso.title')}</h2>
                <p>
                    ${(this.settings.username || '').trim()
                        ? (() => {
                            const u = this.settings.username.trim();
                            const cap = u.charAt(0).toUpperCase() + u.slice(1);
                            return html`<strong style="color:#34d399;">${es ? '¡Hola,' : 'Hello,'} ${cap}!</strong> `;
                        })()
                        : ''}
                    ${i18n.t('ambicioso.description')}
                </p>
                ${!(this.settings.username || '').trim() ? html`
                    <p style="color:#fbbf24;font-size:0.85rem;margin-bottom:10px;">⚠️ ${es ? 'Configura tu nombre de usuario en Opciones antes de crear o unirte.' : 'Set your username in Options before creating or joining.'}</p>
                ` : ''}
                <div style="display:flex;gap:8px;">
                    <div class="field" style="flex:1;">
                        <label>${es ? 'Entrada / Pozo' : 'Ante'}</label>
                        <input type="number" min="1" .value=${String(this.ambiciosoAnte)} @input=${(e) => { this.ambiciosoAnte = Math.max(1, Number(e.target.value) || 10); }} placeholder="10" />
                    </div>
                    <div class="field" style="flex:1;">
                        <label>${es ? 'Meta de puntos' : 'Target points'}</label>
                        <input type="number" min="10" .value=${String(this.ambiciosoTargetPoints)} @input=${(e) => { this.ambiciosoTargetPoints = Math.max(10, Number(e.target.value) || 100); }} placeholder="100" />
                    </div>
                </div>
                <div style="display:flex;gap:8px;">
                    <div class="field" style="flex:1;">
                        <label>${es ? 'Cantidad de dados' : 'Dice count'}</label>
                        <select .value=${String(this.ambiciosoDiceCount)} @change=${(e) => { this.ambiciosoDiceCount = Number(e.target.value) === 2 ? 2 : 1; }}>
                            <option value="1">${es ? '1 Dado' : '1 Die'}</option>
                            <option value="2">${es ? '2 Dados' : '2 Dice'}</option>
                        </select>
                    </div>
                    ${this.ambiciosoDiceCount === 2 ? html`
                        <div class="field" style="flex:1;">
                            <label>${es ? 'Regla de 2 dados' : '2-Dice rule'}</label>
                            <select .value=${this.ambiciosoTwoDiceRule} @change=${(e) => { this.ambiciosoTwoDiceRule = e.target.value; }}>
                                <option value="classic">${es ? 'Clásica (1 pierde turno, 1-1 reinicia)' : 'Classic (1 busts turn, 1-1 resets)'}</option>
                                <option value="standard">${es ? 'Estándar (cualquier 1 pierde turno)' : 'Standard (any 1 busts turn)'}</option>
                                <option value="soft">${es ? 'Suave (solo 1-1 pierde turno)' : 'Soft (only 1-1 busts turn)'}</option>
                            </select>
                        </div>
                    ` : ''}
                </div>
                <div class="actions">
                    <button class="primary" ?disabled=${!(this.settings.username || '').trim()} @click=${() => this.createTable('ambicioso')}>
                        ${i18n.t('ambicioso.create_table')}
                    </button>
                </div>
                <div class="field" style="margin-top:16px;">
                    <label>${es ? 'Código de Mesa (mayús. o minús.)' : 'Table Code (case-insensitive)'}</label>
                    <input type="text" .value=${this.loungeCode} @input=${(e) => { this.loungeCode = e.target.value; }} placeholder="${es ? 'Ej: A1B2C3 o a1b2c3' : 'e.g. A1B2C3 or a1b2c3'}" />
                </div>
                <div class="actions">
                    <button class="secondary" ?disabled=${!(this.settings.username || '').trim()} @click=${this.joinTable}>${i18n.t('lounge.join_table')}</button>
                </div>
                ${this.joiningTable ? html`
                    <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(59,130,246,0.16);border:1px solid rgba(59,130,246,0.4);color:#93c5fd;font-size:0.85rem;font-weight:600;text-align:center;">
                        ⏳ ${es ? 'Intentando unirse a la partida...' : 'Joining table...'}
                    </div>
                ` : ''}
                ${this.joinError ? html`
                    <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(239,68,68,0.16);border:1px solid rgba(239,68,68,0.4);color:#fca5a5;font-size:0.84rem;text-align:center;">
                        ${this.joinError}
                    </div>
                ` : ''}
                ${(() => {
                    const recents = this._getRecentTables().filter((t) => t.mode === 'ambicioso');
                    if (!recents.length) return '';
                    return html`
                        <div style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);">
                            <div style="font-size:0.82rem;font-weight:700;margin-bottom:8px;opacity:0.85;">
                                🕒 ${es ? 'Partidas vigentes' : 'Active tables'}
                            </div>
                            <div style="display:flex;flex-direction:column;gap:6px;">
                                ${recents.map((t) => html`
                                    <div style="display:flex;align-items:center;gap:6px;">
                                        <button class="secondary" style="flex:1;justify-content:space-between;display:flex;padding:8px 10px;font-size:0.82rem;" ?disabled=${!(this.settings.username || '').trim()} @click=${() => {
                                            this.loungeCode = t.table_id;
                                            this.joinTable();
                                        }}>
                                            <span><strong>${t.table_id}</strong> (${i18n.t('ambicioso.title')})</span>
                                            <span>${es ? 'Entrar' : 'Join'} →</span>
                                        </button>
                                        <button class="secondary" style="padding:8px 10px;font-size:0.8rem;" title="${es ? 'Quitar de la lista' : 'Remove'}" @click=${() => this._removeRecentTable(t.table_id)}>✕</button>
                                    </div>
                                `)}
                            </div>
                        </div>
                    `;
                })()}
            </div>
        `;
    }

    renderGuayabita() {
        if (this.loungeData && this.loungeData.state?.mode === 'guayabita') {
            return this.renderLoungeActive();
        }
        return html`
            <div class="card">
                <h2>${i18n.t('guayabita.title')}</h2>
                <p>
                    ${(this.settings.username || '').trim()
                        ? (() => {
                            const u = this.settings.username.trim();
                            const cap = u.charAt(0).toUpperCase() + u.slice(1);
                            return html`<strong style="color:#34d399;">${i18n.lang === 'es' ? '¡Hola,' : 'Hello,'} ${cap}!</strong> `;
                        })()
                        : ''}
                    ${i18n.t('guayabita.description')}
                </p>
                ${!(this.settings.username || '').trim() ? html`
                    <p style="color:#fbbf24;font-size:0.85rem;margin-bottom:10px;">⚠️ ${i18n.lang === 'es' ? 'Configura tu nombre de usuario en Opciones antes de crear o unirte.' : 'Set your username in Options before creating or joining.'}</p>
                ` : ''}
                <div style="display:flex;gap:8px;">
                    <div class="field" style="flex:1;">
                        <label>${i18n.lang === 'es' ? 'Casé / Ante' : 'Ante'}</label>
                        <input type="number" min="1" .value=${String(this.guayabitaAnte)} @input=${(e) => { this.guayabitaAnte = Math.max(1, Number(e.target.value) || 10); }} placeholder="10" />
                    </div>
                    <div class="field" style="flex:1;">
                        <label>${i18n.lang === 'es' ? 'Valor 1 y 6' : '1 & 6 Penalty'}</label>
                        <input type="number" min="1" .value=${String(this.guayabitaPenalty)} @input=${(e) => { this.guayabitaPenalty = Math.max(1, Number(e.target.value) || 10); }} placeholder="10" />
                    </div>
                    <div class="field" style="flex:1;">
                        <label>${i18n.lang === 'es' ? 'Apuesta mín.' : 'Min Bet'}</label>
                        <input type="number" min="1" .value=${String(this.guayabitaMinBet)} @input=${(e) => { this.guayabitaMinBet = Math.max(1, Number(e.target.value) || 10); }} placeholder="10" />
                    </div>
                </div>
                <div class="actions">
                    <button class="primary" ?disabled=${!(this.settings.username || '').trim()} @click=${() => this.createTable('guayabita')}>${i18n.t('guayabita.create_table')}</button>
                </div>
                <div class="field" style="margin-top:16px;">
                    <label>${i18n.lang === 'es' ? 'Código de Mesa (mayús. o minús.)' : 'Table Code (case-insensitive)'}</label>
                    <input type="text" .value=${this.loungeCode} @input=${(e) => { this.loungeCode = e.target.value; }} placeholder="${i18n.lang === 'es' ? 'Ej: A1B2C3 o a1b2c3' : 'e.g. A1B2C3 or a1b2c3'}" />
                </div>
                <div class="actions">
                    <button class="secondary" ?disabled=${!(this.settings.username || '').trim()} @click=${this.joinTable}>${i18n.t('lounge.join_table')}</button>
                </div>
                ${this.joiningTable ? html`
                    <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(59,130,246,0.16);border:1px solid rgba(59,130,246,0.4);color:#93c5fd;font-size:0.85rem;font-weight:600;text-align:center;">
                        ⏳ ${i18n.lang === 'es' ? 'Intentando unirse a la partida...' : 'Joining table...'}
                    </div>
                ` : ''}
                ${this.joinError ? html`
                    <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(239,68,68,0.16);border:1px solid rgba(239,68,68,0.4);color:#fca5a5;font-size:0.84rem;text-align:center;">
                        ${this.joinError}
                    </div>
                ` : ''}
                ${(() => {
                    const recents = this._getRecentTables().filter((t) => t.mode === 'guayabita');
                    if (!recents.length) return '';
                    return html`
                        <div style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);">
                            <div style="font-size:0.82rem;font-weight:700;margin-bottom:8px;opacity:0.85;">
                                🕒 ${i18n.lang === 'es' ? 'Partidas vigentes' : 'Active tables'}
                            </div>
                            <div style="display:flex;flex-direction:column;gap:6px;">
                                ${recents.map((t) => html`
                                    <div style="display:flex;align-items:center;gap:6px;">
                                        <button class="secondary" style="flex:1;justify-content:space-between;display:flex;padding:8px 10px;font-size:0.82rem;" ?disabled=${!(this.settings.username || '').trim()} @click=${() => {
                                            this.loungeCode = t.table_id;
                                            this.joinTable();
                                        }}>
                                            <span><strong>${t.table_id}</strong> (${t.mode === 'guayabita' ? 'Guayabita' : 'Poker'})</span>
                                            <span style="color:#34d399;">${t.is_admin ? 'Host' : 'Guest'} →</span>
                                        </button>
                                        <button class="back-btn" style="padding:8px 10px;font-size:0.78rem;" @click=${() => this._removeRecentTable(t.table_id)}>✕</button>
                                    </div>
                                `)}
                            </div>
                        </div>
                    `;
                })()}
            </div>
        `;
    }

    async closeLoungeTable() {
        if (!this.loungeData?.table_id) return;
        const msg = i18n.lang === 'es'
            ? 'Esto cerrará la sala para todos los jugadores y terminará la conexión. ¿Estás seguro?'
            : 'This will close the table for all players and end the connection. Are you sure?';
        if (!confirm(msg)) return;
        if (rtcLounge.role === 'host') {
            const closeMsg = JSON.stringify({ type: 'table_closed' });
            for (const p of rtcLounge.peers.values()) {
                if (p.dc && p.dc.readyState === 'open') {
                    try { p.dc.send(closeMsg); } catch (_) {}
                }
            }
        }
        const payload = {
            cmd: 'close_table',
            code: this.loungeData.table_id,
            player_id: this.loungePlayerId,
            admin_token: this.loungeAdminToken
        };
        try {
            await fetch('api/lounge.php?data=' + encodeURIComponent(JSON.stringify(payload)));
        } catch (e) {}
        this._removeRecentTable(this.loungeData.table_id);
        this._resetLoungeSession();
        this.activeTab = 'menu';
    }

    _renderHostConnectionBanner() {
        if (this.hostDisconnected) {
            return html`
                <div style="background:rgba(245,158,11,0.18);border:1px solid #f59e0b;color:#fde68a;padding:8px 12px;border-radius:10px;margin:0 0 8px 0;font-size:0.85rem;font-weight:700;text-align:center;">
                    ⏳ ${i18n.lang === 'es' ? 'El anfitrión se desconectó. Esperando a que regrese...' : 'Host disconnected. Waiting for host to return...'}
                </div>
            `;
        }
        if (this.hostRejoinedNotice) {
            return html`
                <div style="background:rgba(16,185,129,0.2);border:1px solid #10b981;color:#a7f3d0;padding:8px 12px;border-radius:10px;margin:0 0 8px 0;font-size:0.85rem;font-weight:700;text-align:center;">
                    ✅ ${i18n.lang === 'es' ? 'El anfitrión ha regresado. ¡Partida reanudada!' : 'Host is back. Game resumed!'}
                </div>
            `;
        }
        return '';
    }

    _resetLoungeSession() {
        this._stopGuestReconnect();
        this.hostDisconnected = false;
        this.hostRejoinedNotice = false;
        this.loungeData = null;
        this.loungeCode = '';
        this.joiningTable = false;
        this.joinError = '';
        localStorage.removeItem('pm_active_session');
        if (this._loungePollTimer) {
            clearInterval(this._loungePollTimer);
            this._loungePollTimer = null;
        }
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        if (this._onPopState) {
            window.removeEventListener('popstate', this._onPopState);
        }
        if (this._onVisibilityChange) {
            document.removeEventListener('visibilitychange', this._onVisibilityChange);
        }
    }

    async _fetchGeminiDecision(state, seatIdx) {
        const seat = state.seats?.[seatIdx];
        const toCall = Math.max(0, (state.current_bet || 0) - (seat?.bet || 0));
        const bb = state.big_blind || 20;
        const myChips = seat?.chips || 0;
        const stackBb = Number((myChips / bb).toFixed(1));
        const activePlayers = (state.seats || []).filter((s) => !s.folded).length;
        const prompt = [
            'You are a pro GTO Texas Holdem AI.',
            'Rules:',
            '1) Preflop: play ~20% VPIP, open-raise 2.2x-3x big_blind (avoid limping), 3-bet ~8% polarized (premiums + occasional blocker bluffs), fold weak hands facing raises.',
            '2) Short stack (stack_bb < 12): use Push/Fold (allin or fold with playable hands, no small raises).',
            '3) Postflop: on flop when to_call=0, c-bet 33%-50% pot on dry boards or 60%-75% on wet boards (~60% heads-up, ~30% multiway).',
            '4) Balance & mixed frequencies: mix value bets with ~25% semi-bluffs (flush/straight draws) and occasional traps; never be predictable.',
            'Reply ONLY with compact JSON: {"action":"fold|check|call|raise|allin","amount":number}.',
            'State: ' + JSON.stringify({
                stage: state.stage,
                my_cards: seat?.cards || [],
                community: state.community,
                pot: state.pot,
                current_bet: state.current_bet || 0,
                to_call: toCall,
                my_chips: myChips,
                big_blind: bb,
                stack_bb: stackBb,
                active_players: activePlayers
            })
        ].join(' ');
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(this.settings.api_key)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.65, maxOutputTokens: 60 }
                })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const match = text.match(/\{[\s\S]*\}/);
            if (!match) throw new Error('No JSON in Gemini response');
            const parsed = JSON.parse(match[0]);
            const action = ['fold', 'check', 'call', 'raise', 'allin'].includes(parsed.action) ? parsed.action : (toCall > 0 ? 'call' : 'check');
            return { action, amount: Number(parsed.amount || 0), source: 'LLM' };
        } catch (err) {
            console.warn('Gemini fallback:', err);
            return { action: toCall > 0 ? 'call' : 'check', amount: 0, source: 'Local' };
        }
    }

    async _processClientAiTurns() {
        if (!this.settings.api_key) return;
        let guard = 0;
        while (
            guard < 24 &&
            this.trainingState &&
            this.trainingState.stage !== 'showdown' &&
            this.trainingState.seats?.[this.trainingState.turn]?.is_ai
        ) {
            guard++;
            const turn = this.trainingState.turn;
            const decision = await this._fetchGeminiDecision(this.trainingState, turn);
            this.aiSource = decision.source;
            const payload = {
                cmd: 'action',
                session_id: this.trainingSessionId,
                seat: turn,
                action: decision.action,
                amount: decision.amount,
                use_client_ai: true,
                ai_source: decision.source
            };
            const res = await fetch('api/training.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (!data.ok) break;
            this.trainingState = data.state;
            this.trainingOdds = data.odds;
        }
    }

    resetTraining() {
        this.trainingState = null;
        this.trainingSessionId = 0;
        this.trainingOdds = null;
        this.showOddsModal = false;
    }

    async startTraining() {
        this.trainingLoading = true;
        sound.deal();
        try {
            const payload = {
                cmd: 'new',
                seats: this.trainingSeats,
                chips: this.trainingChips,
                api_key: this.settings.api_key || '',
                ai_provider: this.settings.ai_provider || 'gemini'
            };
            const res = await fetch('api/training.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (data.ok) {
                this.trainingSessionId = data.session_id;
                this.trainingState = data.state;
                this.trainingOdds = data.odds;
                window.history.pushState({ tab: 'training', inGame: true }, '');
            }
        } finally {
            this.trainingLoading = false;
        this.showOddsModal = false;
        this.muted = false;
        this.loungeData = null;
        this.loungeName = '';
        this.loungeCode = '';
        this.joiningTable = false;
        this.joinError = '';
        this.loungeSmallBlind = 10;
        this.loungeBigBlind = 20;
        this.loungeAnte = 0;
        this.guayabitaAnte = 10;
        this.guayabitaPenalty = 10;
        this.guayabitaMinBet = 10;
        this.ambiciosoAnte = 10;
        this.ambiciosoDiceCount = 1;
        this.ambiciosoTargetPoints = 100;
        this.ambiciosoTwoDiceRule = 'classic';
        this.showAdminPlayersModal = false;
        }
    }

    async _fetchGeminiDecision(state, seatIdx) {
        const seat = state.seats?.[seatIdx];
        const toCall = Math.max(0, (state.current_bet || 0) - (seat?.bet || 0));
        const bb = state.big_blind || 20;
        const myChips = seat?.chips || 0;
        const stackBb = Number((myChips / bb).toFixed(1));
        const activePlayers = (state.seats || []).filter((s) => !s.folded).length;
        const prompt = [
            'You are a pro GTO Texas Holdem AI.',
            'Rules:',
            '1) Preflop: play ~20% VPIP, open-raise 2.2x-3x big_blind (avoid limping), 3-bet ~8% polarized (premiums + occasional blocker bluffs), fold weak hands facing raises.',
            '2) Short stack (stack_bb < 12): use Push/Fold (allin or fold with playable hands, no small raises).',
            '3) Postflop: on flop when to_call=0, c-bet 33%-50% pot on dry boards or 60%-75% on wet boards (~60% heads-up, ~30% multiway).',
            '4) Balance & mixed frequencies: mix value bets with ~25% semi-bluffs (flush/straight draws) and occasional traps; never be predictable.',
            'Reply ONLY with compact JSON: {"action":"fold|check|call|raise|allin","amount":number}.',
            'State: ' + JSON.stringify({
                stage: state.stage,
                my_cards: seat?.cards || [],
                community: state.community,
                pot: state.pot,
                current_bet: state.current_bet || 0,
                to_call: toCall,
                my_chips: myChips,
                big_blind: bb,
                stack_bb: stackBb,
                active_players: activePlayers
            })
        ].join(' ');
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(this.settings.api_key)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.65, maxOutputTokens: 60 }
                })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const match = text.match(/\{[\s\S]*\}/);
            if (!match) throw new Error('No JSON in Gemini response');
            const parsed = JSON.parse(match[0]);
            const action = ['fold', 'check', 'call', 'raise', 'allin'].includes(parsed.action) ? parsed.action : (toCall > 0 ? 'call' : 'check');
            return { action, amount: Number(parsed.amount || 0), source: 'LLM' };
        } catch (err) {
            console.warn('Gemini fallback:', err);
            return { action: toCall > 0 ? 'call' : 'check', amount: 0, source: 'Local' };
        }
    }

    async _processClientAiTurns() {
        if (!this.settings.api_key) return;
        let guard = 0;
        while (
            guard < 24 &&
            this.trainingState &&
            this.trainingState.stage !== 'showdown' &&
            this.trainingState.seats?.[this.trainingState.turn]?.is_ai
        ) {
            guard++;
            const turn = this.trainingState.turn;
            const decision = await this._fetchGeminiDecision(this.trainingState, turn);
            this.aiSource = decision.source;
            const payload = {
                cmd: 'action',
                session_id: this.trainingSessionId,
                seat: turn,
                action: decision.action,
                amount: decision.amount,
                use_client_ai: true,
                ai_source: decision.source
            };
            const res = await fetch('api/training.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (!data.ok) break;
            this.trainingState = data.state;
            this.trainingOdds = data.odds;
        }
    }

    async nextHand() {
        if (!this.trainingSessionId || this.trainingLoading) return;
        this.trainingLoading = true;
        sound.deal();
        try {
            const payload = {
                cmd: 'next_hand',
                session_id: this.trainingSessionId,
                api_key: this.settings.api_key || '',
                ai_provider: this.settings.ai_provider || 'gemini',
                use_client_ai: Boolean(this.settings.api_key)
            };
            const res = await fetch('api/training.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (data.ok) {
                this.trainingState = data.state;
                this.trainingOdds = data.odds;
                await this._processClientAiTurns();
            } else {
                console.warn('Training action rejected:', data.error || data);
                if (data.state) this.trainingState = data.state;
            }
        } finally {
            this.trainingLoading = false;
        }
    }

    async _fetchGeminiDecision(state, seatIdx) {
        const seat = state.seats?.[seatIdx];
        const toCall = Math.max(0, (state.current_bet || 0) - (seat?.bet || 0));
        const bb = state.big_blind || 20;
        const myChips = seat?.chips || 0;
        const stackBb = Number((myChips / bb).toFixed(1));
        const activePlayers = (state.seats || []).filter((s) => !s.folded).length;
        const prompt = [
            'You are a pro GTO Texas Holdem AI.',
            'Rules:',
            '1) Preflop: play ~20% VPIP, open-raise 2.2x-3x big_blind (avoid limping), 3-bet ~8% polarized (premiums + occasional blocker bluffs), fold weak hands facing raises.',
            '2) Short stack (stack_bb < 12): use Push/Fold (allin or fold with playable hands, no small raises).',
            '3) Postflop: on flop when to_call=0, c-bet 33%-50% pot on dry boards or 60%-75% on wet boards (~60% heads-up, ~30% multiway).',
            '4) Balance & mixed frequencies: mix value bets with ~25% semi-bluffs (flush/straight draws) and occasional traps; never be predictable.',
            'Reply ONLY with compact JSON: {"action":"fold|check|call|raise|allin","amount":number}.',
            'State: ' + JSON.stringify({
                stage: state.stage,
                my_cards: seat?.cards || [],
                community: state.community,
                pot: state.pot,
                current_bet: state.current_bet || 0,
                to_call: toCall,
                my_chips: myChips,
                big_blind: bb,
                stack_bb: stackBb,
                active_players: activePlayers
            })
        ].join(' ');
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(this.settings.api_key)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.65, maxOutputTokens: 60 }
                })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const match = text.match(/\{[\s\S]*\}/);
            if (!match) throw new Error('No JSON in Gemini response');
            const parsed = JSON.parse(match[0]);
            const action = ['fold', 'check', 'call', 'raise', 'allin'].includes(parsed.action) ? parsed.action : (toCall > 0 ? 'call' : 'check');
            return { action, amount: Number(parsed.amount || 0), source: 'LLM' };
        } catch (err) {
            console.warn('Gemini fallback:', err);
            return { action: toCall > 0 ? 'call' : 'check', amount: 0, source: 'Local' };
        }
    }

    async _processClientAiTurns() {
        if (!this.settings.api_key) return;
        let guard = 0;
        while (
            guard < 24 &&
            this.trainingState &&
            this.trainingState.stage !== 'showdown' &&
            this.trainingState.seats?.[this.trainingState.turn]?.is_ai
        ) {
            guard++;
            const turn = this.trainingState.turn;
            const decision = await this._fetchGeminiDecision(this.trainingState, turn);
            this.aiSource = decision.source;
            const payload = {
                cmd: 'action',
                session_id: this.trainingSessionId,
                seat: turn,
                action: decision.action,
                amount: decision.amount,
                use_client_ai: true,
                ai_source: decision.source
            };
            const res = await fetch('api/training.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (!data.ok) break;
            this.trainingState = data.state;
            this.trainingOdds = data.odds;
        }
    }

    async sendTrainingAction(e) {
        if (!this.trainingSessionId || this.trainingLoading) return;
        this.trainingLoading = true;
        const act = e.detail.action;
        if (act === 'call' || act === 'raise' || act === 'allin') {
            sound.chips();
        } else if (act === 'check') {
            sound.check();
        } else if (act === 'fold') {
            sound.flip();
        }
        try {
            const payload = {
                cmd: 'action',
                session_id: this.trainingSessionId,
                seat: 0,
                action: e.detail.action,
                amount: e.detail.amount || 0,
                use_client_ai: Boolean(this.settings.api_key)
            };
            const res = await fetch('api/training.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (data.ok) {
                this.trainingState = data.state;
                this.trainingOdds = data.odds;
                await this._processClientAiTurns();
            } else {
                console.warn('Training action rejected:', data.error || data);
                if (data.state) this.trainingState = data.state;
            }
        } finally {
            this.trainingLoading = false;
        this.showOddsModal = false;
        this.muted = false;
        this.loungeData = null;
        this.loungeName = '';
        this.loungeCode = '';
        this.joiningTable = false;
        this.joinError = '';
        this.loungeSmallBlind = 10;
        this.loungeBigBlind = 20;
        this.loungeAnte = 0;
        this.guayabitaAnte = 10;
        this.guayabitaPenalty = 10;
        this.guayabitaMinBet = 10;
        this.ambiciosoAnte = 10;
        this.ambiciosoDiceCount = 1;
        this.ambiciosoTargetPoints = 100;
        this.ambiciosoTwoDiceRule = 'classic';
        this.showAdminPlayersModal = false;
        }
    }

    async _fetchGeminiDecision(state, seatIdx) {
        const seat = state.seats?.[seatIdx];
        const toCall = Math.max(0, (state.current_bet || 0) - (seat?.bet || 0));
        const bb = state.big_blind || 20;
        const myChips = seat?.chips || 0;
        const stackBb = Number((myChips / bb).toFixed(1));
        const activePlayers = (state.seats || []).filter((s) => !s.folded).length;
        const prompt = [
            'You are a pro GTO Texas Holdem AI.',
            'Rules:',
            '1) Preflop: play ~20% VPIP, open-raise 2.2x-3x big_blind (avoid limping), 3-bet ~8% polarized (premiums + occasional blocker bluffs), fold weak hands facing raises.',
            '2) Short stack (stack_bb < 12): use Push/Fold (allin or fold with playable hands, no small raises).',
            '3) Postflop: on flop when to_call=0, c-bet 33%-50% pot on dry boards or 60%-75% on wet boards (~60% heads-up, ~30% multiway).',
            '4) Balance & mixed frequencies: mix value bets with ~25% semi-bluffs (flush/straight draws) and occasional traps; never be predictable.',
            'Reply ONLY with compact JSON: {"action":"fold|check|call|raise|allin","amount":number}.',
            'State: ' + JSON.stringify({
                stage: state.stage,
                my_cards: seat?.cards || [],
                community: state.community,
                pot: state.pot,
                current_bet: state.current_bet || 0,
                to_call: toCall,
                my_chips: myChips,
                big_blind: bb,
                stack_bb: stackBb,
                active_players: activePlayers
            })
        ].join(' ');
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${encodeURIComponent(this.settings.api_key)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.65, maxOutputTokens: 60 }
                })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const match = text.match(/\{[\s\S]*\}/);
            if (!match) throw new Error('No JSON in Gemini response');
            const parsed = JSON.parse(match[0]);
            const action = ['fold', 'check', 'call', 'raise', 'allin'].includes(parsed.action) ? parsed.action : (toCall > 0 ? 'call' : 'check');
            return { action, amount: Number(parsed.amount || 0), source: 'LLM' };
        } catch (err) {
            console.warn('Gemini fallback:', err);
            return { action: toCall > 0 ? 'call' : 'check', amount: 0, source: 'Local' };
        }
    }

    async _processClientAiTurns() {
        if (!this.settings.api_key) return;
        let guard = 0;
        while (
            guard < 24 &&
            this.trainingState &&
            this.trainingState.stage !== 'showdown' &&
            this.trainingState.seats?.[this.trainingState.turn]?.is_ai
        ) {
            guard++;
            const turn = this.trainingState.turn;
            const decision = await this._fetchGeminiDecision(this.trainingState, turn);
            this.aiSource = decision.source;
            const payload = {
                cmd: 'action',
                session_id: this.trainingSessionId,
                seat: turn,
                action: decision.action,
                amount: decision.amount,
                use_client_ai: true,
                ai_source: decision.source
            };
            const res = await fetch('api/training.php?data=' + encodeURIComponent(JSON.stringify(payload)));
            const data = await res.json();
            if (!data.ok) break;
            this.trainingState = data.state;
            this.trainingOdds = data.odds;
        }
    }

    renderTraining() {
        if (this.trainingState) {
            const odds = this.trainingOdds || { win_pct: 0, tie_pct: 0, tier: '' };
            const isShowdown = this.trainingState.stage === 'showdown';
            const winners = this.trainingState.winners || [];

            return html`
                <div style="width:100%;max-width:clamp(340px, 94vw, 760px);display:flex;flex-direction:column;gap:8px;height:100%;position:relative;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                        <button class="back-btn" style="padding:6px 10px;font-size:0.75rem;" @click=${() => { this.showOddsModal = !this.showOddsModal; }}>
                            📊 ${odds.win_pct}% (${odds.tier})
                        </button>
                    </div>

                    ${this.showOddsModal ? html`
                        <div class="card" style="position:absolute;top:40px;left:0;right:0;z-index:20;margin:0 auto;padding:16px;">
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                                <strong style="color:#fde68a;">📊 Probabilidades</strong>
                                <button class="back-btn" style="padding:4px 8px;font-size:0.72rem;" @click=${() => { this.showOddsModal = false; }}>✕</button>
                            </div>
                            <p style="margin:0;font-size:0.85rem;">
                                ${i18n.lang === 'es' ? 'Ganar' : 'Win'}: <strong>${odds.win_pct}%</strong> &nbsp;|&nbsp;
                                ${i18n.lang === 'es' ? 'Empate' : 'Tie'}: <strong>${odds.tie_pct}%</strong> &nbsp;|&nbsp;
                                ${i18n.lang === 'es' ? 'Mano' : 'Hand'}: <strong>${i18n.lang === 'es' ? ({ Premium: 'Premium', Strong: 'Fuerte', Playable: 'Jugable', Marginal: 'Marginal', Weak: 'Débil' }[odds.tier] || odds.tier) : odds.tier}</strong>
                            </p>
                        </div>
                    ` : ''}

                    ${isShowdown && winners.length > 0 ? html`
                        <div class="card" style="padding:12px;margin-bottom:4px;text-align:center;">
                            <div style="font-weight:800;color:#34d399;">
                                ${this._formatWinnersText(this.trainingState, this.settings.currency)}
                            </div>
                        </div>
                    ` : ''}

                    ${isShowdown && (this.trainingState.seats || []).filter((s) => s.chips > 0).length <= 1 ? html`
                        <div class="card" style="padding:12px;margin-bottom:8px;text-align:center;border:1px solid #f59e0b;">
                            <div style="font-weight:800;color:#fbbf24;margin-bottom:8px;">
                                🏆 ${i18n.lang === 'es' ? '¡Juego terminado! Ganador:' : 'Game Over! Winner:'} ${(this.trainingState.seats || []).find((s) => s.chips > 0)?.name || '—'}
                            </div>
                            <button class="primary" @click=${() => { this.trainingState = null; this.trainingSessionId = null; }}>
                                ${i18n.lang === 'es' ? 'Reiniciar entrenamiento' : 'Restart training'}
                            </button>
                        </div>
                    ` : ''}

                    ${this._renderHostConnectionBanner()}
                    <poker-table
                        .gameState=${this.trainingState}
                        .viewerSeat=${0}
                        .currency=${this.settings.currency}
                        .isAdmin=${true}
                        @poker-action=${this.sendTrainingAction}
                        @next-hand=${this.nextHand}>
                    </poker-table>
                </div>
            `;
        }

        return html`
            <div class="card">
                <h2>${i18n.t('training.title')}</h2>
                <p>${i18n.t('training.description')}</p>
                <div class="field">
                    <label>${i18n.t('training.seats_label')} (2 - 8)</label>
                    <select
                        .value=${String(this.trainingSeats)}
                        @change=${(e) => { this.trainingSeats = Number(e.target.value); }}>
                        <option value="2">2 (1 vs 1 AI)</option>
                        <option value="3">3 (1 vs 2 AI)</option>
                        <option value="4">4 (1 vs 3 AI)</option>
                        <option value="5">5 (1 vs 4 AI)</option>
                        <option value="6">6 (1 vs 5 AI)</option>
                        <option value="7">7 (1 vs 6 AI)</option>
                        <option value="8">8 (1 vs 7 AI)</option>
                    </select>
                </div>
                <div class="field">
                    <label>${i18n.lang === 'es' ? 'Fichas iniciales' : 'Starting chips'}</label>
                    <input
                        type="number"
                        min="100"
                        step="100"
                        .value=${String(this.trainingChips)}
                        @input=${(e) => { this.trainingChips = Math.max(100, Number(e.target.value) || 1000); }}
                    />
                </div>
                <div class="actions">
                    <button class="primary" ?disabled=${this.trainingLoading} @click=${this.startTraining}>
                        ${i18n.t('training.start_session')}
                    </button>
                </div>
            </div>
        `;
    }

    renderSettings() {
        return html`
            <div class="card">
                <h2>${i18n.t('options.title')}</h2>
                <div>
                    <div class="field">
                        <label>${i18n.lang === 'es' ? 'Nombre de usuario' : 'Username'}</label>
                        <input
                            type="text"
                            name="username"
                            .value=${this.settings.username || ''}
                            placeholder=${i18n.lang === 'es' ? 'Tu apodo en la mesa' : 'Your table nickname'}
                        />
                    </div>
                    <div class="field">
                        <label>${i18n.t('options.language')}</label>
                        <select name="language" .value=${this.settings.language}>
                            <option value="auto">${i18n.t('options.auto_detect')}</option>
                            <option value="en">English</option>
                            <option value="es">Español</option>
                        </select>
                    </div>
                    <div class="field">
                        <label>${i18n.t('options.theme')}</label>
                        <select name="theme" .value=${this.settings.theme || 'dark'}>
                            <option value="dark">${i18n.t('options.theme_dark')}</option>
                            <option value="light">${i18n.t('options.theme_light')}</option>
                        </select>
                    </div>
                    <div class="field">
                        <label>${i18n.t('options.ai_provider')}</label>
                        <select name="ai_provider" .value=${this.settings.ai_provider || 'gemini'}>
                            <option value="gemini">Google Gemini (Free Tier)</option>
                            <option value="groq">Groq — Llama 3.3 (Free Tier)</option>
                            <option value="openrouter">OpenRouter (Free Models)</option>
                            <option value="openai">OpenAI (GPT)</option>
                        </select>
                    </div>
                    <div class="field">
                        <label>${i18n.t('options.api_key')}</label>
                        <div style="position:relative;display:flex;align-items:center;">
                            <input
                                type=${this.showApiKey ? 'text' : 'password'}
                                name="api_key"
                                .value=${this.settings.api_key}
                                placeholder=${i18n.t('options.api_key_placeholder')}
                                style="padding-right:38px;width:100%;"
                            />
                            <button
                                type="button"
                                @click=${() => { this.showApiKey = !this.showApiKey; this.requestUpdate(); }}
                                title=${this.showApiKey ? 'Ocultar' : 'Mostrar'}
                                style="position:absolute;right:8px;background:none;border:none;color:var(--text-muted, #94a3b8);cursor:pointer;padding:4px;font-size:1rem;line-height:1;"
                            >${this.showApiKey ? '🙈' : '👁️'}</button>
                        </div>
                    </div>
                    <div class="actions">
                        <button type="button" class="primary" @click=${this.saveSettings}>${i18n.t('options.save')}</button>
                    </div>
                    ${this.savedNotice ? html`<div class="saved-msg">${i18n.t('options.saved')}</div>` : ''}
                    <div style="margin-top:14px;text-align:center;">
                        <a href="https://stivmaster.com/flopzy/privacy.html" target="_blank" rel="noopener noreferrer" style="font-size:0.78rem;color:#94a3b8;text-decoration:underline;">
                            ${i18n.lang === 'es' ? 'Política de Privacidad' : 'Privacy Policy'}
                        </a>
                    </div>
                </div>
            </div>
        `;
    }

    renderMenu() {
        return html`
            <div class="lobby">
                <div class="logo-box">
                    <div class="logo-emblem">
                        <span class="suit-spade">♠</span>
                        <span class="suit-heart">♥</span>
                        <span class="suit-diamond">♦</span>
                        <span class="suit-club">♣</span>
                    </div>
                    <h1>${i18n.t('app.name')}</h1>
                    <p>${i18n.t('app.subtitle')}</p>
                </div>

                <div class="menu-stack">
                    <button class="game-btn lounge" @click=${() => { this.activeTab = 'lounge'; }}>
                        <span class="btn-icon">🃏</span>
                        <span class="btn-text">
                            <span class="btn-title">${i18n.lang === 'es' ? 'Salón de Poker' : 'Poker Lounge'}</span>
                            <span class="btn-sub">${i18n.t('lounge.create_table')}</span>
                        </span>
                    </button>

                    <button class="game-btn training" @click=${() => { this.activeTab = 'training'; }}>
                        <span class="btn-icon">🧠</span>
                        <span class="btn-text">
                            <span class="btn-title">${i18n.lang === 'es' ? 'Entrenamiento de Poker' : 'Poker Training'}</span>
                            <span class="btn-sub">${i18n.t('training.start_session')}</span>
                        </span>
                    </button>

                    <button class="game-btn guayabita" @click=${() => { this.activeTab = 'guayabita'; }}>
                        <span class="btn-icon">🎲</span>
                        <span class="btn-text">
                            <span class="btn-title">${i18n.lang === 'es' ? 'Salón de Guayabita' : 'Guayabita Lounge'}</span>
                            <span class="btn-sub">${i18n.t('guayabita.subtitle')}</span>
                        </span>
                    </button>

                    <button class="game-btn guayabita" @click=${() => { this.activeTab = 'ambicioso'; }}>
                        <span class="btn-icon">🔥</span>
                        <div class="btn-text">
                            <span class="btn-title">${i18n.t('ambicioso.title')}</span>
                            <span class="btn-sub">${i18n.t('ambicioso.subtitle')}</span>
                        </div>
                    </button>

                    <button class="game-btn options" @click=${() => { this.activeTab = 'options'; }}>
                        <span class="btn-icon">⚙️</span>
                        <span class="btn-text">
                            <span class="btn-title">${i18n.t('nav.options')}</span>
                            <span class="btn-sub">${i18n.t('options.subtitle')}</span>
                        </span>
                    </button>

                    <div style="margin-top:8px;padding:12px;border-radius:14px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.12);text-align:center;color:#f8fafc;">
                        <p style="font-size:0.78rem;line-height:1.4;margin:0 0 10px 0;opacity:0.92;">
                            ${i18n.lang === 'es'
                                ? 'Flopzy es gratis para jugar con amigos y familia: nada de pagar por fichas ni por partidas, nunca te pediremos dinero a mitad de una sesión de juego. Próximamente llegarán Baccarat, Blackjack y juegos regionales. Tu apoyo es muy importante para que siga siendo gratis para todo el mundo.'
                                : "Flopzy is free to play with friends and family: no paying for chips or matches, and we'll never ask you for money mid-session. Baccarat, Blackjack, and regional games are coming soon. Your support is very important to keep it free for everyone."}
                        </p>
                        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
                            <a href="https://buymeacoffee.com/stivmaster" target="_blank" rel="noopener noreferrer" style="text-decoration:none;padding:8px 12px;border-radius:10px;font-size:0.8rem;font-weight:700;color:#f8fafc;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.24);">☕ Buy Me a Coffee</a>
                            <a href="https://ko-fi.com/stivmaster" target="_blank" rel="noopener noreferrer" style="text-decoration:none;padding:8px 12px;border-radius:10px;font-size:0.8rem;font-weight:700;color:#f8fafc;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.24);">❤️ Ko-fi</a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    render() {
        if (!this.ready) {
            return html``;
        }

        return html`
            <div class="bg-suits">
                ${Array.from({ length: 96 }, (_, idx) => {
                    const suits = ['♠', '♥', '♣', '♦'];
                    return html`<span>${suits[idx % 4]}</span>`;
                })}
            </div>

            ${this.activeTab === 'menu'
                ? this.renderMenu()
                : html`
                    <div class="topbar">
                        <button class="back-btn" @click=${() => {
                            if (this.activeTab === 'lounge' || this.activeTab === 'guayabita') {
                                this._resetLoungeSession();
                            }
                            if (window.history.state) {
                                window.history.back();
                            } else {
                                this.activeTab = 'menu';
                            }
                        }}>← ${i18n.lang === 'es' ? 'Salir' : 'Leave'}</button>
                        <div style="display:flex;align-items:center;gap:8px;">
                            ${(this.activeTab === 'lounge' || this.activeTab === 'guayabita') && this.loungeData?.is_admin ? html`
                                <button class="back-btn" style="padding:5px 10px;font-size:0.75rem;border-color:#ef4444;color:#fca5a5;" @click=${this.closeLoungeTable}>
                                    🛑 ${i18n.lang === 'es' ? 'Terminar sala' : 'Close Table'}
                                </button>
                            ` : ''}
                            ${this.activeTab === 'training' && this.trainingState ? html`
                                <button class="back-btn" style="padding:5px 10px;font-size:0.75rem;" @click=${this.resetTraining}>
                                    🔄 ${i18n.lang === 'es' ? 'Reiniciar' : 'Reset'}
                                </button>
                            ` : ''}
                        </div>
                    </div>
                    <main class="${this.activeTab === 'training' || this.activeTab === 'lounge' ? 'table-view' : ''}">
                        ${this.activeTab === 'lounge' ? this.renderLounge() : ''}
                        ${this.activeTab === 'guayabita' ? this.renderGuayabita() : ''}
                        ${this.activeTab === 'ambicioso' ? this.renderAmbicioso() : ''}
                        ${this.activeTab === 'training' ? this.renderTraining() : ''}
                        ${this.activeTab === 'options' ? this.renderSettings() : ''}
                    </main>
                `}
        `;
    }
}

customElements.define('poker-app', PokerApp);
