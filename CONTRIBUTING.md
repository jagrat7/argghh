# Contributing

Install [Blood](https://github.com/anomalyco/blood) 0.0.22 and Clang 16 or newer, then:

```sh
make build    # build/argh
make test     # type check and unit tests
make verify-quick   # broken input, failing servers, full disks, killed runs and sanitizers
make fuzz     # random input, a few seconds per rule
make verify   # compare with yay and pacman, changes nothing on your system
```

`scripts/verify/container-test` installs real packages in a throwaway Arch container. It needs podman.

[`doc/features/`](doc/features/README.md) lists what argghh does and how to check each part.

## Releasing

1. Raise the version in `package.blood` and `src/app.blood`, and merge that.
2. Push a tag such as `v0.1.0`. The [release workflow](.github/workflows/release.yml) builds argghh, tests its package in a clean Arch container and publishes the GitHub release.
3. Copy the release's `PKGBUILD` and `SRCINFO` into a clone of the AUR package, and push it:

```sh
git clone ssh://aur@aur.archlinux.org/argghh-bin.git && cd argghh-bin
release=https://github.com/jagrat7/argghh/releases/latest/download
curl -fL "$release/PKGBUILD" -o PKGBUILD "$release/SRCINFO" -o .SRCINFO
git add PKGBUILD .SRCINFO && git commit -m "Update to the latest release" && git push origin HEAD:master
```

To try the package first, run `make build package` and `scripts/verify/container-test package-steps`.
