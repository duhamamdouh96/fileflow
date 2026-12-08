const { EventEmitter } = require('node:events');

const orderEvents = new EventEmitter();

function handleRequest(requestId) {
    const onUpdated = (order) => console.log(`request ${requestId} saw order ${order.id}`);
  // ❌ a new listener on EVERY request, never removed
    orderEvents.on('updated', onUpdated);
    orderEvents.off('updated', onUpdated);

}

for (let requestId = 1; requestId <= 11; requestId++) handleRequest(requestId);

console.log('listeners now:', orderEvents.listenerCount('updated'));