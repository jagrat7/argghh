# Upgrading and removing without a password

pacman changes files that belong to the system, so sudo asks for your password. To stop that for upgrades and removals:

```sh
argh setup          # asks for the password once
argh setup --undo   # back to normal
```

| | Asks for the password |
|---|---|
| Upgrade all packages from the repositories | No |
| Remove packages, wherever they came from | No |
| `argh clean`, `argh autoremove` | No |
| Install something new, from the repositories, the AUR or a file | Yes |
| Upgrade packages from the AUR | Yes |
| Remove what the system needs to start, to let you in or to protect it, such as `linux`, `sudo` or `ufw` | Yes |
| Unusual options, such as `--overwrite` or `-dd` | Yes |

argh still shows what it will do and waits for Enter.

## What it changes

It writes one file, `/etc/sudoers.d/zz-argh-<your user number>`. The file lists the exact pacman commands that need no password. No program of argh's runs as root.

Run `argh setup --undo` before you uninstall argh. `make uninstall` doesn't remove the file.

## What that means for safety

Any program that runs as you can use the rule too, not only argh. The question that argh asks doesn't stop such a program, because it can call pacman itself. It could upgrade your packages, or remove one that you need.

**Why installing keeps the password.** Some official packages give your account more rights as soon as they are installed. `showmethekey`, for example, lets every user in the `wheel` group read what is typed on the keyboard, passwords included. A program that may install any signed package could use that to take over the machine. An upgrade doesn't let it choose a package.

The rule is made so that such a program can't run its own code as root. It allows no package files, no other settings file, and no path of any kind. `argh remove` works out what else goes and names each package to pacman, so nothing vital can go along unnamed. Programs that pacman starts don't get your `PATH` or other variables, only the language. The AUR stays behind the password because anyone can publish a package there, and packages run scripts as root.

`argh setup` refuses when a repository in `/etc/pacman.conf` accepts packages without a trusted signature, or lies in a folder on your machine. If you add such a repository later, run `argh setup --undo`.

## Limits

- It needs sudo 1.9.10 or newer, and `/etc/pacman.conf` as the settings file.
- A proxy from your environment is not used for commands that need no password.
- With `sudoloop` on, sudo still asks at the start.
