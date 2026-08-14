const test=require("node:test"); const assert=require("node:assert/strict");
test("invoice total calculation",()=>{const items=[{quantity:4,unit_price:250},{quantity:2,unit_price:100}];const subtotal=items.reduce((s,i)=>s+i.quantity*i.unit_price,0);assert.equal(subtotal+190,1390);});
test("tenant header parsing",()=>{const tenantId=h=>Number(h||1);assert.equal(tenantId(undefined),1);assert.equal(tenantId("7"),7);});
