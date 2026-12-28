const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DIR = process.cwd();

http.createServer((req, res) => {
  let filePath = path.join(DIR, req.url === '/' ? 'index.html' : '.' + req.url);

  // Security: prevent directory traversal
  const normalizedPath = path.normalize(filePath);
  if (!normalizedPath.startsWith(path.normalize(DIR) + path.sep) && normalizedPath !== DIR) {
    res.writeHead(403);
    res.end('Access denied');
    return;
  }

  fs.readFile(normalizedPath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        res.end('File not found');
      } else {
        res.writeHead(500);
        res.end('Server error');
      }
    } else {
      res.writeHead(200);
      res.end(data);
    }
  });
}).listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit: http://localhost:${PORT}`);
});