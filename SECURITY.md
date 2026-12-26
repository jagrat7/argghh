# Security

Report a vulnerability in argghh through [a private advisory](https://github.com/jagrat7/argghh/security/advisories/new). Please don't report it to yay's maintainers, who don't work on this program.

What argghh relies on:

- `pacman`, run through `sudo`, for every change to the system. argghh never writes to pacman's databases.
- The system's libcurl for HTTPS. Blood's own TLS is unaudited and isn't used.
- You, to review PKGBUILDs. They run code on your machine.
