# Security Policy

## Supported versions

Security fixes are applied to the latest release on the `main` branch. Older, unpublished versions are not maintained.

| Version | Supported |
| --- | --- |
| 1.x | Yes |
| < 1.0 | No |

## Reporting a vulnerability

Please do not report suspected vulnerabilities in a public GitHub issue, discussion or pull request.

Use GitHub's private vulnerability reporting feature for this repository:

1. Open **Security** on the repository page.
2. Select **Report a vulnerability**.
3. Include the affected route/tool, reproduction steps, impact and a suggested mitigation.

If private reporting is unavailable, contact the repository owner privately through the address listed on their public GitHub profile. Do not include real user files containing sensitive information.

## What to include

- affected tool, route or dependency;
- reproducible steps and required browser or file format;
- expected and actual behavior;
- potential impact and severity reasoning;
- any proof-of-concept that does not contain sensitive data.

## Response process

The maintainer will acknowledge a complete report, assess severity, prepare a fix and coordinate disclosure. A fixed response time is not guaranteed, but valid reports are prioritized over routine feature requests.

Please allow time for a patched release before public disclosure.

## Scope and safe handling

Most OmniTools tools process files locally. Nevertheless, malicious files, denial-of-service inputs, XSS through previews, PDF parsing vulnerabilities and serverless abuse are in scope. Do not test against other users, public services or infrastructure you do not own.
