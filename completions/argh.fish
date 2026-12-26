# vim:fdm=marker foldlevel=0 tabstop=2 shiftwidth=2 filetype=fish
# Original Author for pacman: Giorgio Lando <patroclo7@gmail.com>
# Updated for argh by jguer

set -l progname argh

# Argh constants
set -l listall "(argh -Pc)"
set -l listpacman "(__fish_print_packages)"
set -l yayspecific '__fish_contains_opt -s Y argh'
set -l webspecific '__fish_contains_opt -s W web'
set -l show '__fish_contains_opt -s P show'
set -l getpkgbuild '__fish_contains_opt -s G getpkgbuild'
set -l build '__fish_contains_opt -s B build'

# Pacman constants
set -l listinstalled "(pacman -Q | string replace ' ' \t)"
set -l listrepos "(__fish_print_pacman_repos)"
set -l listgroups "(pacman -Sg)\t'Package Group'"

# pacman's flags, which don't go with the plain-word commands
set -l flagged '__fish_contains_opt -s S -s D -s Q -s R -s U -s T -s F -s Y -s W -s P -s G -s B database query sync remove upgrade deptest files show getpkgbuild web argh build'
set -l noopt 'not begin; __fish_contains_opt -s S -s D -s Q -s R -s U -s T -s F -s Y -s W -s P -s G -s B database query sync remove upgrade deptest files show getpkgbuild web argh build; or __fish_seen_subcommand_from install add i get remove uninstall rm delete del erase update upgrade up outdated updates search find info show view details list ls installed files contents owner owns autoremove prune orphans clean cleanup autoclean build make source src pkgbuild stats statistics config settings setup purge news help; end'
set -l database '__fish_contains_opt -s D database'
set -l query '__fish_contains_opt -s Q query'
set -l remove '__fish_contains_opt -s R remove'
set -l sync '__fish_contains_opt -s S sync'
set -l upgrade '__fish_contains_opt -s U upgrade'
set -l files '__fish_contains_opt -s F files'



complete -c $progname -e
complete -c $progname -f

# Commands
complete -c $progname -n __fish_is_first_token -a install -d 'Install a package, or a .pkg.tar.zst file'
complete -c $progname -n __fish_is_first_token -a remove -d 'Remove a package, and dependencies nothing else needs'
complete -c $progname -n __fish_is_first_token -a purge -d 'Remove a package like remove does, and its system settings files'
complete -c $progname -n __fish_is_first_token -a update -d 'Upgrade everything'
complete -c $progname -n __fish_is_first_token -a outdated -d 'List packages that have an upgrade'
complete -c $progname -n __fish_is_first_token -a search -d 'Search by name and description'
complete -c $progname -n __fish_is_first_token -a info -d 'Show a package\'s details'
complete -c $progname -n __fish_is_first_token -a list -d 'List installed packages'
complete -c $progname -n __fish_is_first_token -a files -d 'List the files of an installed package'
complete -c $progname -n __fish_is_first_token -a owner -d 'Show which package a file belongs to'
complete -c $progname -n __fish_is_first_token -a autoremove -d 'Remove dependencies nothing needs'
complete -c $progname -n __fish_is_first_token -a clean -d 'Delete old downloads'
complete -c $progname -n __fish_is_first_token -a build -d 'Build and install a PKGBUILD you have'
complete -c $progname -n __fish_is_first_token -a source -d 'Download a package\'s build files'
complete -c $progname -n __fish_is_first_token -a news -d 'Show new Arch news'
complete -c $progname -n __fish_is_first_token -a stats -d 'Show statistics about installed packages'
complete -c $progname -n __fish_is_first_token -a config -d 'Print the settings in use'
complete -c $progname -n __fish_is_first_token -a setup -d 'Upgrade from the repositories and remove packages without your password'
complete -c $progname -n __fish_is_first_token -a help -d 'Show help'
complete -c $progname -n '__fish_seen_subcommand_from install add i get info show view details source src pkgbuild' -xa "$listall"
complete -c $progname -n '__fish_seen_subcommand_from remove uninstall rm delete del erase purge files contents list ls installed' -xa "$listinstalled"
complete -c $progname -n '__fish_seen_subcommand_from build make' -xa "(__fish_complete_directories)"
complete -c $progname -n '__fish_seen_subcommand_from owner owns install add i get' -F
complete -c $progname -n '__fish_seen_subcommand_from help' -xa "install remove purge update outdated search info list files owner autoremove clean build source news stats config setup flags"
complete -c $progname -n "not $flagged" -s h -l help -d "Show help"

