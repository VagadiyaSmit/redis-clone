const net = require('net');
const { parseCommand } = require('./parser');
const { run } = require('./command')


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
        } catch {
            socket.end('-ERR protocol error\r\n');
        }
    });
    socket.on('error', () => socket.destroy());
}).listen(6380);