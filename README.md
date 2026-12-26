<p align="center"><img src="doc/images/hero.png" alt="argghh: a furious anatomical heart swings a giant spoon at a sweating cup of yogurt labelled yay"></p>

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

<img src="doc/images/question.png" alt="yay's questions: Packages to cleanBuild? Diffs to show? Remove make dependencies after install? Proceed with install? Then pacman's: Proceed with installation? argh's only question: Press Enter to continue.">

Packages, build files, conflicts and PGP keys are all on one screen, and you answer once. Escape or Ctrl+C stops. argghh asks something else only when it can't know the answer:

- which package you meant, when several provide the name you typed
- which AUR package to trust for a dependency
- what to do about a conflict between repository packages, or one that only shows up after the build

Prefer yay's menus? Run `argh --review menus --save`. [See the whole screen](doc/from-yay.md#one-question).

## Speed

<img src="doc/images/speed.png" alt="Median times for argh, yay and paru. Install from the AUR until the build starts: 945, 1702 and 1793 ms. List upgrades: 350, 1035 and 678 ms. Search with the AUR: 369, 687 and 527 ms. Details of one package: 1.8, 332 and 160 ms.">

The build itself takes as long as ever. [All the timings, and why it is faster](doc/speed.md).

## Install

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

Check `buildDir` in `config.json`, which may name yay's folder. Lua hooks [still work](doc/lua.md). Some things behave differently, so read [what changed](doc/from-yay.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[GPL-3.0](LICENSE), like yay, whose authors designed what this program does.
