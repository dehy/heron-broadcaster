#!/bin/sh
# SPDX-License-Identifier: AGPL-3.0-or-later
#
# Trusts the addresses and networks of HERON_HLS_TRUSTED_PROXY, separated by
# commas, for the listener's own address (docs/hls.md). Run by the nginx
# image's entrypoint when heron-hls starts; nginx refuses to start on a
# wrong address.

printf '%s' "${HERON_HLS_TRUSTED_PROXY:-}" | tr ',' '\n' | sed -e 's/[[:space:]]//g' -e '/^$/d' \
    -e 's/.*/set_real_ip_from &;/' >/etc/nginx/conf.d/trusted-proxies.conf
