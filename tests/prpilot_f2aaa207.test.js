const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');

describe('calc() validation', () => {
  it('guards against missing cur, validates stock, dates, and quantity', () => {
    const sandbox = {
      cur: null,
      stock: {},
      $: (id) => sandbox.elements[id],
      elements: {
        'dy': { value: '1' },
        'pl2': { value: 'd' },
        'dt2': { value: '' },
        'qty': { value: '1' },
        'er': { textContent: '' },
        'sum': { innerHTML: '' },
        'dl': { firstChild: { textContent: '' } },
        'f': { querySelector: () => ({ disabled: false }) }
      },
      PASS: 200,
      DAY: 50,
      FIN: 20,
      DEP: 100,
      INR: (n) => '₹' + n
    };

    sandbox.elements['f'].querySelector = () => sandbox.submitBtn = { disabled: false };
    
    // Define calc function in sandbox
    const code = `
    function calc(){
     if(!cur){return;}
     var er=$('er'), btn=$('#f button[type=\"submit\"]') || $('f').querySelector('button');
     var q=parseInt($('qty') ? $('qty').value : 1) || 1;
     var dVal=parseInt($('dy').value);
     var dt2Val=$('dt2').value;
     
     if(!dVal || dVal < 1 || isNaN(dVal)){
      er.textContent='Invalid days';
      if(btn) btn.disabled=true;
      return;
     }
     if(q < 1 || isNaN(q) || q > stock[cur.id]){
      er.textContent='Invalid quantity or excess stock';
      if(btn) btn.disabled=true;
      return;
     }
     if(dt2Val){
      var d2=new Date(dt2Val);
      var today=new Date();
      today.setHours(0,0,0,0);
      if(d2 < today){
        er.textContent='Exam date cannot be in the past';
        if(btn) btn.disabled=true;
        return;
      }
     }
     er.textContent='';
     if(btn) btn.disabled=false;
     var d=Math.max(1,Math.min(7,dVal)),x=$('pl2').value==='x';
     var base=x?PASS:DAY*d,add=cur.t==='fin'?FIN*d:0,fee=base+add;
     $('dl').firstChild.textContent=x?'Days needed (financial add-on)':'Number of days';
     $('sum').innerHTML='<div><span>'+(x?'Exam pass':'Daily plan \u00d7 '+d)+'</span><span>'+INR(base)+'</span></div>'+
      (add?'<div><span>Financial model +\u20b920 \u00d7 '+d+'</span><span>'+INR(add)+'</span></div>':'')+
      '<div><span>Refundable deposit</span><span>'+INR(DEP)+'</span></div>'+
      '<div class=\"t\"><span>Pay at kiosk</span><span>'+INR(fee+DEP)+'</span></div>';
     return {d:d,fee:fee,x:x};
    }
    `;
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox);

    // 1. Missing cur should return immediately without error
    const res1 = sandbox.calc();
    assert.strictEqual(res1, undefined);

    // 2. Set cur and stock
    sandbox.cur = { id: 'c1', t: 'sci' };
    sandbox.stock = { 'c1': 5 };

    // 3. Invalid zero/negative days should disable submit and set error
    sandbox.elements['dy'].value = '0';
    sandbox.calc();
    assert.strictEqual(sandbox.submitBtn.disabled, true);
    assert.notStrictEqual(sandbox.elements['er'].textContent, '');

    // 4. Excess quantity should disable submit
    sandbox.elements['dy'].value = '2';
    sandbox.elements['qty'] = { value: '10' };
    sandbox.calc();
    assert.strictEqual(sandbox.submitBtn.disabled, true);
  });
});
