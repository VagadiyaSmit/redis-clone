# redis-clone

A small Redis-like server in Node.js, built for learning.

## Run
    node src/server.js
    redis-cli -p 6380 PING

## Test
    node --test

## Commands
- PING, ECHO message
- SET key value [EX seconds | PX milliseconds | PXAT unix-ms]
- GET key, DEL key [key ...], EXISTS key
- INCR key, TTL key

## Persistence
Writes are appended to data.aof and replayed at startup.

## Known limits
- String values only
- No authentication; listens on localhost only
- No fsync, so power loss can lose recent writes
- data.aof grows forever (no rewrite or compaction)
- Expiry sweep scans every key once a second
- EXISTS accepts only one key
