# EmailJS Template Setup — Salty Waves Weligama

Because this website is deployed as a static export (no backend or Node.js server), email enquiries are sent directly from the browser through a client-owned **EmailJS** account using a **fixed recipient template**.

## Security checklist in EmailJS dashboard

1. Set the **To Email** field inside the EmailJS template to the owner's fixed inbox (do **not** bind it to a template variable).
2. Restrict **Allowed Origins / Domains** to the production domain (e.g. `https://www.saltywavesweligama.com`).
3. Enable **reCAPTCHA / Turnstile** or EmailJS rate-limiting controls to prevent automated spam.
4. Keep only the **Service ID**, **Template ID**, and **Public Key** in `.env.local` (`NEXT_PUBLIC_EMAILJS_*`). Never expose a private key or SMTP password.

## Recommended Subject

```text
[{{reference}}] {{service_type}} enquiry — {{customer_name}}
```

## Recommended Reply-To

```text
{{reply_to}}
```

## Recommended Body (Plain Text / HTML)

```text
{{full_message}}
```

## Available Template Variables

| Variable | Example value |
| --- | --- |
| `reference` | `SW-261215-K7Q2` |
| `service_type` | `Surfboard Rental`, `Surf Lesson`, or `Multi-Day Surf Package` |
| `item_summary` | `Rental: Surfboard Rental (Hourly) \| Boards: 2` |
| `item_name` | `Surfboard Rental (Hourly)` |
| `quantity` | `2` |
| `collection_time` | `Tue, 15 Dec 2026, 08:00 Sri Lanka time` |
| `return_time` | `Tue, 15 Dec 2026, 10:00` |
| `duration` | `2 hours` |
| `estimated_total` | `LKR 4,000` |
| `customer_name` | `Alex Taylor` |
| `customer_email` | `alex@example.com` |
| `customer_whatsapp` | `+44 7700 900123` |
| `reply_to` | `alex@example.com` (empty if WhatsApp-only) |
| `preferred_channel` | `whatsapp`, `email`, or `both` |
| `special_requests` | `Any optional note or "None"` |
| `status` | `Awaiting confirmation. Please confirm availability and final price.` |
| `full_message` | Full formatted text matching the WhatsApp message |
