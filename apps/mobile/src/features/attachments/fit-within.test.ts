import { ATTACHMENT_MAX_SIDE, fitWithin } from './fit-within';

describe('fitWithin', () => {
  it('leaves an image that already fits alone', () => {
    expect(fitWithin(1200, 800)).toBeNull();
    expect(fitWithin(ATTACHMENT_MAX_SIDE, 100)).toBeNull();
  });

  it('shrinks the longest side to the limit and keeps the shape', () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: 2048, height: 1536 });
    expect(fitWithin(3024, 4032)).toEqual({ width: 1536, height: 2048 });
  });
});
