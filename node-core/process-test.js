const { FileProcessor } = require('./file-processor');

const processor = new FileProcessor();

processor.on('progress', ({ percent }) => {
  if (percent % 10 === 0) console.log(`progress: ${percent}%`);
});
processor.on('done', ({ total, rowCount }) => console.log(`done: ${rowCount} rows, total ${total}`));
processor.on('error', (error) => console.error(`failed: ${error.message}`));

processor.process(process.argv[2] ?? 'sales-big.csv');