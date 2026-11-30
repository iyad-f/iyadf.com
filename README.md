<!--
SPDX-FileCopyrightText: 2026 Iyad
SPDX-License-Identifier: Apache-2.0
-->

# iyadzargar.com

My personal website [iyadzargar.com](https://iyadzargar.com).

## Development

Prerequisites:

- Go 1.26+
- [pre-commit](https://pre-commit.com)
- [golangci-lint](https://golangci-lint.run) v2
- [Tailwind CSS standalone CLI](https://tailwindcss.com/blog/standalone-cli)

```sh
make setup   # install git hooks and download dependencies
make dev     # run with live reload at http://localhost:8080
```

## The shared proxy

Caddy runs as this server's shared proxy, from `proxy/`, and imports one site file per
project. This site's routes are `caddy/iyadzargar.com.caddy`.

## Use of AI

The frontend of this site is written with the help of AI. I'm not really that into writing
frontend code, so I'd rather not spend my time on it :)

## License

Licensed under the [Apache License 2.0](LICENSE).
