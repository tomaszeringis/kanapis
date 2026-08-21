export type ModelLoaderOptions = {
  root: HTMLElement;
};

export class ModelLoader {
  constructor(_options: ModelLoaderOptions) {
    // Phase 1: no-op. options reserved for future GLB loading.
  }

  async load(modelId: string): Promise<void> {
    // Phase 1: placeholder only.
    // Phase 2+ will resolve modelId to a GLB asset path and load via GLTFLoader.
    console.log(`[ModelLoader] load(${modelId}) — placeholder`);
  }

  dispose(): void {
    // Phase 1: nothing to dispose.
  }
}
