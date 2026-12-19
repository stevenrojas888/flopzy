import { LitElement, html, css } from './lit.min.js';
import { sound } from './sound.js';
import { i18n } from './i18n.js';

export class AmbiciosoTable extends LitElement {
    static properties = {
        gameState: { type: Object },
        viewerSeat: { type: Number },
        currency: { type: String }
    };

    static styles = css`
        :host {
            display: flex;
            flex-direction: column;
            gap: 12px;
            width: 100%;
            max-width: 380px;
            margin: 0 auto;
        }

        .players-bar {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            justify-content: center;
        }

        .p-chip {
            background: rgba(15, 23, 42, 0.9);
            color: #f8fafc;
            border: 1px solid rgba(255, 255, 255, 0.14);
            border-radius: 10px;
            padding: 6px 10px;
            font-size: 0.72rem;
            text-align: center;
            min-width: 82px;
        }

        .p-chip.active {
            border-color: #fbbf24;
            box-shadow: 0 0 12px rgba(251, 191, 36, 0.35);
        }

        .p-score {
            color: #38bdf8;
            font-weight: 800;
            font-size: 0.78rem;
            margin-top: 2px;
        }

        .felt {
            background: radial-gradient(circle, #0f5132 0%, #063b23 75%, #042817 100%);
            border: 4px solid #3f2e21;
            border-radius: 28px;
            padding: 18px 16px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
            box-shadow: inset 0 0 28px rgba(0, 0, 0, 0.6);
        }

        .top-badges {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
            justify-content: center;
        }

        .pot-badge {
            background: rgba(0, 0, 0, 0.55);
            border: 1px solid rgba(251, 191, 36, 0.5);
            color: #fde68a;
            padding: 5px 12px;
            border-radius: 999px;
            font-size: 0.84rem;
            font-weight: 800;
        }

        .turn-badge {
            background: rgba(14, 165, 233, 0.22);
            border: 1px solid rgba(56, 189, 248, 0.65);
            color: #bae6fd;
            padding: 5px 12px;
            border-radius: 999px;
            font-size: 0.84rem;
            font-weight: 800;
        }

        .dice-row {
            display: flex;
            gap: 18px;
            justify-content: center;
            align-items: center;
        }

        .die-scene {
            width: 68px;
            height: 68px;
            perspective: 360px;
        }

        .die-scene.bouncing {
            animation: die-bounce 0.85s cubic-bezier(0.28, 0.84, 0.42, 1);
        }

        @keyframes die-bounce {
            0% { transform: translateY(0) scale(1); }
            25% { transform: translateY(-28px) scale(1.12); }
            55% { transform: translateY(4px) scale(0.95); }
            75% { transform: translateY(-10px) scale(1.04); }
            90% { transform: translateY(2px) scale(0.98); }
            100% { transform: translateY(0) scale(1); }
        }

        .power-track {
            width: 100%;
            height: 6px;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.7);
            overflow: hidden;
            margin-top: 4px;
        }

        .power-fill {
            height: 100%;
            background: linear-gradient(90deg, #22c55e 0%, #f59e0b 60%, #ef4444 100%);
            transition: width 0.05s linear;
        }

        .die-cube {
            width: 100%;
            height: 100%;
            position: relative;
            transform-style: preserve-3d;
            transition: transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .die-face {
            position: absolute;
            inset: 0;
            border-radius: 12px;
            background: linear-gradient(145deg, #ffffff 0%, #e2e8f0 100%);
            border: 1.5px solid #cbd5e1;
            box-shadow: inset 0 0 8px rgba(15, 23, 42, 0.12);
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(3, 1fr);
            padding: 9px;
            gap: 3px;
            place-items: center;
            backface-visibility: hidden;
        }

        .die-face .pip {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: #0f172a;
            box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.5);
        }

        .die-face.f1 .pip { background: #dc2626; width: 13px; height: 13px; }
        .die-face.f1 { transform: rotateY(0deg) translateZ(34px); }
        .die-face.f2 { transform: rotateX(90deg) translateZ(34px); }
        .die-face.f3 { transform: rotateY(90deg) translateZ(34px); }
        .die-face.f4 { transform: rotateY(-90deg) translateZ(34px); }
        .die-face.f5 { transform: rotateX(-90deg) translateZ(34px); }
        .die-face.f6 { transform: rotateY(180deg) translateZ(34px); }

        .msg {
            font-size: 0.82rem;
            color: #e2e8f0;
            text-align: center;
            min-height: 20px;
        }

        .controls {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .btn-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }

        button {
            border: none;
            border-radius: 12px;
            padding: 13px;
            font-size: 0.88rem;
            font-weight: 800;
            text-transform: uppercase;
            cursor: pointer;
            color: #fff;
        }

        button:disabled {
            opacity: 0.45;
            cursor: not-allowed;
        }

        .btn-roll { background: linear-gradient(180deg, #10b981, #047857); box-shadow: 0 4px 0 #064e3b; touch-action: none; user-select: none; -webkit-user-select: none; }
        .btn-bank { background: linear-gradient(180deg, #f59e0b, #b45309); box-shadow: 0 4px 0 #78350f; }

        .psych-banner {
            margin-top: 4px;
            padding: 14px 16px;
            border-radius: 16px;
            text-align: center;
            display: flex;
            flex-direction: column;
            gap: 4px;
            animation: psych-pop 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .psych-banner.win {
            background: linear-gradient(135deg, rgba(6, 78, 59, 0.95) 0%, rgba(120, 53, 15, 0.95) 100%);
            border: 1.5px solid rgba(251, 191, 36, 0.85);
            box-shadow: 0 6px 22px rgba(251, 191, 36, 0.28), inset 0 0 14px rgba(16, 185, 129, 0.2);
        }

        .psych-banner.lose {
            background: linear-gradient(135deg, rgba(69, 10, 10, 0.95) 0%, rgba(127, 29, 29, 0.95) 100%);
            border: 1.5px solid rgba(248, 113, 113, 0.75);
            box-shadow: 0 6px 18px rgba(220, 38, 38, 0.25);
            animation: psych-shake 0.45s cubic-bezier(0.36, 0.07, 0.19, 0.97);
        }

        .psych-title {
            font-size: 1.02rem;
            font-weight: 900;
            letter-spacing: 0.4px;
            text-transform: uppercase;
        }

        .psych-banner.win .psych-title { color: #fde68a; text-shadow: 0 0 10px rgba(251, 191, 36, 0.5); }
        .psych-banner.lose .psych-title { color: #fca5a5; }

        .psych-sub {
            font-size: 0.8rem;
            font-weight: 600;
            color: #e2e8f0;
            line-height: 1.3;
        }

        @keyframes psych-pop {
            0% { transform: scale(0.88); opacity: 0; }
            60% { transform: scale(1.04); opacity: 1; }
            100% { transform: scale(1); opacity: 1; }
        }

        @keyframes psych-shake {
            0%, 100% { transform: translateX(0); }
            20% { transform: translateX(-6px); }
            40% { transform: translateX(6px); }
            60% { transform: translateX(-4px); }
            80% { transform: translateX(4px); }
        }
    `;

