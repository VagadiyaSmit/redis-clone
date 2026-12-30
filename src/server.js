const net = require('net');
const { parseCommand } = require('./parser');
const { run, load } = require('./command');

load('data.aof');

net.createServer((socket) => {
    let buffer = Buffer.alloc(0);
    socket.on('data', (chunk) => {
        buffer = Buffer.concat([buffer, chunk]);
        try {
            let cmd;
            while ((cmd = parseCommand(buffer))) {
                buffer = cmd.rest;
                socket.write(run(cmd.args));
            }
        } catch (err) {
            console.error(err);
            console.error(JSON.stringify(buffer.toString().slice(0, 80)));
            socket.end('-ERR protocol error\r\n');
        }
    });
    socket.on('error', () => socket.destroy());
}).listen(6380,'127.0.0.1',() => console.log('listening on 6380'));