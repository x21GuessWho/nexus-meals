# Standalone iPhone test installation

It is appropriate to install this prototype now. Use a **Release** build so the JavaScript and assets are embedded and launching the app does not depend on Metro, Expo Go, your Mac or your Windows PC.

## Verified installation

On 9 November 2026, version 0.2.0 (`com.nexusmeals.prototype`) was built in Release using Xcode 27.2, signed with the approved free Personal Team and installed on the connected iPhone running iOS 27.2.1. The user enabled Developer Mode and trusted their developer certificate on the phone. Xcode then reported the app running, executing its embedded JavaScript and registering `NexusLabelReader`. Camera capture, OCR accuracy, persistence and airplane-mode checks below still require hands-on testing.

## Your Apple account

A free Apple account can sign a personal test app through Xcode. Apple says personal-team provisioning expires after **seven days**, so rebuild/reinstall to continue using it. This is not TestFlight or App Store distribution. See [Apple's personal-team limits](https://developer.apple.com/help/account/basics/about-your-developer-account).

## Before building

1. Complete Xcode's licence and first-run setup yourself. Add your Apple account in **Xcode → Settings → Accounts**; do not share your password in chat.
2. Connect your unlocked iPhone by cable. Confirm **Trust This Computer** on your phone if asked. Enable Developer Mode if Xcode requires it and follow the on-device restart/confirmation prompts yourself.
3. Run **Prepare iPhone Build.command**. This generates the native project, installs its dependencies using the already prepared project-local CocoaPods tools and opens the Xcode workspace. No paid cloud build is involved.
4. In Xcode, select the **NexusMeals** project, its app target and **Signing & Capabilities**. Turn on automatic signing and choose your **Personal Team**. If prompted to create a development certificate or register the phone, review and approve that yourself.
5. Choose your connected iPhone as the run destination. Use **Product → Scheme → Edit Scheme → Run → Info → Build Configuration → Release**. This is important: Debug normally needs the Mac's development server.
6. Press Run. Xcode compiles, signs and installs the app. If iOS blocks the developer certificate, open **Settings → General → VPN & Device Management → Developer App**, select your own account and trust the certificate yourself. Run again after any required trust/Developer Mode steps. Build output and the phone's launch result are the success criteria; generating a project or JavaScript bundle alone is not installation.

Once signing is configured, **Install on iPhone.command** runs a Release build against your selected device with Expo CLI. It deliberately uses `--no-bundler`; it must not install a Metro-dependent Debug app by mistake.

## What to verify on the actual phone

- Launch from the Nexus Meals home-screen icon, not Expo Go.
- Create a food and pantry item, force-close and reopen, and confirm they remain.
- Scan a package barcode. New lookups need internet and are community data; the review screen must show before anything saves.
- Scan the same saved barcode in airplane mode: the existing food should be found without a lookup.
- Photograph a clear English or Romanian per-100 nutrition table. Recognition should occur on the phone, then require confirmation of the name, g/ml basis and values.
- Try denied camera permission, an unreadable label and an unknown barcode. Manual entry must remain available.
- Finish by closing the app, disconnecting the cable, stopping Metro/switching off the Mac, enabling airplane mode and opening Nexus Meals again. Recipes, planning, pantry, shopping, nutrition and label recognition should work without either computer. Uncached barcode lookups should fail clearly rather than inventing data.

The signed native build and label-module registration are verified. Physical camera/recognition behavior and Mac-independent relaunch are not yet verified; browser/Expo Go checks and automated parser tests are not substitutes.

## Build tooling

Node can be the runtime bundled with Codex. Ruby/CocoaPods dependencies are isolated under `.tools/` using the root `Gemfile` and lockfile; no system-wide Homebrew or Ruby installation is required for this prepared Mac. Native Xcode signing remains a user-owned step. Generated `ios/`, signing material, build output and local tools are excluded from Git.

Before switching from Expo Go, export a backup in Settings. Expo Go and the standalone app have separate storage containers; data does not transfer automatically. Restore that backup into the installed app if needed.
