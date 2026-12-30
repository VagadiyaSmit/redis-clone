const store = new Map(); // key -> { value, expiresAt }
const bulk = (s) =>
    s === null ? '$-1\r\n' : `$${Buffer.byteLength(s)}\r\n${s}\r\n`;

function read(key) {
    const e = store.get(key);
    if (e && e.expiresAt !== null && Date.now() >= e.expiresAt) {
        store.delete(key);
        return undefined;
    }
    return e;
}
setInterval(() => { for (const k of store.keys()) read(k); }, 1000).unref();

function run([name = '', ...args]) {
    const cmd = name.toUpperCase();
    const [key, value, opt, n] = args;
    const arity = { GET: 1, TTL: 1, EXISTS: 1, INCR: 1 };
    if ((cmd in arity && args.length !== arity[cmd]) || (cmd === 'DEL' && !args.length))
        return '-ERR wrong number of arguments\r\n';

    switch (cmd) {
        case 'PING': return '+PONG\r\n';
        case 'ECHO': return bulk(args[0] ?? '');
        case 'SET': {
            if (args.length !== 2 && args.length !== 4) return '-ERR syntax error\r\n';
            let expiresAt = null;
            if (args.length === 4) {
                const unit = { EX: 1000, PX: 1 }[opt.toUpperCase()];
                if (!unit) return '-ERR syntax error\r\n';
                if (!/^[1-9]\d*$/.test(n) || !Number.isSafeInteger(Number(n) * unit))
                    return '-ERR invalid expire time\r\n';
                expiresAt = Date.now() + Number(n) * unit;
            }
            store.set(key, { value, expiresAt });
            return '+OK\r\n';
        }
        case 'GET': return bulk(read(key)?.value ?? null);
        case 'DEL': return `:${args.filter((k) => read(k) && store.delete(k)).length}\r\n`;
        case 'EXISTS': return `:${read(key) ? 1 : 0}\r\n`;
        case 'TTL': {
            const e = read(key);
            if (!e) return ':-2\r\n';
            if (e.expiresAt === null) return ':-1\r\n';
            return `:${Math.round((e.expiresAt - Date.now()) / 1000)}\r\n`;
        }
        case 'INCR': {
            const e = read(key) ?? { value: '0', expiresAt: null };
            const err = '-ERR value is not an integer or out of range\r\n';
            if (!/^(0|-?[1-9]\d*)$/.test(e.value)) return err;
            const next = BigInt(e.value) + 1n;
            if (next !== BigInt.asIntN(64, next)) return err;
            store.set(key, { value: String(next), expiresAt: e.expiresAt });
            return `:${next}\r\n`;
        }
        default: return '-ERR unknown command\r\n';
    }
}
module.exports = { run };