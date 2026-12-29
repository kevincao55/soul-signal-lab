// =========================================================================
// Zero-Config Dual-Layer Real-Time Multi-Phone Room Sync
// - Layer 1: BroadcastChannel (0ms instant sync across browser tabs on same Mac/PC)
// - Layer 2: Public HTTPS SSE + POST Relay (ntfy.sh) for REAL cross-phone
//            multiplayer over 5G/WiFi at a bar table with zero server setup!
// =========================================================================

export function createRoomCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export class RealtimeRoomClient {
  constructor(roomCode, clientId, onMessage, onStatus) {
    this.roomCode = String(roomCode).toUpperCase();
    this.clientId = clientId;
    this.onMessage = onMessage;
    this.onStatus = onStatus;
    this.topic = `jieyun_live_v1_${this.roomCode}`;
    this.seenIds = new Set();
    this.bc = null;
    this.es = null;
    this.closed = false;
  }

  connect() {
    // 1. Instant local BroadcastChannel (great for multi-tab desktop testing)
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        this.bc = new BroadcastChannel(this.topic);
        this.bc.onmessage = (ev) => {
          this._handleIncoming(ev.data);
        };
      }
    } catch {
      // ignore
    }

    // 2. Cross-phone HTTPS SSE stream via public ntfy.sh relay
    try {
      const sseUrl = `https://ntfy.sh/${this.topic}/sse`;
      this.es = new EventSource(sseUrl);
      this.es.onopen = () => {
        this.onStatus?.('online');
      };
      this.es.onmessage = (ev) => {
        try {
          const outer = JSON.parse(ev.data);
          if (outer?.event === 'message' && outer.message) {
            const payload = JSON.parse(outer.message);
            this._handleIncoming(payload);
          }
        } catch {
          // ignore malformed keepalives
        }
      };
      this.es.onerror = () => {
        this.onStatus?.('local_only');
      };
    } catch {
      this.onStatus?.('local_only');
    }
  }

  _handleIncoming(msg) {
    if (!msg || !msg.msgId || this.seenIds.has(msg.msgId)) return;
    this.seenIds.add(msg.msgId);
    if (this.seenIds.size > 400) {
      const first = this.seenIds.values().next().value;
      this.seenIds.delete(first);
    }
    if (msg.senderId === this.clientId) return;
    this.onMessage?.(msg);
  }

  async send(type, data = {}) {
    if (this.closed) return;
    const packet = {
      msgId: `${this.clientId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      senderId: this.clientId,
      ts: Date.now(),
      type,
      data,
    };
    this.seenIds.add(packet.msgId);

    // Local tabs receive immediately
    try {
      this.bc?.postMessage(packet);
    } catch {
      // ignore
    }

    // Remote phones receive over HTTPS relay
    try {
      await fetch(`https://ntfy.sh/${this.topic}`, {
        method: 'POST',
        body: JSON.stringify(packet),
      });
    } catch {
      // silent fallback when offline
    }
  }

  close() {
    this.closed = true;
    try {
      this.bc?.close();
    } catch {
      // ignore
    }
    try {
      this.es?.close();
    } catch {
      // ignore
    }
  }
}
