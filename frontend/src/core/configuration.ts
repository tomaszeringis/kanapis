export type Configuration = {
  width: number;
  depth: number;
  height: number;
};

export const DEFAULT_CONFIGURATION: Readonly<Configuration> = {
  width: 5000,
  depth: 4000,
  height: 2500,
};