complete -c $progname -n '__fish_seen_subcommand_from install add i get' -l needed -d "Skip packages that are already up to date"
complete -c $progname -n '__fish_seen_subcommand_from install add i get' -l rebuild -d "Build an AUR package again"
complete -c $progname -n '__fish_seen_subcommand_from install add i get' -l asdeps -d "Mark it as a dependency"
complete -c $progname -n '__fish_seen_subcommand_from install add i get' -l downloadonly -d "Download it, but don't install it"
complete -c $progname -n '__fish_seen_subcommand_from install add i get' -l aur -d "Only use the AUR"
complete -c $progname -n '__fish_seen_subcommand_from install add i get' -l repo -d "Only use the repositories"
complete -c $progname -n '__fish_seen_subcommand_from install add i get' -s y -l yes -d "Don't ask, go with the defaults"
complete -c $progname -n '__fish_seen_subcommand_from remove uninstall rm delete del erase' -l nosave -d "Delete its system settings files too"
complete -c $progname -n '__fish_seen_subcommand_from remove uninstall rm delete del erase' -l cascade -d "Also remove packages that need it"
complete -c $progname -n '__fish_seen_subcommand_from remove uninstall rm delete del erase' -s y -l yes -d "Don't ask, go with the defaults"
complete -c $progname -n '__fish_seen_subcommand_from purge' -l cascade -d "Also remove packages that need it"
complete -c $progname -n '__fish_seen_subcommand_from purge' -s y -l yes -d "Don't ask, go with the defaults"
complete -c $progname -n '__fish_seen_subcommand_from update upgrade up' -l ignore -d "Leave a package out" -xa "$listinstalled"
complete -c $progname -n '__fish_seen_subcommand_from update upgrade up' -l devel -d "Check -git packages for new commits"
complete -c $progname -n '__fish_seen_subcommand_from update upgrade up' -l aur -d "Only use the AUR"
complete -c $progname -n '__fish_seen_subcommand_from update upgrade up' -l repo -d "Only use the repositories"
complete -c $progname -n '__fish_seen_subcommand_from update upgrade up' -s y -l yes -d "Don't ask, go with the defaults"
complete -c $progname -n '__fish_seen_subcommand_from outdated updates' -l devel -d "Check -git packages for new commits"
complete -c $progname -n '__fish_seen_subcommand_from outdated updates' -l aur -d "Only use the AUR"
complete -c $progname -n '__fish_seen_subcommand_from outdated updates' -l repo -d "Only use the repositories"
complete -c $progname -n '__fish_seen_subcommand_from search find' -l quiet -d "Print names only"
complete -c $progname -n '__fish_seen_subcommand_from search find' -l aur -d "Only use the AUR"
complete -c $progname -n '__fish_seen_subcommand_from search find' -l repo -d "Only use the repositories"
complete -c $progname -n '__fish_seen_subcommand_from info show view details' -l aur -d "Only use the AUR"
complete -c $progname -n '__fish_seen_subcommand_from info show view details' -l repo -d "Only use the repositories"
complete -c $progname -n '__fish_seen_subcommand_from list ls installed' -l explicit -d "Only packages you asked for"
complete -c $progname -n '__fish_seen_subcommand_from list ls installed' -l foreign -d "Only packages that aren't in a repository"
complete -c $progname -n '__fish_seen_subcommand_from autoremove prune orphans' -s y -l yes -d "Don't ask, go with the defaults"
complete -c $progname -n '__fish_seen_subcommand_from clean cleanup autoclean' -l all -d "Delete all of them"
complete -c $progname -n '__fish_seen_subcommand_from clean cleanup autoclean' -s y -l yes -d "Don't ask, go with the defaults"
complete -c $progname -n '__fish_seen_subcommand_from build make' -s y -l yes -d "Don't ask, go with the defaults"
complete -c $progname -n '__fish_seen_subcommand_from source src pkgbuild' -l print -d "Print the PKGBUILD instead"
complete -c $progname -n '__fish_seen_subcommand_from source src pkgbuild' -l force -d "Replace a folder that is already there"
complete -c $progname -n '__fish_seen_subcommand_from source src pkgbuild' -l aur -d "Only use the AUR"
complete -c $progname -n '__fish_seen_subcommand_from source src pkgbuild' -l repo -d "Only use the repositories"
complete -c $progname -n '__fish_seen_subcommand_from news' -l all -d "Show older news too"
complete -c $progname -n '__fish_seen_subcommand_from setup' -l undo -d "Ask for it again"

