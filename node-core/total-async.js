const fs = require('node:fs/promises');

async function main() {
    const filePath = process.argv[2];

    if (!filePath) {
    console.error('Usage: node total.js <file.csv>');
    process.exit(1);
    }

    try {
    const text = await fs.readFile(filePath, 'utf8');
    const lines = text.trim().split('\n').slice(1);   // slice(1) skips the header

    let total = 0;
    for (const line of lines) {
        const [, , quantity, price] = line.split(',');  // skip date and product
        total += Number(quantity) * Number(price);
    }

    console.log(`Total sales: ${total}`);
    } catch (error) {
    if (error.code === 'ENOENT') {                    // ENOENT = file not found
        console.error(`File not found: ${filePath}`);
        process.exit(1);
    }
    throw error;
    }
}

main();