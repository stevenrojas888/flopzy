import { LitElement, html, css } from './lit.min.js';
import { sound } from './sound.js';
import { i18n } from './i18n.js';

export class GuayabitaTable extends LitElement {
    static properties = {
        gameState: { type: Object },
        viewerSeat: { type: Number },
        currency: { type: String },
        betAmount: { type: Number }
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
            padding: 5px 8px;
            font-size: 0.72rem;
            text-align: center;
        }

        .p-chip.active {
            border-color: #fbbf24;
            box-shadow: 0 0 12px rgba(251, 191, 36, 0.35);
        }

        .felt {
            background: radial-gradient(circle, #0f5132 0%, #063b23 75%, #042817 100%);
            border: 4px solid #3f2e21;
            border-radius: 28px;
            padding: 20px 16px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
            box-shadow: inset 0 0 28px rgba(0, 0, 0, 0.6);
        }

        .pot-badge {
            background: rgba(0, 0, 0, 0.55);
            border: 1px solid rgba(251, 191, 36, 0.5);
            color: #fde68a;
            padding: 5px 14px;
            border-radius: 999px;
            font-size: 0.9rem;
            font-weight: 800;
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

        .btn-roll { background: linear-gradient(180deg, #10b981, #047857); box-shadow: 0 4px 0 #064e3b; touch-action: none; user-select: none; -webkit-user-select: none; }
        .btn-allin { background: linear-gradient(180deg, #dc2626, #991b1b); box-shadow: 0 4px 0 #7f1d1d; }
        .btn-bet { background: linear-gradient(180deg, #f59e0b, #b45309); box-shadow: 0 4px 0 #78350f; }

        input[type="number"] {
            width: 100%;
            padding: 10px;
            border-radius: 10px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            background: #0f172a;
            color: #fff;
            font-size: 0.95rem;
            box-sizing: border-box;
        }
    `;

    constructor() {
        super();
        this.gameState = null;
        this.viewerSeat = 0;
        this.currency = 'COP';
        this.betAmount = 100;
        this._initialDie = Math.floor(Math.random() * 6) + 1;
        this._rollPower = 0;
        this._bouncing = false;
    }

    updated(changed) {
        if (changed.has('gameState') && this.gameState) {
            if (this.gameState.phase === 'roll_first') {
                this.betAmount = this.gameState.min_bet || this.gameState.base_bet || 100;
            }
        }
    }

    _emit(action, amount = 0) {
        if (action === 'roll') sound.dice();
        else if (action === 'bet') { sound.chips(); sound.dice(); }
        else sound.check();

        this.dispatchEvent(new CustomEvent('guayabita-action', {
            detail: { action, amount },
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
        if (this.gameState?.phase === 'decide_bet') {
            this._emit('bet', this.betAmount);
        } else {
            this._emit('roll');
        }
    }

    _dieTransform(val) {
        const key = `${val}-${this.gameState?.last_message || ''}`;
        if (val >= 1 && val <= 6 && key !== this._lastDieKey) {
            this._lastDieKey = key;
            const turns = this._pendingPower ? Math.max(1, Math.round((this._pendingPower / 100) * 4)) : 2;
            this._pendingPower = 0;
            this._accumulatedSpin = (this._accumulatedSpin || 0) + turns * 360;
            this._bouncing = true;
            setTimeout(() => { this._bouncing = false; this.requestUpdate(); }, 850);
        }
        const spin = this._accumulatedSpin || 0;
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
        let out = msg
            .replace(' Pozo vacío — ¡todos pusieron base!', " Empty pot — everyone ante'd up!")
            .replace(/^(.+?) sacó (\d+) y pagó al pozo\./, '$1 rolled $2 and paid into the pot.')
            .replace(/^(.+?) sacó (\d+)\./, '$1 rolled $2.')
            .replace(/^(.+?) pasó\./, '$1 passed.')
            .replace(/^(.+?) sacó (\d+) \(> (\d+)\) y GANÓ (\d+)!/, '$1 rolled $2 (> $3) and WON $4!')
            .replace(/^(.+?) sacó (\d+) \(<= (\d+)\) y PERDIÓ (\d+)\./, '$1 rolled $2 (<= $3) and LOST $4.');
        return out;
    }

    render() {
        if (!this.gameState) return html``;
        const st = this.gameState;
        const seats = st.seats || [];
        const me = seats[this.viewerSeat];
        const isMyTurn = st.turn === this.viewerSeat;
        const shownDie = st.second_roll ?? st.first_roll ?? st.initial_die ?? this._initialDie;

        return html`
            <div class="players-bar">
                ${seats.map((s, idx) => html`
                    <div class="p-chip ${st.turn === idx ? 'active' : ''}">
                        <div style="font-weight:700;">${s.name}</div>
                        <div style="color:#34d399;">${i18n.formatCurrency(s.chips, this.currency)}</div>
                    </div>
                `)}
            </div>

            <div class="felt">
                <div class="pot-badge">${i18n.lang === 'es' ? 'BOTE' : 'POT'}: ${i18n.formatCurrency(st.pot || 0, this.currency)}</div>
                <div class="die-scene ${this._bouncing ? 'bouncing' : ''}">
                    <div class="die-cube" style=${this._dieTransform(shownDie)}>
                        ${[1, 2, 3, 4, 5, 6].map((n) => html`
                            <div class="die-face f${n}">${this._renderPips(n)}</div>
                        `)}
                    </div>
                </div>
                <div class="msg">${this._formatLastMessage(st.last_message)}</div>
            </div>

            ${isMyTurn ? html`
                <div class="msg" style="color:#fbbf24;font-weight:700;">${i18n.lang === 'es' ? 'Tu turno' : 'Your turn'}</div>
                <div class="controls">
                    ${st.phase === 'roll_first'
                        ? html`
                            <button
                                class="btn-roll"
                                @pointerdown=${() => this._startCharge()}
                                @pointerup=${() => this._releaseCharge()}
                                @pointercancel=${() => this._releaseCharge()}
                                @pointerleave=${() => { if (this._chargeTimer) this._releaseCharge(); }}
                            >🎲 ${this._rollPower > 0 ? `${i18n.lang === 'es' ? 'Fuerza' : 'Power'} ${this._rollPower}%` : (i18n.lang === 'es' ? 'Lanzar Dado' : 'Roll Die')}</button>
                            ${this._rollPower > 0 ? html`
                                <div class="power-track">
                                    <div class="power-fill" style="width:${this._rollPower}%;"></div>
                                </div>
                            ` : ''}
                        `
                        : html`
                            <input
                                type="number"
                                min=${st.min_bet || st.base_bet || 10}
                                max=${Math.min(me?.chips || 0, st.pot || 0)}
                                .value=${String(this.betAmount)}
                                @input=${(e) => { this.betAmount = Number(e.target.value); }}
                            />
                            <div class="btn-row">
                                <button class="btn-allin" @click=${() => {
                                    this.betAmount = Math.min(me?.chips || 0, st.pot || 0);
                                    this.requestUpdate();
                                }}>All-In</button>
                                <button
                                    class="btn-roll"
                                    @pointerdown=${() => this._startCharge()}
                                    @pointerup=${() => this._releaseCharge()}
                                    @pointercancel=${() => this._releaseCharge()}
                                    @pointerleave=${() => { if (this._chargeTimer) this._releaseCharge(); }}
                                >🎲 ${this._rollPower > 0 ? `${i18n.lang === 'es' ? 'Fuerza' : 'Power'} ${this._rollPower}%` : (i18n.lang === 'es' ? 'Lanzar Dado' : 'Roll Die')}</button>
                            </div>
                            ${this._rollPower > 0 ? html`
                                <div class="power-track">
                                    <div class="power-fill" style="width:${this._rollPower}%;"></div>
                                </div>
                            ` : ''}
                        `}
                </div>
            ` : html`<div class="msg" style="color:#94a3b8;">${i18n.lang === 'es' ? 'Turno de' : 'Turn:'} ${seats[st.turn]?.name || '...'}</div>`}
        `;
    }
}

customElements.define('guayabita-table', GuayabitaTable);
