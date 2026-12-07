const fs = require('node:fs');
const { once } = require('node:events');   // once(stream, 'drain') = a promise that resolves on that event

const products = [
  { name: 'Coffee', price: 45.5 },
  { name: 'Tea', price: 30 },
  { name: 'Croissant', price: 25 },
  { name: 'Juice', price: 55 },
  { name: 'Muffin', price: 35 },
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomRow() {
  const month = String(randomInt(1, 12)).padStart(2, '0');   // 3 → "03"
  const day = String(randomInt(1, 28)).padStart(2, '0');
  const product = products[randomInt(0, products.length - 1)];
  const quantity = randomInt(1, 10);
  return `2026-${month}-${day},${product.name},${quantity},${product.price}\n`;
}

function memoryMb() {
  return Math.round(process.memoryUsage().rss / 1024 / 1024);   // rss = total memory of the process
}

async function main() {
  const targetMb = Number(process.argv[2] ?? 1024);      // default: 1024 MB = 1 GB
  const targetBytes = targetMb * 1024 * 1024;
  const waitForDrain = process.env.NO_DRAIN !== '1';      // NO_DRAIN=1 → the experiment

  const stream = fs.createWriteStream('sales-big.csv');
  const header = 'date,product,quantity,price\n';
  stream.write(header);

  let bytesWritten = Buffer.byteLength(header);           // count BYTES, not characters
  let rowCount = 0;

  console.time('generate');
  while (bytesWritten < targetBytes) {
    const line = randomRow();
    bytesWritten += Buffer.byteLength(line);
    rowCount++;

    const canContinue = stream.write(line);
    if (!canContinue && waitForDrain) {
      await once(stream, 'drain');                        // ⏸ pause until the buffer is empty again
    }

    if (rowCount % 1_000_000 === 0) {
      console.log(`${rowCount / 1_000_000}M rows, memory: ${memoryMb()} MB`);
    }
  }

  stream.end();                                           // no more data
  await once(stream, 'finish');                           // wait until everything is on disk
  console.timeEnd('generate');
  console.log(`Done: ${rowCount} rows, ${Math.round(bytesWritten / 1024 / 1024)} MB`);
}

main();