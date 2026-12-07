# HTTPS and Caddy security assessment

Date: 2026-12-07

## Scope and conclusion

This read-only assessment covers the current local Docker HTTPS/Caddy setup,
cookie configuration, proxy-header trust, and direct backend exposure. It is not
a complete application security audit.

The Docker HTTPS path works and improves transport security. HTTP requests to
`bookstack.local` redirected to HTTPS with status 308. The HTTPS frontend and
`/api/health` returned status 200. However, normal certificate validation failed
with `SEC_E_UNTRUSTED_ROOT` in the Windows curl environment. Successful HTTPS
probes used `curl -k`, so they demonstrate TLS service availability, not trusted
server authentication.

## Findings

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟡 MEDIUM | [Caddyfile](./Caddyfile) | 1-2 | Windows does not trust Caddy's internal CA; bypassing certificate warnings weakens server authentication | 10/10 |
| 2 | ⚪ LOW | [docker-compose.yml](./docker-compose.yml) | 51-52 | The backend remains accessible over HTTP on localhost, bypassing Caddy | 10/10 |
| 3 | ⚪ LOW | [01_app.ts](./backend/src/01_app.ts) | 22-25 | Proxy headers are trusted even from direct localhost callers; no authentication bypass was found | 8/10 |

### 1. Internal CA is not trusted by the tested client

Caddy uses `tls internal`. Windows curl rejected its certificate chain because
the issuing root CA was not trusted. Browser trust was not independently tested.
Ignoring certificate warnings prevents reliable server authentication.

Recommended action: verify the identity of this Caddy instance's root certificate
and explicitly approve installation into the intended client's trust store.
Do not disable certificate validation as a permanent solution.

### 2. Direct localhost HTTP access to the backend

The backend publishes its port on `127.0.0.1`. A direct request to
`http://127.0.0.1:3000/health` returned status 200. Host-local clients can bypass
Caddy's HTTPS entry point. This is not demonstrated LAN exposure because the
backend port is bound to loopback.

Recommended action: if direct host access is not required, remove the backend's
published port and use Docker's internal network for proxy traffic.

### 3. Broad proxy-header trust

Koa enables `app.proxy = true`. A host-local client reaching the backend directly
can supply its own `X-Forwarded-*` headers. No security decision depending on
those values, and no authentication bypass, was found in the inspected code.

Recommended action: restrict direct access to the backend so proxy headers come
through the intended proxy, and review header trust before relying on forwarded
addresses or schemes for security decisions.

## Verified improvements

- Caddy serves TLS and redirects HTTP to HTTPS.
- The HTTPS API response includes HSTS.
- Docker configures production mode and `COOKIE_SECURE=true`.
- Cookie configuration specifies `Secure`, `HttpOnly`, and `SameSite=Lax`;
  these flags were verified in code, not an authenticated login response.
- The API's live CORS response allows `https://bookstack.local`, rather than an
  unrestricted origin.
- The backend's published port is bound to loopback.

## Limits

- Development mode uses HTTP and does not have the same transport protection.
- No login was performed; authenticated cookie delivery was not runtime-tested.
- Browser certificate behavior and external-network reachability were not tested.
- No services were started or stopped during the assessment.
- Findings describe the configuration and runtime observed at review time;
  subsequent changes can alter them.

## Evidence

- [Caddy routing and internal TLS configuration](./Caddyfile), lines 1-9.
- [Docker environment and backend port publishing](./docker-compose.yml),
  lines 45-52.
- [Cookie options](./backend/src/config/cookieSettings.ts), lines 5-16.
- [Koa proxy trust and CORS](./backend/src/01_app.ts), lines 22-25 and 34-40.
- [Launch configurations](./.vscode/launch.json), lines 8-20.

No fixes were applied as part of this report.
