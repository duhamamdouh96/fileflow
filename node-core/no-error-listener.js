const { FileProcessor } = require('./file-processor');

const processor = new FileProcessor();
processor.on('done', (result) => console.log(result));
// no 'error' listener on purpose!

processor.process('missing.csv');