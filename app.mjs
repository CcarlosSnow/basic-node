import {createServer} from 'node:http';
const server = createServer();

function requestCallback(req, res) {
  res.writeHead(200);
  res.end('Hello, World!\n');
}

server.on('request', requestCallback);
server.listen(3000, () => {
  console.log('Server is listening on port 3000');
});