# Primary operations
complete -c $progname -s D -f -l database -n "$noopt || $database" -d 'Modify the package database'
complete -c $progname -s Q -f -l query -n "$noopt || $query" -d 'Query the package database'
complete -c $progname -s R -f -l remove -n "$noopt || $remove" -d 'Remove packages from the system'
complete -c $progname -s S -f -l sync -n "$noopt || $sync" -d 'Synchronize packages'
complete -c $progname -s T -f -l deptest -n "$noopt" -d 'Check dependencies'
complete -c $progname -s U -l upgrade -n "$noopt || $upgrade" -d 'Upgrade or add a local package'
complete -c $progname -s F -f -l files -n "$noopt || $files" -d 'Query the files database'
complete -c $progname -s B -f -l build -n "$noopt" -d 'Build from a local PKGBUILD'
complete -c $progname -s V -f -l version -d 'Display version and exit'
complete -c $progname -s h -f -l help -d 'Display help'

# General options
# Only offer these once a command has been given so they get prominent display
complete -c $progname -n "$flagged" -s b -l dbpath -d 'Alternate database location' -xa "(__fish_complete_directories)"
complete -c $progname -n "$flagged" -s r -l root -d 'Alternate installation root' -xa "(__fish_complete_directories)"
complete -c $progname -n "$flagged" -s v -l verbose -d 'Output more status messages' -f
complete -c $progname -n "$flagged" -l arch -d 'Alternate architecture' -f
complete -c $progname -n "$flagged" -l cachedir -d 'Alternate package cache location' -xa "(__fish_complete_directories)"
complete -c $progname -n "$flagged" -l color -d 'Colorize the output' -fa '{auto,always,never}'
complete -c $progname -n "$flagged" -l config -d 'Alternate config file' -rF
complete -c $progname -n "$flagged" -l confirm -d 'Always ask for confirmation' -f
complete -c $progname -n "$flagged" -l debug -d 'Display debug messages' -f
complete -c $progname -n "$flagged" -l disable-download-timeout -d 'Use relaxed timeouts for download' -f
complete -c $progname -n "$flagged" -l gpgdir -d 'Alternate home directory for GnuPG' -xa "(__fish_complete_directories)"
complete -c $progname -n "$flagged" -l hookdir -d 'Alternate hook location' -xa "(__fish_complete_directories)"
complete -c $progname -n "$flagged" -l logfile -d 'Alternate log file'
complete -c $progname -n "$flagged" -l noconfirm -d 'Bypass any confirmation' -f
complete -c $progname -n "$flagged" -l sysroot -d 'Operate on a mounted guest system (root-only)' -xa "(__fish_complete_directories)"

# File, query, sync options (files, query, sync)
for condition in files query sync
    complete -c $progname -n "$$condition" -s q -l quiet -d 'Show less information' -f
end

# Transaction options (sync, remove, upgrade)
for condition in sync remove upgrade
    complete -c $progname -n "$$condition" -s d -l nodeps -d 'Skip [all] dependency checks' -f
    complete -c $progname -n "$$condition" -s p -l print -d 'Dry run, only print targets' -f
    complete -c $progname -n "$$condition" -l assume-installed -d 'Add a virtual package to satisfy dependencies' -f
    complete -c $progname -n "$$condition" -l dbonly -d 'Modify database entry only' -f
    complete -c $progname -n "$$condition" -l noprogressbar -d 'Do not display progress bar' -f
    complete -c $progname -n "$$condition" -l noscriptlet -d 'Do not execute install script' -f
    complete -c $progname -n "$$condition" -l print-format -d 'Specify printf-like format' -x
end

# File and query options (files, query)
for condition in files query
    complete -c $progname -n "$$condition" -s l -l list -d 'List the files owned by PACKAGE' -f
end

# File and sync options (files, sync)
for condition in files sync
    complete -c $progname -n "$$condition" -s y -l refresh -d 'Download fresh package databases [force]' -f
end

# Query and sync options (query, sync)
for condition in query sync
    complete -c $progname -n "$$condition" -s g -l groups -d 'Display members of [all] package GROUP' -xa "$listgroups"
end

