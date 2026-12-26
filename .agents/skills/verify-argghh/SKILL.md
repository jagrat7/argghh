---
name: verify-argghh
description: Build and drive argghh, the AUR helper CLI in this repo, and prove a change works by comparing it with yay and pacman. Use after changing anything under src/, before opening a PR, or when asked to verify, benchmark or compare argghh.
---

# Verify argghh

argghh is a short-lived command-line program. There is no server: build it once, then run it. The harness is `scripts/verify/argghh-verify`, a Python script with no dependencies. Run every command from the repository root.

## Launch

```sh
export PATH="$HOME/.blood/bin:$PATH"      # the Blood version in package.blood, from scripts/install-blood
scripts/verify/argghh-verify build        # writes build/argh
```

It is ready when the command prints `ok: built argghh.main -> build/argh`.

yay is the reference for `read`, `install` and `menus`. The harness uses the `yay` on `PATH`, or `YAY=/path/to/yay`. The version this program was ported from is the last Go commit of this repository:

```sh
git worktree add /tmp/yay-reference 7ba3b2b
(cd /tmp/yay-reference && go build -o yay .)
export YAY=/tmp/yay-reference/yay
```

paru is only used by `bench`: `PARU=/path/to/paru`.

## Doctor

```sh
scripts/verify/argghh-verify doctor
```

Read-only. It prints the versions, whether the build is newer than the sources, and whether the AUR answers. Run it first, and again after any surprising result. A stale build is the most common cause of a confusing one.

## Drive

| Command | What it proves | Needs |
|---|---|---|
| `argghh-verify read [FEATURE..]` | Search, info, upgrades, news and pass-through print what yay prints | yay, network |
| `argghh-verify install [CASE..]` | Installs run the same `sudo`, `pacman` and `makepkg` commands as yay | yay, network |
| `argghh-verify menus [CASE..]` | The menus work on a real terminal, with typed answers | yay, network |
| `argghh-verify repos` | `-Si` equals `pacman -Si` for every repository package | pacman |
| `build-files [CASE..]` | Downloads of build files survive bad answers, interruptions and broken folders, against an AUR on this machine | git |
| `same-as-pacman` | `-Q`, `-Ql`, `-Qo`, `-Sl` and `-Si` are pacman's to the byte, also on damaged databases. Random searches find what pacman finds | pacman |
| `container-test [STEPS..]` | Packages are really built, installed, upgraded and removed, with one question each | podman, network |
| `argghh-verify bench` | Speed against yay and paru, taking turns | yay, paru, idle machine |
| `blood test --seeds 300` | The rules in `src/*_tests.blood`, on random input. `simulation_tests` runs whole installs while somebody else changes the machine | |
| `scripts/verify/completions` | Every command word, aliases too, completes the options its help lists | bash, or also fish and zsh |
| `scripts/verify/faults [CASE..]` | Kills, full disks, failing servers, damaged databases and parallel runs leave a machine where the next install works | git, python |
| `scripts/verify/fuzz [SECONDS] [WORD]` | No input breaks a parser or a property | |
| `scripts/verify/sanitize` | Memory, threads and undefined behavior in native code | |

`just verify-quick` runs these last ones except `fuzz`, which is `just fuzz`. CI runs both and the two container scripts on every pull request, each on its own machine, to stay under three minutes. Each command is in `scripts/verify/`. `install` and `menus` replace `sudo`, `pacman`, `makepkg` and `gpg` with `shims/record`, which writes down its arguments and does nothing else, and they run in a temporary home folder. They still clone from the AUR, and use `--review menus`, because yay has nothing to compare the single question with.

**Never test an install by running `build/argh -S` on the host.** Use `install` or `container-test`.

Pick the features to check from [the feature map](../../../doc/features/README.md).

## Evidence

Everything goes to `build/verify/`: `read.json`, `install.json`, `menus.json`, `repos.json`, `bench.json`, `everyday-steps.log` and `surprise-steps.log`. Each JSON entry has the exact command, both outputs, both exit statuses and the recorded privileged commands.

- Read the recorded commands, not only the word `same`. Two empty lists also match.
- `same, but nothing was run` means both programs had nothing to do, such as `-Su` on an up-to-date system. It proves nothing about the feature.
- `same, ties in another order` means search results with equal scores. yay's sort leaves those in no fixed order.
- For an install, the package database is the proof. `container-test` asks `pacman -Qi` after each step.
- Report a check that could not run, and why. Don't replace it with an easier one.

## Cleanup

```sh
scripts/verify/argghh-verify clean
```

It removes the temporary folders the harness made and keeps `build/verify/`. The container removes itself.
