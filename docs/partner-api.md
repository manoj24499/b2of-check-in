# Check-in API for the B2OF website

Base address: `https://b2of.trawos.com`. All bodies are JSON.

Call this API from your server only. Every request needs:

```
Authorization: Bearer <secret key, shared privately>
```

Never put the key in a web page or mobile app. The API trusts your server, so only ask for children who belong to the signed-in parent.

## 1. Send a registration

`POST /api/partner/registrations`

Send it after a parent registers or edits anything. Send the **full record** every time.

```json
{
  "parent": { "id": "P-1001", "name": "Sample Parent", "mobile": "919000000001" },
  "secondContact": { "id": "P-1002", "name": "Sample Guardian", "mobile": "919000000002" },
  "children": [{ "id": "C-2001", "name": "Sample Child", "gender": "female", "active": true }]
}
```

| Field | Required | Notes |
|---|---|---|
| `parent.id`, `.name`, `.mobile` | Yes | The mobile receives the one-time code. Include the country code. |
| `secondContact` | No | Another adult who may drop off and pick up. Its `id` is optional. |
| `children` | Yes | 1 to 10. |
| `children[].id`, `.name` | Yes | Your IDs. They must never change. |
| `children[].gender` | No | `male` or `female`. |
| `children[].active` | No | Defaults to `true`. Send `false` to remove a child. |

- Sending the same record again is safe; it updates what is saved.
- The contacts sent replace the child's earlier contacts. Leaving out `secondContact` removes it.
- A request is saved completely or not at all.

Success: `200 { "ok": true }`

To load existing registrations, send them one family per request.

## 2. Read attendance

`GET /api/partner/attendance?childId=C-2001&from=2026-12-01&to=2026-12-31`

`from` and `to` are optional and default to today.

```json
{
  "childId": "C-2001",
  "visits": [
    {
      "date": "2026-12-31",
      "checkInAt": "2026-12-31T10:05:00+05:30",
      "checkInBy": "Sample Parent",
      "checkOutAt": "2026-12-31T12:30:00+05:30",
      "checkOutBy": "Sample Guardian"
    }
  ]
}
```

Newest first, at most 1000 visits. `checkOutAt` and `checkOutBy` are `null` while the child is still inside.

## Errors

The reply is `{ "error": "reason" }` with one of these statuses:

| Status | Meaning |
|---|---|
| 400 | Something is missing or invalid |
| 401 | Wrong or missing key |
| 404 | No child with that ID |
| 409 | A mobile number already belongs to someone else, or the same record was being saved. |
| 429 | Too many wrong-key attempts |
| 500 | Our fault. Try again later |
| 503 | The API is not switched on yet |
