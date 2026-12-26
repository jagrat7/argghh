# Search

Search finds packages in the pacman repositories and the AUR at the same time, and ranks them together.

## Sub-features

- `search-list` prints results with sizes, votes and what is installed.
- `search-pattern` treats special characters as a regular expression in the repositories.
- `search-menu` numbers the results and installs what you pick.
- `search-scope` limits a search to the repositories or the AUR.

## How to get to it (user POV)

- `argh -Ss <words>`, or `-Ssq` for names only.
- `argh <words>` for the number menu.
- `--repo`, `--aur`, `--sortby <field>`, `--searchby <field>`, `--topdown` and `--singlelineresults` change what is shown.

## Driving it with argghh-verify

Preconditions: the baseline, and network access for the AUR.

- **Compare lists.** Run `verify read search`. Every case prints `ok`.
- **Pick from the menu.** Run `verify menus pick-one pick-none pick-range`. Each prints `ok`, and `pick-range` records a `-S` command with two repository packages.
- **See the index being rebuilt.** Run `rm -r ~/.cache/argh/.index`, then `build/argh -Ss --repo linux`. The results are the same, and the folder is back.

## Gotchas

- `same, ties in another order` is a pass. Results with equal scores have no fixed order in yay.
- Votes change while you test. Repeat a single differing AUR case before calling it a bug.
