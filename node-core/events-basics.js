const { EventEmitter } = require('node:events');

const emitter = new EventEmitter();

emitter.on('greet', (name) => console.log(`listener 1: hello ${name}`));
emitter.on('greet', (name) => console.log(`listener 2: welcome ${name}`));
emitter.once('greet', () => console.log('listener 3: I run only once'));

console.log('before emit');
emitter.emit('greet', 'Duha');      // runs ALL listeners right now, in order
console.log('after emit');
emitter.emit('greet', 'again');     // listener 3 is gone