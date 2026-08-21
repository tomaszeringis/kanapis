export type ConfiguratorEventMap = {
  modelLoaded: { productId: string; modelId: string };
  configurationChanged: { productId: string; configuration: Record<string, unknown> };
  configuratorError: { message: string; recoverable: boolean };
};

export type EventType = keyof ConfiguratorEventMap;

export type EventDetail<T extends EventType> = ConfiguratorEventMap[T];

export class EventEmitter {
  private modelLoadedListeners: Set<(detail: { productId: string; modelId: string }) => void> = new Set();
  private configurationChangedListeners: Set<(detail: { productId: string; configuration: Record<string, unknown> }) => void> = new Set();
  private configuratorErrorListeners: Set<(detail: { message: string; recoverable: boolean }) => void> = new Set();

  onModelLoaded(listener: (detail: { productId: string; modelId: string }) => void): void {
    this.modelLoadedListeners.add(listener);
  }

  offModelLoaded(listener: (detail: { productId: string; modelId: string }) => void): void {
    this.modelLoadedListeners.delete(listener);
  }

  onConfigurationChanged(listener: (detail: { productId: string; configuration: Record<string, unknown> }) => void): void {
    this.configurationChangedListeners.add(listener);
  }

  offConfigurationChanged(listener: (detail: { productId: string; configuration: Record<string, unknown> }) => void): void {
    this.configurationChangedListeners.delete(listener);
  }

  onConfiguratorError(listener: (detail: { message: string; recoverable: boolean }) => void): void {
    this.configuratorErrorListeners.add(listener);
  }

  offConfiguratorError(listener: (detail: { message: string; recoverable: boolean }) => void): void {
    this.configuratorErrorListeners.delete(listener);
  }

  protected emitModelLoaded(detail: { productId: string; modelId: string }): void {
    this.modelLoadedListeners.forEach((listener) => {
      try {
        listener(detail);
      } catch (error) {
        console.error('Error in modelLoaded listener:', error);
      }
    });
  }

  protected emitConfigurationChanged(detail: { productId: string; configuration: Record<string, unknown> }): void {
    this.configurationChangedListeners.forEach((listener) => {
      try {
        listener(detail);
      } catch (error) {
        console.error('Error in configurationChanged listener:', error);
      }
    });
  }

  protected emitConfiguratorError(detail: { message: string; recoverable: boolean }): void {
    this.configuratorErrorListeners.forEach((listener) => {
      try {
        listener(detail);
      } catch (error) {
        console.error('Error in configuratorError listener:', error);
      }
    });
  }

  removeAllListeners(): void {
    this.modelLoadedListeners.clear();
    this.configurationChangedListeners.clear();
    this.configuratorErrorListeners.clear();
  }
}
