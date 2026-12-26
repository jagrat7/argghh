PREFIX ?= /usr/local
DESTDIR ?=
BLOOD ?= blood

.PHONY: deps build test verify verify-quick fuzz package install uninstall

deps:
	$(BLOOD) pkg fetch

build: deps
	mkdir -p build
	$(BLOOD) build -o build/argh

test: deps
	$(BLOOD) check
	$(BLOOD) test

# What needs neither yay nor the network: broken input, broken machines and the sanitizers. About a minute.
verify-quick: build
	$(BLOOD) lint
	scripts/verify/faults
	scripts/verify/sanitize
	scripts/verify/completions
	$(BLOOD) test --seeds 1000:300 -k "nothing happens silently" -k "a plan that removes"

fuzz: deps
	scripts/verify/fuzz 3

verify: build
	scripts/verify/argghh-verify doctor
	scripts/verify/argghh-verify read
	scripts/verify/argghh-verify install
	scripts/verify/argghh-verify menus
	scripts/verify/argghh-verify repos
	scripts/verify/same-as-pacman

# What a release and the AUR need, from the program that is already built. Not as root.
package:
	scripts/package

install:
	install -Dm755 build/argh $(DESTDIR)$(PREFIX)/bin/argh
	install -Dm644 doc/argh.8 $(DESTDIR)$(PREFIX)/share/man/man8/argh.8
	install -Dm644 completions/argh.bash $(DESTDIR)$(PREFIX)/share/bash-completion/completions/argh
	install -Dm644 completions/argh.fish $(DESTDIR)$(PREFIX)/share/fish/vendor_completions.d/argh.fish
	install -Dm644 completions/_argh $(DESTDIR)$(PREFIX)/share/zsh/site-functions/_argh
	install -Dm644 meta/yay.d.lua $(DESTDIR)$(PREFIX)/share/argh/meta/yay.d.lua

uninstall:
	rm -f $(DESTDIR)$(PREFIX)/bin/argh $(DESTDIR)$(PREFIX)/share/man/man8/argh.8
	rm -f $(DESTDIR)$(PREFIX)/share/bash-completion/completions/argh
	rm -f $(DESTDIR)$(PREFIX)/share/fish/vendor_completions.d/argh.fish $(DESTDIR)$(PREFIX)/share/zsh/site-functions/_argh
	rm -rf $(DESTDIR)$(PREFIX)/share/argh
