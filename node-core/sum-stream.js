const fs = require('node:fs');
const readline = require('node:readline');

function memoryMb() {
  return Math.round(process.memoryUsage().rss / 1024 / 1024);
}

async function main() {
  const filePath = process.argv[2] ?? 'sales-big.csv';

  const lines = readline.createInterface({
    input: fs.createReadStream(filePath),   // reads the file in 64 KB chunks
    crlfDelay: Infinity,                     // treat \r\n (Windows line endings) as one line break
  });

  console.time('sum');
  let total = 0;
  let lineCount = 0;
  let isHeader = true;

  for await (const line of lines) {          // one line at a time
    if (isHeader) {
      isHeader = false;
      continue;                              // skip the header line
    }
    const [, , quantity, price] = line.split(',');
    total += Number(quantity) * Number(price);
    lineCount++;

    if (lineCount % 5_000_000 === 0) {
      console.log(`${lineCount / 1_000_000}M lines, memory: ${memoryMb()} MB`);
    }
  }

  console.timeEnd('sum');
  console.log(`Rows: ${lineCount}`);
  console.log(`Total sales: ${total.toFixed(2)}`);
}

main();