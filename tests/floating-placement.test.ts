import { describe, expect, it } from 'vitest';
import { placeLayer } from '../src/utils/useFloatingLayer';
const viewport = {left:0,top:0,right:320,bottom:600,width:320,height:600};
describe('floating layer placement', () => {
  it('keeps a wide menu inside a narrow viewport', () => {
    const p = placeLayer({left:285,right:310,top:60,bottom:96,width:25,height:36}, viewport, 240, 160);
    expect(p.left).toBe(72);
    expect(p.top).toBe(102);
    expect(p.side).toBe('bottom');
  });
  it('flips above the trigger near the bottom', () => {
    const p = placeLayer({left:16,right:100,top:540,bottom:576,width:84,height:36}, viewport, 200, 220);
    expect(p.side).toBe('top');
    expect(p.top).toBe(314);
  });
  it('limits panel height when neither side has enough room', () => {
    const p = placeLayer({left:16,right:100,top:290,bottom:326,width:84,height:36}, viewport, 500, 900);
    expect(p.maxWidth).toBe(304);
    expect(p.maxHeight).toBe(276);
  });
});