# Sync and upgrade options (sync, upgrade)
for condition in sync upgrade
    complete -c $progname -n "$$condition" -l asdeps -d 'Install packages as non-explicitly installed' -f
    complete -c $progname -n "$$condition" -l asexplicit -d 'Install packages as explicitly installed' -f
    complete -c $progname -n "$$condition" -l ignore -d 'Ignore a package upgrade (can be used more than once)' -xa "$listall"
    complete -c $progname -n "$$condition" -l ignoregroup -d 'Ignore a group upgrade (can be used more than once)' -xa "$listgroups"
    complete -c $progname -n "$$condition" -l needed -d 'Do not reinstall up to date packages' -f
    complete -c $progname -n "$$condition" -l overwrite -d 'Overwrite conflicting files (can be used more than once)' -rF
end

# Database options
set -l has_db_opt '__fish_contains_opt asdeps asexplicit check -s k'
complete -c $progname -n "$database; and not $has_db_opt" -s k -l check -d 'Check database validity'
complete -c $progname -n "$database" -s q -l quiet -d 'Suppress output of success messages' -f
complete -c $progname -n "$database; and not $has_db_opt" -l asdeps -d 'Mark PACKAGE as dependency' -x
complete -c $progname -n "$database; and not $has_db_opt" -l asexplicit -d 'Mark PACKAGE as explicitly installed' -x
complete -c $progname -n "$has_db_opt; and $database" -xa "$listinstalled"

# File options - since pacman 5
complete -c $progname -n "$files" -s x -l regex -d 'Interpret each query as a regular expression' -f
complete -c $progname -n "$files" -l machinereadable -d 'Print each match in a machine readable output format' -f
complete -c $progname -n "$files" -d Package -xa "$listpacman"

# Query options
complete -c $progname -n "$query" -s c -l changelog -d 'View the change log of PACKAGE' -f
complete -c $progname -n "$query" -s d -l deps -d 'List only non-explicit packages (dependencies)' -f
complete -c $progname -n "$query" -s e -l explicit -d 'List only explicitly installed packages' -f
complete -c $progname -n "$query" -s i -l info -d 'View PACKAGE [backup files] information' -f
complete -c $progname -n "$query" -s k -l check -d 'Check that PACKAGE files exist' -f
complete -c $progname -n "$query" -s m -l foreign -d 'List installed packages not found in sync database' -f
complete -c $progname -n "$query" -s n -l native -d 'list installed packages only found in sync database' -f
complete -c $progname -n "$query" -s o -l owns -d 'Query the package that owns FILE' -rF
complete -c $progname -n "$query" -s p -l file -d 'Query a package file instead of the database' -rF
complete -c $progname -n "$query" -s s -l search -d 'Search locally-installed packages for regexp' -f
complete -c $progname -n "$query" -s t -l unrequired -d 'List only unrequired packages [and optdepends]' -f
complete -c $progname -n "$query" -s u -l upgrades -d 'List only out-of-date packages' -f
complete -c $progname -n "$query" -d 'Installed package' -xa "$listinstalled"

# Remove options
complete -c $progname -n "$remove" -s c -l cascade -d 'Also remove packages depending on PACKAGE' -f
complete -c $progname -n "$remove" -s n -l nosave -d 'Ignore file backup designations' -f
complete -c $progname -n "$remove" -s s -l recursive -d 'Also remove dependencies of PACKAGE' -f
complete -c $progname -n "$remove" -s u -l unneeded -d 'Only remove targets not required by PACKAGE' -f
complete -c $progname -n "$remove" -d 'Installed package' -xa "$listinstalled"

# Sync options
complete -c $progname -n "$sync" -s c -l clean -d 'Remove [all] packages from cache' -f
complete -c $progname -n "$sync" -s i -l info -d 'View PACKAGE [extended] information' -f
complete -c $progname -n "$sync" -s l -l list -d 'List all packages in REPOSITORY' -xa "$listrepos"
complete -c $progname -n "$sync" -s s -l search -d 'Search remote repositories for regexp' -f
complete -c $progname -n "$sync" -s u -l sysupgrade -d 'Upgrade all packages that are out of date'
complete -c $progname -n "$sync" -s w -l downloadonly -d 'Only download the target packages'
complete -c $progname -n "$sync" -xa "$listall $listgroups"

# Upgrade options
# Theoretically, pacman reads packages in all formats that libarchive supports
# In practice, it's going to be tar.xz, tar.gz, tar.zst, or just pkg.tar (uncompressed pkg)
complete -c $progname -n "$upgrade" -xa '(__fish_complete_suffix pkg.tar.zst; __fish_complete_suffix pkg.tar.xz; __fish_complete_suffix pkg.tar.gz; __fish_complete_suffix pkg.tar;)' -d 'Package file'


