export {};

declare global {
  interface Navigator {
    modelContext?: {
      provideContext: (config: object) => void;
    };
  }
}
