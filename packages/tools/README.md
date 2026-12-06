# @deademx/tools

Internal repository scripts.

## Proto

```sh
# all
npm run proto:build # building static descriptors from local .proto files
npm run proto:sync  # synching local .proto files with the upstream (`SteamTracking`)

# cs2
npm run proto:build -- --workspaces=cs2 
npm run proto:sync -- --workspaces=cs2

# dota2
npm run proto:build -- --workspaces=dota2 
npm run proto:sync -- --workspaces=dota2

# deadlock
npm run proto:build -- --workspaces=deadlock 
npm run proto:sync -- --workspaces=deadlock
```

## Verify

```sh
npm run verify:player-parity -- --game=deadlock --file=demos/deadlock/143765824-6868.dem
npm run verify:player-parity -- --game=cs2 --file=demos/cs2/2026-11-26-lynn-vision-vs-parivision-m2-dust2.dem
npm run verify:player-parity -- --game=dota2 --file=demos/dota2/9107450956.dem
```