# Argh operations
complete -c $progname -s Y -f -l argh -n "$noopt || $yayspecific" -d 'Argh specific operations'
complete -c $progname -s P -f -l show -n "$noopt || $show" -d 'Print information'
complete -c $progname -s G -f -l getpkgbuild -n "$noopt || $getpkgbuild" -d 'Get PKGBUILD from ABS or AUR'
complete -c $progname -s W -f -l web -n "$noopt || $webspecific" -d 'Web operations'

# Web options
complete -c $progname -n "$webspecific" -s v -l vote -d 'Vote for AUR packages' -f
complete -c $progname -n "$webspecific" -s u -l unvote -d 'Unvote for AUR packages' -f
complete -c $progname -n "$webspecific" -xa "$listall"

# New options
complete -c $progname -n "$flagged" -s a -l aur -d 'Assume targets are from the AUR' -f
complete -c $progname -n "$flagged" -s N -l repo -d 'Assume targets are from the repositories' -f

# Argh options
complete -c $progname -n "$yayspecific" -s c -l clean -d 'Remove unneeded dependencies' -f
complete -c $progname -n "$yayspecific" -l gendb -d 'Generate development package DB' -f

# Show options
complete -c $progname -n "$show" -s c -l complete -d 'Print a list of all AUR and repo packages' -f
#complete -c $progname -n "$show" -s f -l fish -d 'During complete adjust the output for the fish shell' -f
complete -c $progname -n "$show" -s d -l defaultconfig -d 'Print default argh configuration' -f
complete -c $progname -n "$show" -s g -l currentconfig -d 'Print current argh configuration' -f
complete -c $progname -n "$show" -s s -l stats -d 'Display system package statistics' -f
complete -c $progname -n "$show" -s w -l news -d 'Print arch news' -f
complete -c $progname -n "$show" -s q -l quiet -d 'Do not print news description' -f

# Getpkgbuild options
complete -c $progname -n "$getpkgbuild" -s f -l force -d 'Force download for existing ABS packages' -f
complete -c $progname -n "$getpkgbuild" -xa "$listall"
complete -c $progname -n "$getpkgbuild" -s p -l print -d 'Print pkgbuild of packages' -f

