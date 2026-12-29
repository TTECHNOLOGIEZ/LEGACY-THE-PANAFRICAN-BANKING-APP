# LEGACY implementation status

This branch is the isolated implementation branch for the 25 December 2026 development specification.

## Safety baseline
- Production `main` was not modified.
- Existing backup branches are retained.
- The existing globe animation and motion components are preserved.
- Live remittance and real-money transfer processing remain disabled.
- Google Drive is intentionally not configured yet.

## First merged slice
- Updated customer-facing homepage wording to “Send money across borders”.
- Removed Johannesburg from destination examples.
- Removed the public comparison/card-lab section from the homepage composition.
- Replaced wallet-oriented primary navigation with Send, Recipients, Activity, and management navigation.
- Added persisted EN/DE/FR language selection foundation.
- Retained the demo notice and illustrative quote behavior.

Further backend, compliance, provider, administration, receipt, PWA, and end-to-end test work must remain on this branch until reviewed and approved for release.
