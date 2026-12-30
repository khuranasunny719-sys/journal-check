const check = require('./check'), assert = require('node:assert/strict')
assert.match(check('1\ta\t0.10\t\n1\tb\t0.20\t\n1\tc\t\t0.30'), /balance: 0/)
assert.match(check('1\ta\t1\t\n2\tb\t\t1'), /balance: 2/)
for (const row of ['1\ta\t1\t1','1\ta\t\t','1\ta\t-2\t','1\ta\t1.001\t','1\t\t2\t','1\ta\t2']) {
  assert.match(check(row), /Row 1/)
}
assert.match(check('1\ta\t\t0.01'), /Credit exceeds other side by ₹0.01/)
