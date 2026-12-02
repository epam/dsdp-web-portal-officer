// plotly.js dist bundles ship without type declarations; only the API used by the portal is declared.
declare module 'plotly.js-basic-dist-min' {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  interface PlotlyStatic {
    newPlot(element: HTMLElement, data: any[], layout?: any, config?: any): Promise<any>;
    relayout(element: HTMLElement, update: any): Promise<any>;
    purge(element: HTMLElement): void;
    register(modules: any): void;
    Plots: { resize(element: HTMLElement): Promise<any> };
  }
  const Plotly: PlotlyStatic;
  export default Plotly;
  /* eslint-enable @typescript-eslint/no-explicit-any */
}

declare module 'plotly.js-locales/*' {
  const locale: {
    moduleType: 'locale',
    name: string,
    dictionary: Record<string, string>,
    format: Record<string, unknown>,
  };
  export default locale;
}
