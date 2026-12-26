#!/usr/bin/env python3
"""Times everyday commands of argh, yay and paru. Programs take turns, so a slow moment hits all of them.

Installs run with stand-ins for sudo, pacman and makepkg, in a home that has been used before, and count until the first
sudo. The full upgrade is real, so it only runs with --upgrade, inside a container.
"""
import argparse, json, os, pathlib, platform, random, shutil, statistics, subprocess, sys, tempfile, time

ROOT = pathlib.Path(__file__).resolve().parents[2]
SHIMS = ROOT / "scripts/verify/shims"
LOCAL, NETWORK, INSTALL = "local", "network", "install"
CASES = [
    ("Install from the AUR", "install pamac-aur", "-S pamac-aur", INSTALL),
    ("Check for upgrades", "outdated", "-Qu", NETWORK),
    ("Package details", "info firefox", "-Si firefox", LOCAL),
    ("Search, with the AUR", "search wallpaperengine", "-Ss wallpaperengine", NETWORK),
    ("Search and pick", "firefox", "firefox", NETWORK),
    ("Install from the repositories", "install htop", "-S htop", INSTALL),
    ("List packages that aren't in a repository", "list --foreign", "-Qm", LOCAL),
    ("List a package's files", "files bash", "-Ql bash", LOCAL),
    ("List installed packages", "list", "-Q", LOCAL),
]
UPGRADE = ("Upgrade, nothing new", "update --yes", "-Syu --noconfirm", NETWORK)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runs", type=int, default=30, help="of local commands; others run 6 or 8 times")
    parser.add_argument("--upgrade", action="store_true", help="time a real full upgrade instead; only in a container")
    parser.add_argument("--out", default=str(ROOT / "build/verify/bench.json"))
    options = parser.parse_args()
    tools = {"argh": os.environ.get("ARGH") or str(ROOT / "build/argh"), "yay": os.environ.get("YAY") or shutil.which("yay"), "paru": os.environ.get("PARU") or shutil.which("paru")}
    tools = {k: v for k, v in tools.items() if v}
    lab = pathlib.Path(tempfile.mkdtemp(prefix="argghh-verify-", dir="/var/tmp"))
    mark, sudo = lab / "started", lab / "sudo"
    sudo.write_text(f'#!/bin/bash\n[ -s "{mark}" ] || echo "$EPOCHREALTIME" >"{mark}"\nexec {SHIMS}/sudo "$@"\n')
    sudo.chmod(0o755)
    shims = ["--sudo", str(sudo), *(w for n in ("pacman", "makepkg", "gpg") for w in (f"--{n}", str(SHIMS / n)))]
    clean = {k: v for k, v in os.environ.items() if k not in ("XDG_CACHE_HOME", "XDG_CONFIG_HOME", "XDG_STATE_HOME", "XDG_DATA_HOME", "AURDEST", "PACMAN_AUTH")}

    def once(tool, words, home):
        mark.write_text("")
        env = {**clean, "HOME": str(home), "VERIFY_LOG": str(home / "log")}
        started = time.time()
        subprocess.run([tools[tool], *words], env=env, cwd=home, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ended = float(mark.read_text() or time.time())
        return (ended - started) * 1000

    homes = {}
    for tool in tools:
        homes[tool] = lab / tool
        homes[tool].mkdir()
        for words in (["-Pc"], ["-Ss", "--repo", "zlib"]):
            once(tool, words, homes[tool])
    order, results = random.Random(7), []
    for name, plain, flags, kind in [UPGRADE] if options.upgrade else CASES:
        runs = {LOCAL: options.runs, NETWORK: 8, INSTALL: 6}[kind]
        samples = {k: [] for k in tools}
        for turn in range(runs + (kind == LOCAL)):
            for tool in order.sample(list(tools), len(tools)):
                words, home = (plain if tool == "argh" else flags).split(), homes[tool]
                if kind == INSTALL:
                    words, home = [*words, "--noconfirm", *shims], lab / "fresh"
                    shutil.copytree(homes[tool], home, symlinks=True)
                took = once(tool, words, home)
                if turn or kind != LOCAL:
                    samples[tool].append(round(took, 3))
                if kind == INSTALL:
                    shutil.rmtree(home)
                if kind != LOCAL:
                    time.sleep(1.5)
        middle = {k: statistics.median(v) for k, v in samples.items()}
        results.append({"name": name, "argh": plain, "others": flags, "runs": runs, "median_ms": {k: round(v, 2) for k, v in middle.items()}, "samples_ms": samples})
        print(f"{name:42}" + "".join(f"{k} {v:7.1f} ms{'' if k == 'argh' else f' ({v / middle["argh"]:.1f}x)':9}" for k, v in middle.items()), flush=True)
    shutil.rmtree(lab, ignore_errors=True)
    versions = {k: subprocess.run([v, "-V"], capture_output=True, text=True).stdout.strip().splitlines()[-1].strip() for k, v in tools.items()}
    cpu = next((l.split(":")[1].strip() for l in open("/proc/cpuinfo") if l.startswith("model name")), "")
    out = pathlib.Path(options.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"date": time.strftime("%Y-%m-%d"), "cpu": cpu, "kernel": platform.release(), "versions": versions, "results": results}, indent=1) + "\n")


sys.exit(main())
