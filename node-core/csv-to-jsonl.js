const fs = require('node:fs');
const zlib = require('node:zlib');
const { Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');

// Stream 1: text chunks → arrays of row objects
class CsvParser extends Transform {
  constructor() {
    super({ readableObjectMode: true });   // we OUTPUT objects (arrays of rows), not bytes
    this.leftover = '';                    // an unfinished line from the previous chunk
    this.isHeader = true;
    this.lineNumber = 0;
  }

  _transform(chunk, encoding, callback) {
    const text = this.leftover + chunk.toString();
    const lines = text.split('\n');
    this.leftover = lines.pop();           // the last piece may be cut in the middle: keep it for the next chunk

    try {
      const rows = [];
      for (const line of lines) {
        const row = this.parseLine(line);
        if (row) rows.push(row);
      }
      if (rows.length > 0) this.push(rows); // send ONE batch per chunk
      callback();                          // "done with this chunk, send me the next one"
    } catch (error) {
      callback(error);                     // "fail the whole pipeline"
    }
  }

  _flush(callback) {                       // runs once, at the end of the file
    try {
      const row = this.leftover ? this.parseLine(this.leftover) : null;
      if (row) this.push([row]);
      callback();
    } catch (error) {
      callback(error);
    }
  }

  parseLine(line) {
    this.lineNumber++;
    if (this.isHeader) {
      this.isHeader = false;
      return null;
    }
    if (line === '') return null;

    const [date, product, quantity, price] = line.split(',');
    const row = { date, product, quantity: Number(quantity), price: Number(price) };

    if (!date || !product || Number.isNaN(row.quantity) || Number.isNaN(row.price)) {
      throw new Error(`Bad row at line ${this.lineNumber}: "${line}"`);
    }
    return row;
  }
}

// Stream 2: arrays of rows → JSON lines (text)
class ToJsonLines extends Transform {
  constructor() {
    super({ writableObjectMode: true });   // we RECEIVE objects
  }

  _transform(rows, encoding, callback) {
    const text = rows.map((row) => JSON.stringify(row)).join('\n') + '\n';
    callback(null, text);                  // shortcut for: this.push(text); callback();
  }
}

async function main() {
  const inputPath = process.argv[2] ?? 'sales-big.csv';
  const outputPath = process.argv[3] ?? 'sales.jsonl.gz';

  console.time('convert');
  try {
    await pipeline(
      fs.createReadStream(inputPath, { encoding: 'utf8' }),
      new CsvParser(),
      new ToJsonLines(),
      zlib.createGzip(),
      fs.createWriteStream(outputPath),
    );
    console.log(`Done: ${outputPath}`);
  } catch (error) {
    console.error(`Failed: ${error.message}`);   // ONE place catches errors from ANY stream
    process.exitCode = 1;
  }
  console.timeEnd('convert');
}

if (require.main === module) main();       // run main() only when this file is started directly

module.exports = { CsvParser, ToJsonLines };