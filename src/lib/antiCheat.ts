export interface AntiCheatTelemetry {
  tabSwitchCount: number;
  pasteCount: number;
  totalPastedChars: number;
  devtoolsDetected: boolean;
  pasteHistory: Array<{ timestamp: number; length: number }>;
}

export class AntiCheatSentinel {
  private tabSwitchCount = 0;
  private pasteCount = 0;
  private totalPastedChars = 0;
  private devtoolsDetected = false;
  private pasteHistory: Array<{ timestamp: number; length: number }> = [];
  private isListening = false;
  private lastCodeLength = 0;

  constructor() {
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    this.handleWindowBlur = this.handleWindowBlur.bind(this);
  }

  public start(initialCodeLength = 0) {
    if (typeof window === "undefined" || this.isListening) return;
    this.isListening = true;
    this.lastCodeLength = initialCodeLength;

    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    window.addEventListener("blur", this.handleWindowBlur);
    this.checkDevtools();
  }

  public stop() {
    if (typeof window === "undefined" || !this.isListening) return;
    this.isListening = false;

    document.removeEventListener("visibilitychange", this.handleVisibilityChange);
    window.removeEventListener("blur", this.handleWindowBlur);
  }

  private handleVisibilityChange() {
    if (document.visibilityState === "hidden") {
      this.tabSwitchCount++;
    }
  }

  private handleWindowBlur() {
    this.tabSwitchCount++;
  }

  private checkDevtools() {
    if (typeof window === "undefined") return;
    const threshold = 160;
    const widthThreshold = window.outerWidth - window.innerWidth > threshold;
    const heightThreshold = window.outerHeight - window.innerHeight > threshold;
    if (widthThreshold || heightThreshold) {
      this.devtoolsDetected = true;
    }
  }

  public recordContentChange(newCode: string) {
    const newLen = newCode.length;
    const delta = newLen - this.lastCodeLength;

    // If more than 35 characters were inserted in a single stroke, register paste event
    if (delta > 35) {
      this.pasteCount++;
      this.totalPastedChars += delta;
      this.pasteHistory.push({
        timestamp: Date.now(),
        length: delta,
      });
    }

    this.lastCodeLength = newLen;
  }

  public getTelemetry(): AntiCheatTelemetry {
    this.checkDevtools();
    return {
      tabSwitchCount: this.tabSwitchCount,
      pasteCount: this.pasteCount,
      totalPastedChars: this.totalPastedChars,
      devtoolsDetected: this.devtoolsDetected,
      pasteHistory: [...this.pasteHistory],
    };
  }
}
