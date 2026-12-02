# Access requests and owner-console project invitations

## Platform impact

- The responsive public homepage and access form explain the review and email invite. Access requests still go to the configured team inbox for manual approval.
- The browser owner console still creates a copyable account link for someone who needs a separate workspace. Its project invitation form sends one email per recipient after the operator selects a project and role and clicks Send. A batch accepts up to 20 unique addresses and displays the result for each.
- Project sending requires the owner-console session and a signed-in RailCommand account authorized to manage the target project. The project selector uses the account’s visible projects and team permissions. The server checks the existing project permissions, assignable roles and seat limit on every recipient.
- Shared invitation creation still uses the existing project invitation record, audit log, email provider and recipient acceptance routes. The project Team page retains its single-invite and resend actions. The owner form skips existing pending invites and leaves their roles intact. The database’s pending-invite uniqueness protects repeat or concurrent submissions for the same address. Unconfirmed deliveries stay pending for review or manual resend in Project Team.
- Responsive browser administration is the sending surface for desktop and phones. Native bundled screens and the mobile API bearers, invitation contract, allowlist, workspace handoff and queue formats require no changes for this browser owner task. Existing versions can use their existing invite acceptance path and see project access on refresh after acceptance. TestFlight enrollment remains a separate step.

## Offline behavior

Public requests and project invitation sends are **online-only** because they require live email delivery and, for project invites, current authorization and seat checks. The owner form disables Send offline and retains input while the page stays open. It never queues automatic sending. Closing the page or signing out ends the unsent form session. Recipient addresses stay in page memory and are excluded from the native queue and public caches.

## Verification and release

- The local production build used synthetic projects, accounts and an email stub. Browser checks covered the public request and owner-inbox routing, owner gate and account requirement, the permitted project picker, distinct results for sent, pending, existing-member, invalid and unconfirmed delivery, replay with a different selected role, and the existing seat limit. At 390 pixels the form fit. Network emulation confirmed sending was disabled offline and the same pasted address could be submitted after reconnecting.
- December 2 QA used the actual release code and a local synthetic Supabase workspace. Resend sent one email to the controlled Gmail inbox even when the address appeared twice. The received link matched the pending Inspector invitation and used the standard `/invite/` path.
- The iPhone 17 Pro simulator ran the existing native QA build against the same backend. The received token opened the invitation through the QA app scheme. XCTest checked the Inspector role, tapped Accept and saw the joined project. Database readback found one accepted invitation and one Inspector membership with editing disabled. The owner selected simulator coverage for this release. Physical devices and the production iOS universal-link handoff remain outside that test.
- The production-configured candidate `dpl_5xNVqiDLeYzV3CDzsfu8kJ8yTvGk` served the new homepage copy and returned a no-store 401 from signed-out mobile bootstrap. Source comparison and 337 focused tests covered the released mobile contracts and protections. The web/mobile action inventory, explicit database grants check, isolated Postgres grants suite, build, standalone TypeScript and pull-request CI passed.
- [Pull request #32](https://github.com/DillanMilo/Railcommand/pull/32) releases from canonical `main` through Vercel. The change requires a web release only. The rollback deployment is `dpl_9aSpRnovMkHYDVy5uFFA9zevZwXb`. Invitation rows already sent follow the normal Project Team controls.

## Follow-up

The existing seat-limit lookup and insert are separate operations. Each batch submits recipients sequentially. Two independently authorized senders inviting different people at the same time can race for the last seat, as in the single-invite path. Atomic seat reservation would require a database change shared by both paths.
