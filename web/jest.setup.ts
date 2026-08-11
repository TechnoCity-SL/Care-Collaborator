import '@testing-library/jest-dom';

// jsdom has no IntersectionObserver implementation; components that use it
// (e.g. scroll-triggered infinite loading) need this stub to render in tests.
class IntersectionObserverStub implements IntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin: string = '';
  readonly thresholds: ReadonlyArray<number> = [];
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
  takeRecords = jest.fn(() => []);
}

global.IntersectionObserver = IntersectionObserverStub as unknown as typeof IntersectionObserver;
