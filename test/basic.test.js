const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const { parseCommand } = require('../src/parser');
const { run, load } = require('../src/command');

const enc = (args) =>
    `*${args.length}\r\n` + args.map((s) => `$${s.length}\r\n${s}\r\n`).join('');

test('half and joined commands', () => {
    const one = enc(['PING']);
    assert.ok(!parseCommand(Buffer.from(one.slice(0, 5))));
    assert.strictEqual(parseCommand(Buffer.from(one + one)).rest.toString(), one);
});

test('replay and half-written tail', () => {
    const file = `/tmp/redis-test-${process.pid}.aof`;
    const good = enc(['SET', 'n', '1']) + enc(['INCR', 'n'])
        + enc(['SET', 'old', 'x', 'PXAT', '1000']);
    fs.writeFileSync(file, good + '*3\r\n$3\r\nSE');
    load(file);
    assert.strictEqual(run(['GET', 'n']), '$1\r\n2\r\n');
    assert.strictEqual(run(['EXISTS', 'old']), ':0\r\n');
    assert.strictEqual(fs.readFileSync(file, 'utf8'), good);
    run(['DEL', 'n']);
    assert.ok(fs.readFileSync(file, 'utf8').endsWith(enc(['DEL', 'n'])));
    fs.rmSync(file);
}).listen(6380,'127.0.0.1',() => console.log('listening on 6380'));