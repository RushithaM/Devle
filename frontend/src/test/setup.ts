import "@testing-library/jest-dom/vitest";

// jsdom has no modal dialogs, so give it just enough to open and close one.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
  this.open = false;
  this.dispatchEvent(new Event("close"));
};

// jsdom has no media queries either; asking for reduced motion also keeps canvas effects out of tests.
window.matchMedia ??= (query: string) =>
  ({ matches: query.includes("reduced-motion"), media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList;