    constructor() {
        super();
        this.gameState = null;
        this.viewerSeat = 0;
        this.currency = 'COP';
        this._rollPower = 0;
        this._bouncing = false;
        this._spins = [0, 0];
    }

    _emit(action) {
        if (action === 'roll') sound.dice();
        else if (action === 'bank') sound.chips();
        else sound.check();

        this.dispatchEvent(new CustomEvent('ambicioso-action', {
            detail: { action },
            bubbles: true,
            composed: true
        }));
    }

    _startCharge() {
        if (this._chargeTimer) return;
        this._rollPower = 10;
        this._chargeTimer = setInterval(() => {
            this._rollPower = Math.min(100, this._rollPower + 5);
            this.requestUpdate();
        }, 35);
    }

    _releaseCharge() {
        if (!this._chargeTimer) return;
        clearInterval(this._chargeTimer);
        this._chargeTimer = null;
        this._pendingPower = this._rollPower;
        this._rollPower = 0;
        this.requestUpdate();
        this._emit('roll');
    }

    _dieTransform(val, idx) {
        const ev = this.gameState?.last_event;
        const isRollEvent = ev === 'roll' || ev === 'bust_turn' || ev === 'bust_all';
        const key = `${(this.gameState?.last_dice || []).join(',')}-${this.gameState?.turn}-${this.gameState?.turn_points}-${this.gameState?.last_message || ''}`;
        if (idx === 0 && isRollEvent && key !== this._lastDieKey) {
            this._lastDieKey = key;
            const turns = this._pendingPower ? Math.max(1, Math.round((this._pendingPower / 100) * 4)) : 2;
            this._pendingPower = 0;
            this._spins[0] += turns * 360;
            this._spins[1] += (turns + 1) * 360;
            this._bouncing = true;
            setTimeout(() => { this._bouncing = false; this.requestUpdate(); }, 850);
        }
        const spin = this._spins[idx] || 0;
        const map = {
            1: [0, 0],
            2: [-90, 0],
            3: [0, -90],
            4: [0, 90],
            5: [90, 0],
            6: [0, 180],
        };
        const [rx, ry] = map[val] || [0, 0];
        return `transform: rotateX(${rx + spin}deg) rotateY(${ry + spin}deg);`;
    }

