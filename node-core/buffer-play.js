const text = 'café';
console.log(text.length);              // 4 characters
console.log(Buffer.byteLength(text));  // 5 bytes! "é" takes 2 bytes in UTF-8

const buf = Buffer.from(text);
console.log(buf);                      // <Buffer 63 61 66 c3 a9> ← the raw bytes
console.log(buf.toString('utf8'));     // "café" again