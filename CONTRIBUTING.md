# Contributing to Flick Jailbreak Command Center

Thank you for your interest in Flick. The project is currently in its foundation stage; the contribution process will evolve as the application stack and release process are established.

## Before opening a change

1. Read the [Master Requirements](docs/requirements/MASTER_REQUIREMENTS.md), [Master Architecture](docs/architecture/MASTER_ARCHITECTURE.md), and [Capability Registry](docs/capabilities/CAPABILITY_REGISTRY.md).
2. Confirm that the change does not silently remove one of the eight original workspace areas or the 19 mandatory foundation skills.
3. For new capabilities, assign a new stable ID; never reuse an ID.
4. For dependencies, record version, upstream, license and attribution in THIRD_PARTY_NOTICES.md.
5. Never commit API keys, credentials, private data, generated secrets or user datasets.

## Pull request expectations

- Explain the user problem and intended behavior.
- List files/components changed.
- Include tests, commands and actual results.
- Include screenshots for user-interface changes at relevant viewport sizes.
- Document security implications, permission scopes and migration/rollback behavior.
- State known limitations and anything not verified.

## Review policy

Changes must meet the applicable quality gates. A passing build alone does not establish runtime correctness. Security-sensitive changes require explicit threat and permission review. Do not claim compatibility with a platform without evidence.

## License

By submitting a contribution, you confirm you have the right to submit it. No transfer of copyright or additional license grant is implied by this document; a separate written agreement may be required. The repository owner must establish a legally reviewed contributor agreement before accepting external contributions to proprietary components.