    _renderPips(n) {
        const layouts = {
            1: [4],
            2: [0, 8],
            3: [0, 4, 8],
            4: [0, 2, 6, 8],
            5: [0, 2, 4, 6, 8],
            6: [0, 2, 3, 5, 6, 8],
        };
        const active = layouts[n] || [];
        return Array.from({ length: 9 }, (_, i) => active.includes(i) ? html`<span class="pip"></span>` : html`<span></span>`);
    }

    _formatLastMessage(msg) {
        if (!msg || i18n.lang === 'es') return msg || '';
        return msg
            .replace(/^(.+?) sacó 1 y perdió (\d+) pts del turno\./, '$1 rolled 1 and lost $2 turn pts.')
            .replace(/^(.+?) sacó 1-1 y perdió TODO \((\d+) pts\)\./, '$1 rolled 1-1 and lost EVERYTHING ($2 pts).')
            .replace(/^(.+?) sacó ([\d-]+) y perdió (\d+) pts del turno\./, '$1 rolled $2 and lost $3 turn pts.')
            .replace(/^(.+?) sacó ([\d +]+) \(\+(\d+) pts\)\./, '$1 rolled $2 (+$3 pts).')
            .replace(/^(.+?) llegó a (\d+) pts y GANÓ ([\d.]+)!/, '$1 reached $2 pts and WON $3!')
            .replace(/^(.+?) se plantó y aseguró \+(\d+) pts \(Total: (\d+)\)\./, '$1 banked +$2 pts (Total: $3).');
    }

    _getPsychFeedback(st) {
        const ev = st.last_event;
        const msg = st.last_message || '';
        const myName = st.seats?.[this.viewerSeat]?.name;
        if (!myName || !msg.startsWith(myName + ' ')) return null;
        const es = i18n.lang === 'es';
        const pick = (arr) => arr[msg.length % arr.length];

        if (ev === 'win') {
            return {
                type: 'win',
                title: es ? '🏆 ¡CAMPEÓN DE AMBICIOSO!' : '🏆 AMBICIOSO CHAMPION!',
                sub: es ? '¡Alcanzaste la meta y te llevaste todo el pozo!' : 'You hit the target and took the whole pot!'
            };
        }
        if (ev === 'bank') {
            return {
                type: 'win',
                title: pick(es ? ['💎 ¡ASEGURADO!', '🔥 ¡JUGADA INTELIGENTE!', '💰 ¡AL BANCO!'] : ['💎 BANKED!', '🔥 SMART PLAY!', '💰 SECURED!']),
                sub: pick(es ? ['Sumaste al global sin arriesgar de más.', 'Cada punto te acerca al pozo.'] : ['Added to your global score safely.', 'Every point brings you closer to the pot.'])
            };
        }
        if (ev === 'bust_all') {
            return {
                type: 'lose',
                title: es ? '💀 ¡DOBLE 1! TODO A CERO' : '💀 SNAKE EYES! BACK TO ZERO',
                sub: es ? 'La ambición cobró factura... ¡a remontar desde cero!' : 'Greed hit hard... time to climb back!'
            };
        }
        if (ev === 'bust_turn') {
            return {
                type: 'lose',
                title: pick(es ? ['⚡ ¡SALIO EL 1! PERDISTE EL TURNO', '😤 ¡POR AMBICIOSO!'] : ['⚡ ROLLED A 1! TURN LOST', '😤 TOO GREEDY!']),
                sub: pick(es ? ['Se esfumó lo del turno. ¡La próxima asegúralo antes!', 'El dado no perdona. ¡Desquítate en la siguiente!'] : ['Turn points gone. Bank earlier next time!', 'The die shows no mercy. Get it back next round!'])
            };
        }
        return null;
    }

