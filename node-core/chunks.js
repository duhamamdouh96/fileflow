const fs = require('node:fs');

async function main() {
  const chunkSize = Number(process.argv[2] ?? 64) * 1024;   // size in KB from the terminal
  const stream = fs.createReadStream('sales-big.csv', { highWaterMark: chunkSize });

  console.time('read');
  let chunkCount = 0;
  for await (const chunk of stream) {
    chunkCount++;                        // each chunk is a Buffer
  }
  console.timeEnd('read');
  console.log(`Chunks of ${chunkSize / 1024} KB: ${chunkCount}`);
}

main();