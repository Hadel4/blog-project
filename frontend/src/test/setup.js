import "@testing-library/jest-dom";

const localStorageMock = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
};

Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
});
