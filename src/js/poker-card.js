import { LitElement, html, css } from './lit.min.js';

const SUIT_SYMBOLS = {
    S: '♠',
    H: '♥',
    D: '♦',
    C: '♣'
};

export class PokerCard extends LitElement {
    static properties = {
        rank: { type: String },
        suit: { type: String },
        facedown: { type: Boolean },
        size: { type: String },
        highlight: { type: Boolean },
        delay: { type: Number },
        from: { type: String },
        hand: { type: Number }
    };

    static styles = css`
        :host {
            display: inline-block;
            user-select: none;
            perspective: 700px;
        }

        @keyframes dealIn {
            0% {
                opacity: 0;
                transform: translateY(-200px) scale(0.35) rotateY(180deg);
            }
            55% {
                opacity: 1;
                transform: translateY(0) scale(1.03) rotateY(90deg);
            }
            100% {
                opacity: 1;
                transform: translateY(0) scale(1) rotateY(0deg);
            }
        }

        @keyframes dealFromBottom {
            0% {
                opacity: 0;
                transform: translateY(180px) scale(0.35) rotateY(180deg);
            }
            65% {
                opacity: 1;
                transform: translateY(0) scale(1.04) rotateY(20deg);
            }
            100% {
                opacity: 1;
                transform: translateY(0) scale(1) rotateY(0deg);
            }
        }

        .card {
            width: 54px;
            height: 76px;
            border-radius: 8px;
            position: relative;
            font-family: system-ui, -apple-system, sans-serif;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.45);
            transition: transform 0.2s ease, box-shadow 0.2s ease;
            animation: dealIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .card.from-bottom {
            animation-name: dealFromBottom;
        }

        .card.fit {
            width: 100%;
            height: auto;
            aspect-ratio: 54 / 76;
            border-radius: 7px;
        }

        .card.xs {
            width: 26px;
            height: 38px;
            border-radius: 4px;
        }

        .card.sm {
            width: 38px;
            height: 54px;
            border-radius: 6px;
        }

        .card.lg {
            width: 68px;
            height: 96px;
            border-radius: 10px;
        }

        .card.highlight {
            box-shadow: 0 0 14px rgba(251, 191, 36, 0.75), 0 4px 10px rgba(0, 0, 0, 0.5);
            transform: translateY(-4px);
        }

        .front {
            width: 100%;
            height: 100%;
            background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
            border: 1px solid #cbd5e1;
            border-radius: inherit;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 4px 5px;
            box-sizing: border-box;
        }

        .front.suit-S { color: #0284c7; }
        .front.suit-H { color: #dc2626; }
        .front.suit-D { color: #e11d48; }
        .front.suit-C { color: #059669; }

        .corner {
            display: flex;
            flex-direction: column;
            align-items: center;
            line-height: 1;
            font-weight: 800;
            font-size: 0.78rem;
        }

        .card.fit .corner {
            font-size: 0.56rem;
        }

        .card.xs .corner {
            font-size: 0.48rem;
        }

        .card.sm .corner {
            font-size: 0.62rem;
        }

        .card.lg .corner {
            font-size: 0.95rem;
        }

        .corner.bottom {
            transform: none;
        }

        .center-suit {
            position: absolute;
            inset: 0;
            display: grid;
            place-items: center;
            font-size: 1.5rem;
            pointer-events: none;
        }

        .card.fit .center-suit {
            font-size: 0.95rem;
        }

        .card.xs .center-suit {
            font-size: 0.78rem;
        }

        .card.sm .center-suit {
            font-size: 1.05rem;
        }

        .card.lg .center-suit {
            font-size: 2rem;
        }

        .back {
            width: 100%;
            height: 100%;
            border-radius: inherit;
            background:
                repeating-linear-gradient(
                    45deg,
                    rgba(16, 185, 129, 0.22) 0px,
                    rgba(16, 185, 129, 0.22) 4px,
                    transparent 4px,
                    transparent 8px
                ),
                linear-gradient(180deg, #0f2922 0%, #071713 100%);
            border: 2px solid #e2e8f0;
            box-sizing: border-box;
            display: grid;
            place-items: center;
        }

        .back::after {
            content: '♠';
            font-size: 1.1rem;
            color: rgba(251, 191, 36, 0.65);
        }

        .card.sm .back::after {
            font-size: 0.8rem;
        }
    `;

    constructor() {
        super();
        this.rank = 'A';
        this.suit = 'S';
        this.facedown = false;
        this.size = 'md';
        this.highlight = false;
        this.delay = 0;
        this.from = 'top';
        this.hand = 0;
    }

    updated(changedProps) {
        if (changedProps.has('hand') || changedProps.has('rank') || changedProps.has('suit') || changedProps.has('facedown')) {
            const cardEl = this.renderRoot?.querySelector('.card');
            if (cardEl) {
                cardEl.style.animationName = 'none';
                void cardEl.offsetWidth;
                cardEl.style.animationName = '';
            }
        }
    }

    render() {
        const sizeClass = this.size || 'md';
        const hlClass = this.highlight ? 'highlight' : '';
        const fromClass = this.from === 'bottom' ? 'from-bottom' : '';
        const delayStyle = this.delay ? `animation-delay: ${this.delay}ms;` : '';

        if (this.facedown) {
            return html`<div class="card ${sizeClass} ${hlClass} ${fromClass}" style=${delayStyle}><div class="back"></div></div>`;
        }

        const symbol = SUIT_SYMBOLS[this.suit] || '♠';
        const suitClass = `suit-${this.suit || 'S'}`;

        return html`
            <div class="card ${sizeClass} ${hlClass} ${fromClass}" style=${delayStyle}>
                <div class="front ${suitClass}">
                    <div class="corner">
                        <span>${this.rank}</span>
                    </div>
                    <div class="center-suit">${symbol}</div>
                    <div class="corner bottom">
                        <span>${this.rank}</span>
                    </div>
                </div>
            </div>
        `;
    }
}

customElements.define('poker-card', PokerCard);
