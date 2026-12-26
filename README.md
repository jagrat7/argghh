<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="doc/images/logo-dark.webp">
    <img src="doc/images/logo-light.webp" width="640" alt="ARGGHH in dripping blood, held up by a furious heart who shakes it and screams">
  </picture>
</p>

An AUR helper for Arch Linux, written in [Blood](https://github.com/anomalyco/blood). It is a port of [yay](https://github.com/Jguer/yay) that asks one question and starts building about twice as soon.

```sh
argh                 # upgrade everything
argh <words>         # search, then pick
argh install <pkg>   # repos or the AUR
argh remove <pkg>    # and unneeded deps
argh outdated        # list upgrades
argh info <pkg>      # show details
```

See [all commands](doc/commands.md), or run `argh help`. pacman's and yay's flags still work, so `argh -Syu` does what you expect.

> [!WARNING]
> Blood is pre-alpha, and argghh is new. It runs `pacman` through `sudo`. Read what it is about to do before you press Enter.

## One question

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="doc/images/enter-dark.webp">
    <img src="doc/images/enter-light.webp" width="380" alt="The heart stomps on a giant Enter key">
  </picture>
</p>

```
AUR Explicit (1): paru-2.2.1-1
Sync Make Dependency (1): rust-1:1.100.1-1
Only needed to build, removed afterwards: rust
:: Build files of paru: not approved before
:: Press Enter to continue:
```

Packages, build files, conflicts and PGP keys are all on one screen, and you answer once. Escape or Ctrl+C stops. argghh asks something else only when it can't know the answer:

- which package you meant, when several provide the name you typed
- which AUR package to trust for a dependency
- what to do about a conflict between repository packages, or one that only shows up after the build

## Speed

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="doc/images/speed-dark.png">
    <img src="doc/images/speed-light.png" width="560" alt="Median times for argh, yay and paru. Install from the AUR until the build starts: 945, 1702 and 1793 ms. List upgrades: 350, 1035 and 678 ms. Search with the AUR: 369, 687 and 527 ms. Details of one package: 1.8, 332 and 160 ms.">
  </picture>
</p>

The build itself takes as long as ever. [All the timings, and why it is faster](doc/speed.md).

## Install

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="doc/images/blood-dark.png">
    <img src="doc/images/blood-light.png" width="260" alt="The heart drinks from a bag labelled Blood">
  </picture>
</p>

You need an x86-64 Arch system and Blood 0.0.22. Newer versions of Blood can't build argghh yet.

```sh
sudo pacman -S --needed git base-devel clang

curl -fsSL https://raw.githubusercontent.com/anomalyco/blood/v0.0.22/tools/install/install.sh |
  sh -s -- --version 0.0.22
export PATH="$HOME/.blood/bin:$PATH"

git clone https://github.com/jagrat7/argghh && cd argghh
make build
sudo make install
```

To install without `sudo`, use `make install PREFIX=$HOME/.local` as the last step.

## Coming from yay

```sh
# Keep your settings
cp -rT ~/.config/yay ~/.config/argh

# Keep track of -git packages
argh -Y --gendb
```

Check `buildDir` in `config.json`, which may name yay's folder. Lua hooks [still work](doc/lua.md). Some things behave differently, so read [what changed](doc/from-yay.md). To get the menus back, run `argh --review menus --save`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[GPL-3.0](LICENSE), like yay, whose authors designed what this program does.
