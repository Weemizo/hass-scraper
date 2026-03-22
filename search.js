const fs = require('fs');
const path = require('path');
const readline = require('readline');

const pagesDir = path.join(__dirname, 'pages');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Szukaj po frazie: ', (phrase) => {
  fs.readdir(pagesDir, (err, files) => {
    if (err) {
      console.error('Error:', err);
      rl.close();
      return;
    }

    const htmlFiles = files.filter(file => file.endsWith('.html'));
    const foundFiles = [];

    htmlFiles.forEach((file, index) => {
      const filePath = path.join(pagesDir, file);
      fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
          console.error('Error:', err);
          return;
        }

        if (data.includes(phrase)) {
          foundFiles.push(file);
        }

        if (index === htmlFiles.length - 1) {
          console.log('Pliki zawierające podaną frazę:', foundFiles);
          rl.close();
        }
      });
    });
  });
});
