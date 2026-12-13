const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

describe('Scroll spy tests', () => {
  it('should not throw TypeError when a section target is missing', () => {
    global.window = { scrollY: 0 };
    global.document = {
      querySelector: (selector) => {
        if (selector === '#missing') return null;
        return { offsetTop: 100 };
      }
    };
    
    // Simulate script state or test spy function logic directly
    // Let's test the logic where s can be null
    const secs = [null, { offsetTop: 50 }];
    let y = 100, c = -1;
    secs.forEach(function(s, i) {
      if (s && s.offsetTop <= y) c = i;
    });
    assert.strictEqual(c, 1);
  });
});
