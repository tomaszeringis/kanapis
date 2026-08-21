import './styles.css';
import './wix/custom-element';
import { Configurator } from './core/configurator';
import { Product } from './core/product';
import { Configuration } from './core/configuration';

const appEl = document.getElementById('app');

if (appEl) {
  const statusEl = document.getElementById('status');
  const backendStatusEl = document.getElementById('backend-status');

  const product: Product = {
    productId: 'test-product',
    modelId: 'test-model',
    displayName: 'Kanapis Test Product',
  };

  const config: Configuration = {
    width: 5000,
    depth: 4000,
    height: 2500,
  };

  const configurator = new Configurator({
    root: appEl,
    product,
    configuration: config,
  });

  configurator.initialize().then(() => {
    if (statusEl) {
      statusEl.textContent = '3D: READY';
    }
  });

  async function checkBackend() {
    try {
      const response = await fetch('/api/health');
      const data = (await response.json()) as { status: string; service: string };
      if (backendStatusEl) {
        backendStatusEl.textContent = `Backend: ${data.status.toUpperCase()} (${data.service})`;
      }
    } catch {
      if (backendStatusEl) {
        backendStatusEl.textContent = 'Backend: UNAVAILABLE';
      }
    }
  }

  checkBackend();
}
