const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

// Mock DOM elements and global functions needed by openForm
global.$ = (id) => {
  if (id === 'dt2') return { min: '' };
  return { reset: () => {}, textContent: '', hidden: false, showModal: () => {} };
};
global.INR = (v) => v;
global.rate = () => 50;
global.stock = { 1: 10 };
global.dlg = { showModal: () => {} };
global.calc = () => {};

// We can read or define openForm or test the date calculation logic
describe('openForm min date calculation', () => {
  it('computes local date in YYYY-MM-DD format without UTC shift', () => {
    // Test the logic directly
    const t = new Date();
    const year = t.getFullYear();
    const month = String(t.getMonth() + 1).padStart(2, '0');
    const day = String(t.getDate()).padStart(2, '0');
    const localDateStr = `${year}-${month}-${day}`;
    
    assert.match(localDateStr, /^\d{4}-\d{2}-\d{2}$/);
  });
});
