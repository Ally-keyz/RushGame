
export {} // keep this file a module

declare global {
  interface Window {
    api: {
      minimize: () => Promise<void>;
      toggleMaximize: () => Promise<void>;
      close: () => Promise<void>;
      isMaximized: () => Promise<boolean>;
      onMaximize: (cb: () => void) => void;
      onUnmaximize: (cb: () => void) => void;
      // add more methods/events you expose via preload.mjs if needed
    };
  }
}
