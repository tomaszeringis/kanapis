import { EventEmitter } from './events';
import { Product } from './product';
import { Configuration, DEFAULT_CONFIGURATION } from './configuration';
import { Viewer } from '../viewer/viewer';

export type ConfiguratorOptions = {
  root: HTMLElement;
  product: Product;
  configuration?: Partial<Configuration>;
};

export type ConfiguratorApi = {
  getConfiguration(): Configuration;
  setConfiguration(config: Partial<Configuration>): void;
  destroy(): void;
};

export class Configurator extends EventEmitter implements ConfiguratorApi {
  private root: HTMLElement;
  private product: Product;
  private configuration: Configuration;
  private viewer: Viewer | null = null;
  private initialized = false;

  constructor(options: ConfiguratorOptions) {
    super();
    this.root = options.root;
    this.product = options.product;
    this.configuration = { ...DEFAULT_CONFIGURATION, ...options.configuration };
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    this.viewer = new Viewer({
      root: this.root,
      product: this.product,
    });

    await this.viewer.initialize();

    this.initialized = true;
    this.emitModelLoaded({
      productId: this.product.productId,
      modelId: this.product.modelId,
    });
  }

  getConfiguration(): Configuration {
    return { ...this.configuration };
  }

  setConfiguration(config: Partial<Configuration>): void {
    this.configuration = { ...this.configuration, ...config };

    this.emitConfigurationChanged({
      productId: this.product.productId,
      configuration: this.getConfiguration(),
    });
  }

  destroy(): void {
    this.viewer?.dispose();
    this.viewer = null;
    this.initialized = false;
    this.removeAllListeners();
  }
}
