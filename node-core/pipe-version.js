const fs = require('node:fs');
const zlib = require('node:zlib');
const { CsvParser, ToJsonLines } = require('./csv-to-jsonl');

fs.createReadStream('bad.csv', { encoding: 'utf8' })
  .pipe(new CsvParser())
  .pipe(new ToJsonLines())
  .pipe(zlib.createGzip())
  .pipe(fs.createWriteStream('bad-pipe.jsonl.gz'));