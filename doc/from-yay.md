# Coming from yay

## Settings

- Settings are in `~/.config/argh`. To keep yours, copy `config.json` and `init.lua` from `~/.config/yay`. Check `buildDir` in it, which may name yay's folder.
- Lua hooks still use the `yay` table. See [lua.md](lua.md).
- To keep track of `-git` packages, run `argh -Y --gendb` once.

## One question

yay asks about clean builds, diffs, make dependencies, proceeding, and then pacman asks again. argghh shows one plan and asks once:

```
AUR Explicit (1): paru-2.2.1-1
Sync Make Dependency (1): rust-1:1.100.1-1
Only needed to build, removed afterwards: rust
Installed too, if the build makes them: paru-debug
:: Build files of paru: not approved before
   (the PKGBUILD, or what changed since you last approved it)
:: Press Enter to continue:
```

Conflicts, replacements, PGP keys and unsupported architectures are on the same screen. Escape or Ctrl+C stops. If an install would remove a package, or a package doesn't say it supports your architecture, Enter stops it and you have to type `y`. Long diffs are summed up, and `d` shows them. In an upgrade, a number skips that package.

A removal lists everything that goes, and asks once too: `:: Press Enter to remove:`.

Before installing, argghh reads the conflicts of the finished package as well. If one wasn't on the screen, pacman asks about it.

argghh asks something else only when it can't know the answer: which package you meant when you name something that several provide, which AUR package to trust for a dependency, or what to do about a conflict between repository packages.

For yay's menus, set `yay.opt.review = "menus"` in `init.lua` or run `argh --review menus --save`. `doubleconfirm` only has an effect with those menus.

## What is different

- One question instead of several. Make dependencies are removed after the build unless `removemake` is `no`. Only packages that the install brought in are removed. yay also removes older dependencies that nothing needs.
- Packages from your own PKGBUILD repositories are shown for approval too. With `-B`, every package a PKGBUILD makes is built; there is no menu to leave some out.
- An install stops when the AUR can't be reached. yay carries on, and can offer you a different package.
- What you approved is what gets built and installed. If build files, databases or installed packages change after your answer, argghh stops, or pacman asks. The same goes for a build that makes another version than its files say.
- When pacman fails or you tell it no, the install ends there. yay goes on with the packages that needed it.
- Control codes in a PKGBUILD are printed as `^[`, so they can't hide a line from you.
- Messages are in English only. yay's translations are not ported.
- `argh -B` never runs `git reset` in your folder. yay does, and that discards changes you haven't committed.
- The `rpc` setting has no effect. argghh always asks the AUR's RPC service, and never downloads the full package list to search it locally.
- Lua hooks have no coroutines, `setfenv` or `loadstring`.
