import { Configurator } from '../core/configurator';
import { Product } from '../core/product';
import { Configuration, DEFAULT_CONFIGURATION } from '../core/configuration';

export type ConfiguratorElement = {
  configurator: Configurator | null;
};

const VALID_ATTRIBUTES = [
  'product-id',
  'model-id',
  'display-name',
  'config',
  'options',
] as const;

type AttributeName = (typeof VALID_ATTRIBUTES)[number];

export class KanapisConfiguratorElement extends HTMLElement {
  static get observedAttributes(): string[] {
    return [...VALID_ATTRIBUTES];
  }

  private shadow: ShadowRoot;
  private configurator: Configurator | null = null;
  private product: Product | null = null;
  private configuration: Configuration = { ...DEFAULT_CONFIGURATION };
  private options: Record<string, unknown> = {};
  private container: HTMLDivElement;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = `
      :host {
        display: block;
        width: 100%;
        height: 100%;
        contain: content;
      }
      .container {
        width: 100%;
        height: 100%;
      }
    `;
    this.shadow.appendChild(style);

    this.container = document.createElement('div');
    this.container.className = 'container';
    this.shadow.appendChild(this.container);
  }

  connectedCallback(): void {
    if (this.configurator) {
      return;
    }

    const product = this.readProduct();
    if (!product) {
      this.dispatchConfiguratorError('Missing required product-id or model-id attribute', true);
      return;
    }

    this.product = product;
    this.configuration = { ...this.configuration, ...parseConfig(this.getAttribute('config') || '') };

    this.configurator = new Configurator({
      root: this.container,
      product,
      configuration: this.configuration,
    });

    this.attachListeners();
    this.configurator.initialize().catch((error) => {
      this.dispatchConfiguratorError(error instanceof Error ? error.message : String(error), true);
    });
  }

  attributeChangedCallback(name: AttributeName, _oldValue: string | null, newValue: string | null): void {
    if (!this.configurator || !this.product) {
      return;
    }

    switch (name) {
      case 'product-id':
      case 'model-id':
      case 'display-name': {
        const product = this.readProduct();
        if (product) {
          this.product = product;
          this.configurator.destroy();
          this.configurator = new Configurator({
            root: this.container,
            product,
            configuration: this.configuration,
          });
          this.attachListeners();
          this.configurator.initialize().catch((error) => {
            this.dispatchConfiguratorError(error instanceof Error ? error.message : String(error), true);
          });
        }
        break;
      }
      case 'config': {
        const parsed = parseConfig(newValue || '');
        this.configuration = { ...this.configuration, ...parsed };
        this.configurator.setConfiguration(this.configuration);
        break;
      }
      case 'options': {
        const parsed = parseOptions(newValue || '');
        this.options = { ...this.options, ...parsed };
        break;
      }
    }
  }

  private attachListeners(): void {
    this.configurator?.onModelLoaded((detail) => {
      this.dispatchEvent(
        new CustomEvent('modelLoaded', {
          detail,
          bubbles: true,
          composed: true,
        }),
      );
    });

    this.configurator?.onConfigurationChanged((detail) => {
      this.dispatchEvent(
        new CustomEvent('configurationChanged', {
          detail,
          bubbles: true,
          composed: true,
        }),
      );
    });

    this.configurator?.onConfiguratorError((detail) => {
      this.dispatchEvent(
        new CustomEvent('configuratorError', {
          detail,
          bubbles: true,
          composed: true,
        }),
      );
    });
  }

  disconnectedCallback(): void {
    this.configurator?.destroy();
    this.configurator = null;
  }

  private readProduct(): Product | null {
    const productId = this.getAttribute('product-id');
    const modelId = this.getAttribute('model-id');
    const displayName = this.getAttribute('display-name');

    if (!productId || !modelId) {
      return null;
    }

    return {
      productId,
      modelId,
      displayName: displayName || productId,
    };
  }

  private dispatchConfiguratorError(message: string, recoverable: boolean): void {
    this.dispatchEvent(
      new CustomEvent('configuratorError', {
        detail: { message, recoverable },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

function parseConfig(raw: string): Partial<Configuration> {
  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }

    const result: Partial<Configuration> = {};
    if (typeof parsed.width === 'number') {
      result.width = parsed.width;
    }
    if (typeof parsed.depth === 'number') {
      result.depth = parsed.depth;
    }
    if (typeof parsed.height === 'number') {
      result.height = parsed.height;
    }
    return result;
  } catch {
    return {};
  }
}

function parseOptions(raw: string): Record<string, unknown> {
  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, unknown>;
  } catch {
    return {};
  }
}

if (!customElements.get('kanapis-configurator')) {
  customElements.define('kanapis-configurator', KanapisConfiguratorElement);
}
