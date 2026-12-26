# Lua configuration

`init.lua` changes settings and adds hooks to searches, upgrades and installs. [doc/lua.md](../lua.md) documents every option and event.

## Sub-features

- `lua-options` sets options through `yay.opt`.
- `lua-hooks` runs callbacks from `yay.create_autocmd`.
- `lua-require` loads modules next to `init.lua`.
- `lua-errors` stops with a message on unknown options, wrong types and `yay.abort`.

## How to get to it (user POV)

- Write `$XDG_CONFIG_HOME/argh/init.lua`, or `~/.config/argh/init.lua`.

## Driving it with argghh-verify

Preconditions: the baseline. Use a throwaway `XDG_CONFIG_HOME`, so your own settings stay as they are.

- **Options.** Run `mkdir -p /tmp/lua/argh && cp doc/init.lua /tmp/lua/argh/`, then `XDG_CONFIG_HOME=/tmp/lua build/argh -Pg`. It prints the settings from the file.
- **A hook.** Copy `doc/examples/single_line.lua` to `/tmp/lua/argh/init.lua` and run `XDG_CONFIG_HOME=/tmp/lua build/argh -Ss --repo zlib`. Each result is on one line.
- **An error.** Write `yay.opt.nope = 1` to that file and run any command. It prints `unknown yay.opt key: nope` and exits with 1.

## Gotchas

- Command-line flags win over `init.lua`, which wins over `config.json`.
- The interpreter is Lua 5.1 without coroutines, `setfenv` or `loadstring`.
