#!/bin/bash
# node <<'END'
# const http = require('http');
# http.createServer((req, res) => {
#   res.end('Hello from Node.js in a shell script!');
# }).listen(3000, () => console.log('Server running on port 3000'));
# END
open "http://localhost:3000"