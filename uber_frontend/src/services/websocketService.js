import { WEBSOCKET_URL } from '../utils/config';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.callbacks = {
      ride_update: [],
      new_ride_request: [],
      driver_location: [],
    };
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectTimeout = null;
    this.token = null; // Store token for reconnections
  }

  connect(token) {
    if (token) this.token = token;
    
    if (!this.socket || this.socket.readyState === WebSocket.CLOSED) {
      const wsUrlWithToken = `${WEBSOCKET_URL}?token=${this.token}`;
      console.log(`[WS] Connecting to ${WEBSOCKET_URL}`);
      this.socket = new WebSocket(wsUrlWithToken);

      this.socket.onopen = () => {
        console.log('[WS] Connected to WebSocket');
        this.reconnectAttempts = 0; // Reset attempts on successful connection
      };

      this.socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          const type = payload.type || payload.event;
          
          console.log('[WS] Message Received:', type, payload.data || payload);

          if (type === 'ride_request' || type === 'NEW_RIDE_REQUEST') {
             this.callbacks.new_ride_request.forEach(cb => cb(payload.data || payload));
          } else if (type === 'ride_accepted' || type === 'ride_started' || type === 'ride_completed' || type === 'RIDE_STATUS_UPDATE' || type === 'ride_update') {
             this.callbacks.ride_update.forEach(cb => cb(payload.data || payload));
          } else if (type === 'driver_location_update' || type === 'DRIVER_LOCATION_UPDATE') {
             this.callbacks.driver_location.forEach(cb => cb(payload.data || payload));
          }
        } catch (e) {
          console.log('[WS] Received raw message:', event.data);
        }
      };

      this.socket.onclose = (e) => {
        console.log('[WS] Disconnected from WebSocket', e.code, e.reason);
        this.socket = null;
        this.attemptReconnect();
      };

      this.socket.onerror = (error) => {
        console.error('[WS] Error:', error.message);
      };
    }
  }

  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts && this.token) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000); // Exponential backoff up to 10s
      console.log(`[WS] Attempting to reconnect in ${delay}ms (Attempt ${this.reconnectAttempts} of ${this.maxReconnectAttempts})...`);
      
      if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
      
      this.reconnectTimeout = setTimeout(() => {
        this.connect(this.token);
      }, delay);
    } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('[WS] Max reconnect attempts reached. Please restart the app or check your internet.');
    }
  }

  disconnect() {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.token = null;
    if (this.socket) {
      // setting onclose to null prevents auto-reconnect when explicitly disconnecting
      this.socket.onclose = null;
      this.socket.close();
      this.socket = null;
      console.log('[WS] Disconnected explicitly');
    }
  }

  onRideUpdate(callback) {
    if (typeof callback === 'function') {
      this.callbacks.ride_update.push(callback);
    }
  }

  offRideUpdate(callback) {
    if (callback) {
      this.callbacks.ride_update = this.callbacks.ride_update.filter(cb => cb !== callback);
    } else {
      this.callbacks.ride_update = [];
    }
  }

  onNewRideRequest(callback) {
    if (typeof callback === 'function') {
      this.callbacks.new_ride_request.push(callback);
    }
  }

  offNewRideRequest(callback) {
    if (callback) {
      this.callbacks.new_ride_request = this.callbacks.new_ride_request.filter(cb => cb !== callback);
    } else {
      this.callbacks.new_ride_request = [];
    }
  }

  onDriverLocationUpdate(callback) {
    if (typeof callback === 'function') {
      this.callbacks.driver_location.push(callback);
    }
  }

  offDriverLocationUpdate(callback) {
    if (callback) {
      this.callbacks.driver_location = this.callbacks.driver_location.filter(cb => cb !== callback);
    } else {
      this.callbacks.driver_location = [];
    }
  }

  emitDriverLocation(lat, lng) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ event: 'driver_location', data: { latitude: lat, longitude: lng } }));
    }
  }
}

const websocketService = new WebSocketService();
export default websocketService;
