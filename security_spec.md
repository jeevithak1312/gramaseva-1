# GramConnect Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Isolation**: Raw citizen `mobileNumber` resides only in `/complaints/{complaintId}` which is readable (`get`/`list`) exclusively by verified admins (`isAdmin()`). Public tracking uses `/complaintTrackers/{trackerHash}` where `trackerHash = SHA-256(complaintId + ":" + mobileNumber)`, with `allow list: if false;`.
2. **Atomic Registration**: Every citizen complaint creation must atomically create `/complaints/{complaintId}`, `/complaintTrackers/{trackerHash}`, optional `/complaintImages/{complaintId}`, and update `/stats/summary` (+1 total, +1 submitted).
3. **Strict Initial Status**: Unauthenticated complaint submissions must start with `status == 'Submitted'` and `adminRemarks == ''`.
4. **Admin Integrity**: Only verified bootstrapped admin (`jeevitha.kmys1312@gmail.com` with `email_verified == true`) or UIDs present in `/admins/{uid}` may list complaints, read images, update statuses/remarks, or manage `/admins`.
5. **Immutable Identity & Timestamps**: `complaintId`, `trackerHash`, and `createdAt` cannot be modified after creation. All timestamps must equal `request.time`.
6. **Public Stats Guard**: Citizens updating `/stats/summary` can only increment `totalComplaints` and `submittedCount` by exactly `1` while leaving all other counters unchanged.
7. **Volumetric Bounds**: Every string and array field enforces strict `.size()` limits matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Attack Payloads
1. **PII Scraping**: Unauthenticated `list` on `/complaints` -> `PERMISSION_DENIED`.
2. **Tracker Enumeration**: Unauthenticated `list` on `/complaintTrackers` -> `PERMISSION_DENIED`.
3. **Image Scraping**: Non-admin `get` on `/complaintImages/{complaintId}` -> `PERMISSION_DENIED`.
4. **Spoofed Status on Create**: Creating a complaint with `status: "Resolved"` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: Creating a complaint with an extra field `isAdmin: true` -> `PERMISSION_DENIED`.
6. **Invalid Mobile Format**: Creating a complaint with `mobileNumber: "12345"` -> `PERMISSION_DENIED`.
7. **Stats Tampering**: Non-admin incrementing `resolvedCount` or decrementing `totalComplaints` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Creating a complaint with an ID containing invalid characters or > 14 chars -> `PERMISSION_DENIED`.
9. **Spoofed Admin Email**: Request with `email == 'jeevitha.kmys1312@gmail.com'` and `email_verified == false` -> `PERMISSION_DENIED`.
10. **Self-Assigned Admin Role**: Signed-in non-admin creating `/admins/{theirUid}` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Creating a complaint with a past/future client timestamp -> `PERMISSION_DENIED`.
12. **Value Poisoning on Update**: Admin updating `adminRemarks` with a 50,000-character string or changing `createdAt` -> `PERMISSION_DENIED`.
