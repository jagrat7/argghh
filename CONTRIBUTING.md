# Contributing

## Build from source

argghh is written in [Blood](https://github.com/anomalyco/blood). Blood uses Clang, a C compiler, to make the program, and [just](https://just.systems) runs the commands below.

```sh
sudo pacman -S --needed git base-devel clang just

git clone https://github.com/jagrat7/argghh && cd argghh
scripts/install-blood            # the version argghh uses, into ~/.blood
export PATH="$HOME/.blood/bin:$PATH"

just build            # build/argh
sudo just install     # or, without sudo: just install ~/.local
```

Before switching to the AUR package, run `sudo just uninstall` (or `just uninstall ~/.local`), or the old copy can run instead of the new one.

## Check your changes

```sh
just test     # type check and unit tests
just verify-quick   # broken input, failing servers, full disks, killed runs and sanitizers
just fuzz     # random input, a few seconds per rule
just verify   # compare with yay and pacman, changes nothing on your system
```

`scripts/verify/container-test` installs real packages in a throwaway Arch container. It needs podman.

[`doc/features/`](doc/features/README.md) lists what argghh does and how to check each part.

## Moving to a newer Blood

`package.blood` names one version of Blood, because new ones come out almost daily and often change the language. Blood stops accepting old ones quickly, so raise it now and then:

1. Change `toolchain` in `package.blood`, and run `scripts/install-blood`.
2. Run `blood pkg update`, then the checks above.

## Releasing

1. Open [Release](https://github.com/jagrat7/argghh/actions/workflows/release.yml), press **Run workflow**, and pick patch, minor or major.
2. When it asks, approve the AUR part.

It runs every check, builds the package and tests it in a clean Arch container. Then it publishes the GitHub release, puts the new version on `main` and updates [`argghh-bin`](https://aur.archlinux.org/packages/argghh-bin).

- **It failed halfway:** re-run the failed jobs. It continues where it stopped.
- **Only the AUR part is missing:** run [Publish to the AUR](https://github.com/jagrat7/argghh/actions/workflows/publish-aur.yml) with the released version.
- **To rehearse:** run Release from another branch. It builds and tests, and publishes nothing.
- **To try the package here:** run `just build package` and `scripts/verify/container-test package-steps`.
