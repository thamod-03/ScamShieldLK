# Detector rule changelog

## Message rules v6

Added after the AI second opinion (PR #53) flagged messages that v5 left inconclusive. All four are English-only; each alone gives "suspicious".

- `secrecy_request`: "keep this between us/secret", "don't tell anyone/mum/the bank/the police", "tell no one".
- `private_channel_request`: chat with "our officer/agent" on WhatsApp, Telegram, Viber, Signal or IMO; "continue/move this chat to …"; "add me on …"; "our agent will contact you on …". A plain "contact us on WhatsApp" is not matched, because many genuine Sri Lankan businesses use it.
- `account_threat`: an account, card, SIM, number or wallet "has been / will be" frozen, blocked, suspended, locked, deactivated, disabled, closed or restricted.
- `new_number_money_request`: "my new number", "I lost my phone", "using a friend's phone" or similar, **and** a money request ("send/transfer me money", "need money", "send Rs 5000"). Commas end the negation scope for this request, so "don't tell mum, send money" still matches.

High risk: `account_threat` with a link or a private-chat request, or `new_number_money_request` with secrecy or urgency. `new_number_money_request` adds the "do not pay upfront" step.

## Message rules v3 and URL rules v2

- Apply the existing negation check to English urgency and guaranteed-income signals. Recognise directly preceding “no” for the rules that use this check, as in “No urgent action is needed”.
- Raise an advance-fee result to high risk when the same clause also supplies a more specific context, such as a job, prize, parcel, withdrawal, or a fee to claim or release something. General mentions of an account or wallet are insufficient on their own.
- Recognise `buff.ly` and `ow.ly` in both URL input modes. A shortened link is an advisory signal because it hides the destination. [Buffer link shortening](https://support.buffer.com/en-us/articles/shortening-and-unshortening-links-dgev2p41yY) · [Hootsuite link shortening](https://blog.hootsuite.com/url-shorteners/)

### Cross-language matching deferred

Existing Sinhala and Tamil phrases still follow the selected language. Cross-language matching is deferred until Tamil review is available. The following romanised Sinhala phrases are draft candidates for a later change.

| Draft phrase | Intended meaning |
|---|---|
| `otp eka ewanna` | Send the OTP |
| `pin eka kiyanna` | Tell me the PIN |
| `issella salli gewanna` | Pay first |

Review each candidate in a suspicious example and in a legitimate safety warning before approving it.
