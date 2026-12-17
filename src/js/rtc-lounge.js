const SIGNAL_BASE = 'https://pokermaster-signal-default-rtdb.firebaseio.com/rooms';
const ICE_CONFIG = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        {
            urls: 'turn:openrelay.metered.ca:80',
            username: 'openrelayproject',
            credential: 'openrelayproject'
        },
        {
            urls: 'turn:openrelay.metered.ca:443',
            username: 'openrelayproject',
            credential: 'openrelayproject'
        },
        {
            urls: 'turn:openrelay.metered.ca:443?transport=tcp',
            username: 'openrelayproject',
            credential: 'openrelayproject'
        }
    ]
};

function waitIceComplete(pc, timeoutMs = 4000) {
    return new Promise((resolve) => {
        if (pc.iceGatheringState === 'complete') {
            resolve();
            return;
        }
        const timer = setTimeout(resolve, timeoutMs);
        pc.addEventListener('icegatheringstatechange', () => {
            if (pc.iceGatheringState === 'complete') {
                clearTimeout(timer);
                resolve();
            }
        });
    });
}

export class RtcLounge {
    constructor() {
        this.role = null; // 'host' | 'guest'
        this.code = '';
        this.peers = new Map(); // guestId -> { pc, dc, name }
        this.hostPc = null;
        this.hostDc = null;
        this._pollTimer = null;
        this._seenGuests = new Set();
    }

    async createRoom(code, onMessage, onPeersChange) {
        this.close();
        this.role = 'host';
        this.code = code.toUpperCase();

        await fetch(`${SIGNAL_BASE}/${this.code}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ created: Date.now(), host: true })
        });

        this._pollTimer = setInterval(async () => {
            try {
                const res = await fetch(`${SIGNAL_BASE}/${this.code}/joins.json`);
                const joins = await res.json();
                if (!joins || typeof joins !== 'object') return;

                for (const [guestId, payload] of Object.entries(joins)) {
                    if (this._seenGuests.has(guestId) || !payload?.offer) continue;
                    this._seenGuests.add(guestId);
                    await this._acceptGuest(guestId, payload, onMessage, onPeersChange);
                }
            } catch (_) {
                // Ignore transient network errors during polling
            }
        }, 1500);
    }

    async _acceptGuest(guestId, payload, onMessage, onPeersChange) {
        const pc = new RTCPeerConnection(ICE_CONFIG);
        const peerInfo = { pc, dc: null, name: payload.name || guestId };
        this.peers.set(guestId, peerInfo);

        pc.ondatachannel = (ev) => {
            const dc = ev.channel;
            peerInfo.dc = dc;
            dc.onopen = () => {
                if (onPeersChange) onPeersChange(this.getConnectedPeers());
            };
            dc.onclose = () => {
                this.peers.delete(guestId);
                if (onPeersChange) onPeersChange(this.getConnectedPeers());
            };
            dc.onmessage = (msgEv) => {
                try {
                    const data = JSON.parse(msgEv.data);
                    if (onMessage) onMessage(guestId, data);
                } catch (_) {}
            };
        };

        await pc.setRemoteDescription(new RTCSessionDescription(payload.offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await waitIceComplete(pc);

        await fetch(`${SIGNAL_BASE}/${this.code}/answers/${guestId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pc.localDescription.toJSON())
        });
    }

    async joinRoom(code, playerName, onMessage, onStatusChange) {
        this.close();
        this.role = 'guest';
        this.code = code.toUpperCase();
        const guestId = 'g_' + Math.random().toString(36).slice(2, 8);

        const pc = new RTCPeerConnection(ICE_CONFIG);
        this.hostPc = pc;
        const dc = pc.createDataChannel('pokermaster');
        this.hostDc = dc;

        dc.onopen = () => {
            if (onStatusChange) onStatusChange('connected');
        };
        dc.onclose = () => {
            if (onStatusChange) onStatusChange('disconnected');
        };
        pc.oniceconnectionstatechange = () => {
            if (pc.iceConnectionState === 'failed' && onStatusChange) {
                onStatusChange('failed');
            }
        };
        dc.onmessage = (ev) => {
            try {
                const data = JSON.parse(ev.data);
                if (onMessage) onMessage(data);
            } catch (_) {}
        };

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await waitIceComplete(pc);

        await fetch(`${SIGNAL_BASE}/${this.code}/joins/${guestId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: playerName || 'Jugador',
                offer: pc.localDescription.toJSON()
            })
        });

        this._pollTimer = setInterval(async () => {
            try {
                const res = await fetch(`${SIGNAL_BASE}/${this.code}/answers/${guestId}.json`);
                const answer = await res.json();
                if (answer && answer.sdp) {
                    clearInterval(this._pollTimer);
                    this._pollTimer = null;
                    await pc.setRemoteDescription(new RTCSessionDescription(answer));
                }
            } catch (_) {}
        }, 1200);
    }

    getConnectedPeers() {
        const list = [];
        for (const [id, p] of this.peers.entries()) {
            if (p.dc && p.dc.readyState === 'open') {
                list.push({ id, name: p.name });
            }
        }
        return list;
    }

    broadcast(data) {
        const raw = JSON.stringify(data);
        for (const p of this.peers.values()) {
            if (p.dc && p.dc.readyState === 'open') {
                p.dc.send(raw);
            }
        }
    }

    sendToHost(data) {
        if (this.hostDc && this.hostDc.readyState === 'open') {
            this.hostDc.send(JSON.stringify(data));
        }
    }

    close() {
        if (this._pollTimer) {
            clearInterval(this._pollTimer);
            this._pollTimer = null;
        }
        for (const p of this.peers.values()) {
            try {
                if (p.dc) { p.dc.onopen = null; p.dc.onclose = null; p.dc.onmessage = null; p.dc.close(); }
            } catch (_) {}
            try {
                if (p.pc) { p.pc.oniceconnectionstatechange = null; p.pc.ondatachannel = null; p.pc.close(); }
            } catch (_) {}
        }
        this.peers.clear();
        this._seenGuests.clear();
        if (this.hostDc) {
            try {
                this.hostDc.onopen = null;
                this.hostDc.onclose = null;
                this.hostDc.onmessage = null;
                this.hostDc.close();
            } catch (_) {}
            this.hostDc = null;
        }
        if (this.hostPc) {
            try {
                this.hostPc.oniceconnectionstatechange = null;
                this.hostPc.close();
            } catch (_) {}
            this.hostPc = null;
        }
        this.role = null;
        this.code = '';
    }
}

export const rtcLounge = new RtcLounge();
