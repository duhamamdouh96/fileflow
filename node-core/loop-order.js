const fs = require('node:fs');

fs.readFile(__filename, () => {
  console.log('1: inside the I/O callback');

  setTimeout(() => console.log('setTimeout'), 0);
  setImmediate(() => console.log('setImmediate'));
  process.nextTick(() => console.log('nextTick'));
  Promise.resolve().then(() => console.log('promise'));

  console.log('2: end of the I/O callback');
});