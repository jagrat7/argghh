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
