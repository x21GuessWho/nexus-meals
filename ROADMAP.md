# Roadmap

## First prototype

- [x] Expo + React Native + TypeScript project in its own folder
- [x] Dashboard, recipes, five-day planning, pantry and shopping
- [x] Deterministic nutrition and food diary
- [x] Local persistence and backup/restore
- [x] Shared design system and launchers
- [x] Barcode capture, public product lookup and saved-product matching
- [x] Native label-reader source, parser and explicit nutrition review
- [x] Native workspace and CocoaPods dependency preparation
- [x] Native Release compilation with embedded JavaScript and Personal Team selection
- [x] Signed standalone Release installation and successful launch on the actual iPhone
- [ ] Physical-device camera, label-recognition and airplane-mode acceptance checks

## Before relying on it away from home

- Rebuild/reinstall when the free Personal Team provisioning expires; keep signing material out of Git.
- Verify launch and data access in airplane mode with the Mac switched off.
- Test keyboard, font scaling, safe areas, interruptions and persistence across force-close and restart.

## Later, only after the core test drive

- Editable existing food catalog entries and optional pantry consumption tracking.
- Verified native Apple on-device AI availability and an optional provider boundary.
- Validated appliance-specific recipe instructions rather than generated pressure times.
- Optional cloud backup/sync only if needed.
