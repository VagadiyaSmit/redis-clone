function parseCommand(buf) {
    let pos = 0;
    const line = () => {
        const end = buf.indexOf('\r\n', pos);
        if (end === -1) return null;
        const text = buf.toString('utf8', pos, end);
        pos = end + 2;
        return text;
    };
    const head = line();
    if (head === null) return null;
    if (head[0] !== '*') throw new Error('expected array');
    const args = [];
    for (let i = 0; i < Number(head.slice(1)); i++) {
        const size = line();
        if (size === null) return null;
        const n = Number(size.slice(1));
        if (buf.length < pos + n + 2) return null;
        args.push(buf.toString('utf8', pos, pos + n));
        
        pos += n + 2;
    }
    return { args, rest: buf.subarray(pos) };
}
module.exports = { parseCommand };