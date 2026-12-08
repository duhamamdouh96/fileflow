const fs = require('node:fs');
const { EventEmitter } = require('node:events');

class FileProcessor extends EventEmitter {
  async process(filePath) {
    try {
      const { size } = await fs.promises.stat(filePath);   // total size, to calculate %
      const stream = fs.createReadStream(filePath, { encoding: 'utf8' });

      let total = 0;
      let rowCount = 0;
      let leftover = '';
      let isHeader = true;
      let lastPercent = -1;

      const handleLine = (line) => {
        if (isHeader) {
          isHeader = false;
          return;
        }
        if (line === '') return;
        const [, , quantity, price] = line.split(',');
        total += Number(quantity) * Number(price);
        rowCount++;
      };

      for await (const chunk of stream) {
        const lines = (leftover + chunk).split('\n');
        leftover = lines.pop();                                       // same trick as Day 4
        for (const line of lines) handleLine(line);

        const percent = Math.floor((stream.bytesRead / size) * 100);  // bytesRead: bytes read so far
        if (percent !== lastPercent) {                                // emit only when the % changes
          lastPercent = percent;
          this.emit('progress', { percent });
        }
      }
      if (leftover) handleLine(leftover);

      this.emit('done', { total: Number(total.toFixed(2)), rowCount });
    } catch (error) {
      this.emit('error', error);
    }
  }
}

module.exports = { FileProcessor };