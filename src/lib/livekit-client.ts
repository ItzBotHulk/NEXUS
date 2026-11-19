export enum RoomEvent {
  Connected = "connected",
  Disconnected = "disconnected",
  Reconnecting = "reconnecting",
  Reconnected = "reconnected",
  TrackSubscribed = "trackSubscribed",
  TrackUnsubscribed = "trackUnsubscribed",
  ActiveSpeakersChanged = "activeSpeakersChanged",
}

export namespace Track {
  export enum Kind {
    Audio = "audio",
    Video = "video",
  }
}

export class Room {
  localParticipant?: {
    setMicrophoneEnabled: (enabled: boolean) => Promise<void>;
  };

  constructor(options?: any) {
    this.localParticipant = {
      setMicrophoneEnabled: async () => {},
    };
  }

  async connect(url: string, token: string): Promise<void> {
    // When LiveKit server credentials are placeholder, throw so VoiceProvider
    // gracefully falls back to Socket.io voice signaling as designed
    throw new Error("LiveKit SFU unreachable. Operating on Socket.io signaling.");
  }

  disconnect(): void {}

  on(event: string, handler: (...args: any[]) => void): this {
    return this;
  }
}