# Permanent configuration settings
complete -c $progname -n "$flagged" -l save -d 'Save current arguments to argh permanent configuration' -f
complete -c $progname -n "$flagged" -l aururl -d 'Set an alternative AUR URL' -x
complete -c $progname -n "$flagged" -l aurrpcurl -d 'Set an alternative URL for the AUR /rpc endpoint' -x
complete -c $progname -n "$flagged" -l builddir -d 'Directory to use for Building AUR Packages' -r
complete -c $progname -n "$flagged" -l editor -d 'Editor to use' -r
complete -c $progname -n "$flagged" -l editorflags -d 'Editor flags to use' -x
complete -c $progname -n "$flagged" -l makepkg -d 'Makepkg command to use' -r
complete -c $progname -n "$flagged" -l pacman -d 'Pacman command to use' -r
complete -c $progname -n "$flagged" -l git -d 'Git command to use' -r
complete -c $progname -n "$flagged" -l gitflags -d 'Git flags to use' -x
complete -c $progname -n "$flagged" -l gpg -d 'Gpg command to use' -r
complete -c $progname -n "$flagged" -l config -d 'The pacman config file to use' -r
complete -c $progname -n "$flagged" -l makepkgconf -d 'Use custom makepkg.conf location' -r
complete -c $progname -n "$flagged" -l nomakepkgconf -d 'Use default makepkg.conf' -f
complete -c $progname -n "$flagged" -l requestsplitn -d 'Max amount of packages to query per AUR request' -x
complete -c $progname -n "$flagged" -l completioninterval -d 'Refresh interval for completion cache' -x
complete -c $progname -n "$flagged" -l sortby -d 'Sort AUR results by a specific field during search' -xa "{votes,popularity,name,base,submitted,modified}"
complete -c $progname -n "$flagged" -l searchby -d 'Search for AUR packages by querying the specified field' -xa "{name,name-desc,maintainer,depends,checkdepends,makedepends,optdepends}"
complete -c $progname -n "$flagged" -l answerclean -d 'Set a predetermined answer for the clean build menu' -xa "{All,None,Installed,NotInstalled}"
complete -c $progname -n "$flagged" -l answerdiff -d 'Set a predetermined answer for the edit diff menu' -xa "{All,None,Installed,NotInstalled}"
complete -c $progname -n "$flagged" -l answeredit -d 'Set a predetermined answer for the edit pkgbuild menu' -xa "{All,None,Installed,NotInstalled}"
complete -c $progname -n "$flagged" -l answerupgrade -d 'Set a predetermined answer for the upgrade menu' -x
complete -c $progname -n "$flagged" -l noanswerclean -d 'Unset the answer for the clean build menu' -f
complete -c $progname -n "$flagged" -l noanswerdiff -d 'Unset the answer for the diff menu' -f
complete -c $progname -n "$flagged" -l noansweredit -d 'Unset the answer for the edit pkgbuild menu' -f
complete -c $progname -n "$flagged" -l noanswerupgrade -d 'Unset the answer for the upgrade menu' -f
complete -c $progname -n "$flagged" -l cleanmenu -d 'Give the option to clean build PKGBUILDS' -f
complete -c $progname -n "$flagged" -l diffmenu -d 'Give the option to show diffs for build files' -f
complete -c $progname -n "$flagged" -l editmenu -d 'Give the option to edit/view PKGBUILDS' -f
complete -c $progname -n "$flagged" -l askremovemake -d 'Ask to remove make deps after install' -f
complete -c $progname -n "$flagged" -l askyesremovemake -d 'Ask to remove make deps after install(with "Y" as default)' -f
complete -c $progname -n "$flagged" -l removemake -d 'Remove make deps after install' -f
complete -c $progname -n "$flagged" -l noremovemake -d 'Do not remove make deps after install' -f
complete -c $progname -n "$flagged" -l topdown -d 'Shows repository packages first and then aur' -f
complete -c $progname -n "$flagged" -l bottomup -d 'Shows aur packages first and then repository' -f
complete -c $progname -n "$flagged" -l singlelineresults -d 'List each search result on its own line' -f
complete -c $progname -n "$flagged" -l doublelineresults -d 'List each search result on two lines, like pacman' -f
complete -c $progname -n "$flagged" -l devel -d 'Check -git/-svn/-hg development version' -f
complete -c $progname -n "$flagged" -l cleanafter -d 'Clean package sources after successful build' -f
complete -c $progname -n "$flagged" -l keepsrc -d 'Keep pkg/ and src/ after building packages' -f
complete -c $progname -n "$flagged" -l review -d 'Ask one question per install, or show menus' -xa 'once menus'
complete -c $progname -n "$flagged" -l separatesources -d 'Separate query results by source, AUR and sync' -f
complete -c $progname -n "$flagged" -l redownload -d 'Redownload PKGBUILD of package even if up-to-date' -f
complete -c $progname -n "$flagged" -l redownloadall -d 'Redownload PKGBUILD of package and deps even if up-to-date' -f
complete -c $progname -n "$flagged" -l noredownload -d 'Do not redownload up-to-date PKGBUILDs' -f
complete -c $progname -n "$flagged" -l provides -d 'Look for matching providers when searching for packages' -f
complete -c $progname -n "$flagged" -l pgpfetch -d 'Prompt to import PGP keys from PKGBUILDs' -f
complete -c $progname -n "$flagged" -l useask -d 'Automatically resolve conflicts using pacmans ask flag' -f
complete -c $progname -n "$flagged" -l combinedupgrade -d 'Refresh then perform the repo and AUR upgrade together' -f
complete -c $progname -n "$flagged" -l batchinstall -d 'Build multiple AUR packages then install them together' -f
complete -c $progname -n "$flagged" -l rebuild -d 'Always build target packages' -f
complete -c $progname -n "$flagged" -l rebuildall -d 'Always build all AUR packages' -f
complete -c $progname -n "$flagged" -l rebuildtree -d 'Always build all AUR packages even if installed' -f
complete -c $progname -n "$flagged" -l norebuild -d 'Skip package build if in cache and up to date' -f
complete -c $progname -n "$flagged" -l mflags -d 'Pass the following options to makepkg' -x
complete -c $progname -n "$flagged" -l gpgflags -d 'Pass the following options to gpg' -x
complete -c $progname -n "$flagged" -l sudo -d 'The command to use for sudo calls' -r
complete -c $progname -n "$flagged" -l sudoflags -d 'Pass arguments to sudo' -x
complete -c $progname -n "$flagged" -l sudoloop -d 'Loop sudo calls in the background to avoid timeout' -f
