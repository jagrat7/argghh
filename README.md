<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="doc/images/logo-dark.png">
    <img src="doc/images/logo-light.png" width="640" alt="ARGGHH in dripping blood, held by a furious heart">
  </picture>
</p>

An AUR helper for Arch Linux, written in [Blood](https://github.com/anomalyco/blood).

```sh
argh                 # upgrade everything
argh <words>         # search, then pick
argh install <pkg>   # repos or the AUR
argh remove <pkg>    # and unneeded deps
argh update <pkg>    # upgrade only that package
argh outdated        # list upgrades
argh info <pkg>      # show details
```

See [all commands](doc/commands.md), or run `argh help`. pacman's and yay's flags still work, so `argh -Syu` does what you expect.
## Install

argghh is on the AUR as [`argghh-bin`](https://aur.archlinux.org/packages/argghh-bin), for x86-64. With an AUR helper:

```sh
yay -S argghh-bin
```

Without one:

```sh
sudo pacman -S --needed git base-devel
git clone https://aur.archlinux.org/argghh-bin.git && cd argghh-bin
makepkg -si
```

After that, argh upgrades itself with everything else. You can also [build it from source](CONTRIBUTING.md#build-from-source).
## One question

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="doc/images/enter-dark.webp">
    <img src="doc/images/enter-light.webp" width="380" alt="The heart stomps on a giant Enter key">
  </picture>
</p>

Packages, build files, conflicts and PGP keys are all on one screen, and you answer once. Escape or Ctrl+C stops. Long build files are summed up, and `d` shows them. In an upgrade, a number skips that package. If an install would remove a package, or a package doesn't list your architecture, Enter stops and you have to type `y`.

When sudo needs a password, argh asks right after you accept the plan, before building, and renews it until the install is done.

argghh asks something else only when it can't know the answer:

- which package you meant, when several provide the name you typed
- which AUR package to trust for a dependency
- what to do about a conflict between repository packages, or one that only shows up after the build

## Speed

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="doc/images/speed-dark.png">
    <img src="doc/images/speed-light.png" width="560" alt="Median times for argh, yay and paru. Install from the AUR until the build starts: 953, 1708 and 1804 ms. List upgrades: 355, 985 and 668 ms. Search with the AUR: 351, 671 and 536 ms. Details of one package: 1.9, 330 and 164 ms.">
  </picture>
</p>

The build itself takes as long as ever. [All the timings, and why it is faster](doc/speed.md).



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
