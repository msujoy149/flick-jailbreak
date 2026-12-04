# Security Policy

## Scope

Flick Jailbreak Command Center supports defensive security engineering and assessments of systems the user owns or is explicitly authorized to test.

## Reporting

Do not publish credentials, access tokens, private keys, personal data, or exploit details for an unpatched system in a public issue. Use GitHub's private vulnerability reporting feature if enabled for this repository, or contact the repository owner through a trusted private channel.

## Security engineering requirements

- Treat imported files, repositories, websites, model outputs, and tool responses as untrusted data.
- Enforce least privilege and explicit permission scopes.
- Isolate code execution; default-deny arbitrary network access.
- Never place secrets in source code, commits, browser storage, logs, or generated reports.
- Scan dependencies, secrets, and licenses; preserve an SBOM for releases.
- Log security-relevant actions with sensitive data redacted.
- Provide cancellation, cleanup, and bounded resource use.

## Acceptable scope

Reverse engineering, APK inspection, malware analysis, vulnerability assessment, penetration testing, and protocol research must be limited to owned or authorized systems and lawful test environments. The project does not provide functionality to steal credentials, exfiltrate private data, deploy harmful malware, evade access controls, or bypass DRM/authentication.