    render() {
        if (!this.gameState) return html``;
        const st = this.gameState;
        const seats = st.seats || [];
        const isMyTurn = st.turn === this.viewerSeat && st.phase === 'playing';
        const dice = Array.isArray(st.last_dice) && st.last_dice.length ? st.last_dice : [1];
        const target = st.target_points || 100;
        const turnPts = st.turn_points || 0;

        return html`
            <div class="players-bar">
                ${seats.map((s, idx) => html`
                    <div class="p-chip ${st.turn === idx && st.phase === 'playing' ? 'active' : ''}">
                        <div style="font-weight:700;">${s.name}</div>
                        <div class="p-score">${s.score || 0} / ${target} pts</div>
                        <div style="color:#34d399;">${i18n.formatCurrency(s.chips, this.currency)}</div>
                    </div>
                `)}
            </div>

            <div class="felt">
                <div class="top-badges">
                    <div class="pot-badge">${i18n.lang === 'es' ? 'BOTE' : 'POT'}: ${i18n.formatCurrency(st.pot || 0, this.currency)}</div>
                    <div class="turn-badge">${i18n.lang === 'es' ? 'Turno' : 'Turn'}: +${turnPts} pts</div>
                </div>

                <div class="dice-row">
                    ${dice.map((val, idx) => html`
                        <div class="die-scene ${this._bouncing ? 'bouncing' : ''}">
                            <div class="die-cube" style=${this._dieTransform(val, idx)}>
                                ${[1, 2, 3, 4, 5, 6].map((n) => html`
                                    <div class="die-face f${n}">${this._renderPips(n)}</div>
                                `)}
                            </div>
                        </div>
                    `)}
                </div>

                <div class="msg">${this._formatLastMessage(st.last_message) || (i18n.lang === 'es' ? `Meta: ${target} pts` : `Target: ${target} pts`)}</div>
            </div>

            ${st.phase === 'finished' ? html`
                <div class="msg" style="color:#fde68a;font-weight:800;background:rgba(15,23,42,0.9);border:1px solid rgba(251,191,36,0.6);padding:8px 14px;border-radius:12px;">
                    🏁 ${i18n.lang === 'es' ? 'Partida finalizada' : 'Match finished'}
                </div>
            ` : isMyTurn ? html`
                <div class="msg" style="color:#fbbf24;font-weight:700;">
                    ${i18n.lang === 'es' ? 'Tu turno' : 'Your turn'} — ${i18n.lang === 'es' ? 'Global' : 'Global'}: ${seats[this.viewerSeat]?.score || 0} pts
                </div>
                <div class="controls">
                    <div class="btn-row">
                        <button
                            class="btn-roll"
                            @pointerdown=${() => this._startCharge()}
                            @pointerup=${() => this._releaseCharge()}
                            @pointercancel=${() => this._releaseCharge()}
                            @pointerleave=${() => { if (this._chargeTimer) this._releaseCharge(); }}
                        >🎲 ${this._rollPower > 0 ? `${i18n.lang === 'es' ? 'Fuerza' : 'Power'} ${this._rollPower}%` : (i18n.lang === 'es' ? 'Lanzar' : 'Roll')}</button>
                        <button
                            class="btn-bank"
                            ?disabled=${turnPts <= 0}
                            @click=${() => this._emit('bank')}
                        >🏦 ${i18n.lang === 'es' ? 'Plantarse' : 'Bank'} (+${turnPts})</button>
                    </div>
                    ${this._rollPower > 0 ? html`
                        <div class="power-track">
                            <div class="power-fill" style="width:${this._rollPower}%;"></div>
                        </div>
                    ` : ''}
                </div>
            ` : html`
                <div class="msg" style="color:#94a3b8;">${i18n.lang === 'es' ? 'Turno de' : 'Turn:'} ${seats[st.turn]?.name || '...'}</div>
            `}

            ${(() => {
                const psych = this._getPsychFeedback(st);
                if (!psych) return '';
                return html`
                    <div class="psych-banner ${psych.type}">
                        <div class="psych-title">${psych.title}</div>
                        <div class="psych-sub">${psych.sub}</div>
                    </div>
                `;
            })()}
        `;
    }
}

customElements.define('ambicioso-table', AmbiciosoTable);
