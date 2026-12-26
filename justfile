[private]
default:
    @just --list --unsorted

[private]
deps:
    blood pkg fetch

# Blood builds for processors from about 2013 on, unless it is told otherwise.

# Build argghh into build/argh, for any x86-64 processor
build: deps
    mkdir -p build
    BLOOD_CPU=generic blood build -o build/argh

# Install the built program, by default into /usr/local
install prefix="/usr/local":
    install -Dm755 build/argh "{{prefix}}/bin/argh"
    install -Dm644 doc/argh.8 "{{prefix}}/share/man/man8/argh.8"
    install -Dm644 completions/argh.bash "{{prefix}}/share/bash-completion/completions/argh"
    install -Dm644 completions/argh.fish "{{prefix}}/share/fish/vendor_completions.d/argh.fish"
    install -Dm644 completions/_argh "{{prefix}}/share/zsh/site-functions/_argh"
    install -Dm644 meta/yay.d.lua "{{prefix}}/share/argh/meta/yay.d.lua"

# Remove what install put there
uninstall prefix="/usr/local":
    rm -f "{{prefix}}/bin/argh" "{{prefix}}/share/man/man8/argh.8"
    rm -f "{{prefix}}/share/bash-completion/completions/argh"
    rm -f "{{prefix}}/share/fish/vendor_completions.d/argh.fish" "{{prefix}}/share/zsh/site-functions/_argh"
    rm -rf "{{prefix}}/share/argh"

# Type check and unit tests
test: deps
    blood check
    blood test

# Broken input, failing servers, full disks, killed runs and sanitizers. About a minute
verify-quick: build
    blood lint
    scripts/verify/faults
    scripts/verify/sanitize
    scripts/verify/completions
    blood test --seeds 1000:300 -k "nothing happens silently" -k "a plan that removes"

# Random input, a few seconds per rule
fuzz: deps
    scripts/verify/fuzz 3

# Compare with yay and pacman, changes nothing on your system
verify: build
    scripts/verify/argghh-verify doctor
    scripts/verify/argghh-verify read
    scripts/verify/argghh-verify install
    scripts/verify/argghh-verify menus
    scripts/verify/argghh-verify repos
    scripts/verify/same-as-pacman

# Pack the built program for a release and the AUR. Not as root
package:
    scripts/package
