# Content editing guide

Almost everything a business owner needs to update is in:

`src/data/siteContent.json`

Use a plain-text editor. Keep quotation marks and commas in place. After each edit, run `npm run build`; malformed JSON will stop the build and show the line that needs attention.

## Add a genuine event

1. Open `src/data/siteContent.json`.
2. Find the production `"events": []` array. Do not use `sampleEvents` for real content.
3. Copy one object from `sampleEvents` into `events`.
4. Remove `"isDemo": true` and set `"visibility": "public"`.
5. Replace every sample value, especially dates, venue, status and links.
6. Use an ISO date with a Melbourne offset, for example `2027-02-20T18:00:00+11:00`.

Supported `bookingType` values:

- `paid` — requires a genuine HTTPS `externalTicketUrl`
- `free` — add a genuine `registrationUrl` only when registration exists
- `enquiry` — opens the contact section
- `coming-soon` — safely disables ticket action

Supported `ticketStatus` values include `available`, `coming-soon`, `sold-out`, `cancelled`, `postponed` and `private`.

Past events are calculated automatically. Demo-only and hidden events never appear.

## Update a ticket link

Find the event by its unique `id` and replace `externalTicketUrl` or `registrationUrl` with the complete HTTPS URL. Never use a shortened or test URL in production.

## Add a service

1. Copy a service object inside `services`.
2. Give it a unique `id` and `slug`.
3. Update the name, descriptions, highlights and CTA.
4. Set `status` to `confirmed` only after the business approves it; otherwise use `draft`.
5. Set `displayOrder` to control its position.

The card is created automatically. Supported icons currently include `Lamp`, `Sparkles`, `Mic2`, `Drum`, `AudioLines`, `Gem`, `Music2` and `PartyPopper`.

## Update Instagram or another social link

Edit the matching entry inside `socialMedia`. The Instagram URL and handle flow into the navigation, gallery, contact area and social calls to action. Footer links are also editable under `footer.columns`.

Leave an unconfigured platform URL empty. Do not add access tokens.

## Add a video to Live in Action

Add an entry to `gallery` in `src/data/siteContent.json`. This example is a draft with placeholder URLs. Replace them and set `published` to `true` only once the video and poster are approved.

```json
{
  "id": "your-unique-video-id",
  "type": "video",
  "title": "Approved clip title",
  "category": "Dhol performance",
  "caption": "",
  "videoUrl": "https://res.cloudinary.com/YOUR_CLOUD/video/upload/approved-clip.mp4",
  "posterUrl": "https://res.cloudinary.com/YOUR_CLOUD/image/upload/approved-poster.webp",
  "captionsUrl": "",
  "instagramUrl": "",
  "featured": false,
  "displayOrder": 10,
  "published": false,
  "eventId": ""
}
```

Use a public, direct HTTPS video URL or a site-relative path to a file in `public`. A short, web-optimised vertical 9:16 MP4 (H.264/AAC) with a matching WebP or JPEG poster works well on mobile. Use public Cloudinary delivery URLs and keep API keys and secrets out of the frontend. An Instagram Reel URL is a link for visitors. Google Drive share URLs cannot serve as video sources.

Add an English WebVTT file in `captionsUrl` when the clip has speech or meaningful audio. Captioned external videos and caption files must allow cross-origin requests from the site. `eventId` can record an associated event ID for later use.

## Add an approved client review

This example shows the fields for a draft in `testimonials`. Keep private drafts and reference screenshots outside the frontend repository, since its JSON and media files ship to browsers.

```json
{
  "id": "your-unique-review-id",
  "displayName": "",
  "reviewText": "",
  "eventType": "",
  "imageUrl": "",
  "imageAlt": "",
  "screenshotUrl": "",
  "screenshotApproved": false,
  "rating": null,
  "sourceUrl": "",
  "publicationStatus": "pending",
  "featured": false,
  "displayOrder": 10
}
```

Set `publicationStatus` to `"approved"` once the client has approved publication, the exact review text and the display name or anonymous label. Include an event photo or screenshot only with permission for that image. Set `screenshotApproved` to `true` to include the screenshot link. Leave `rating` as `null` unless the client supplied a rating out of five. `sourceUrl` can link to the original public review.

For either section, featured entries appear first, then entries are sorted by ascending `displayOrder`. To remove an entry from the page, set `published` to `false` or move its review status back to `"pending"`. If permission is withdrawn, remove the private text and image files from the source and the media host as well. Both sections have their own empty state. The content filters accept arrays, so a future CMS can supply the same records.

## Replace images or video

Put approved files in `public/images` and use a path beginning with `/images/`. Keep hero images wide, compress images for the web, and provide meaningful `alt` text in JSON. Avoid autoplay audio or video with sound.

## Change the brand colours

Edit `theme.colors`. These values update CSS variables across the website. Use valid hex colours such as `#4A1024`, then check text contrast before publishing.

## Hide a section

In `features`, switch the relevant value from `true` to `false`. Events, Live in Action and Words From Our Clients each have an empty state.

## Change or disable the opening performance reveal

Edit the `introAnimation` group in `siteContent.json`. `durationMs` controls the complete reveal timeline, while `performers.left` and `performers.right` define the independent foreground layers. Keep performer files in `public/images/intro` and use root-relative paths beginning with `/images/intro/`. The current people are AI-generated 2.5D photographic cutouts with subtle positional motion—not video or skeletal character animation.

Set `playOncePerSession` to `false` to replay on every page load, hide the skip control with `showSkipButton`, or disable the reveal with `features.enableIntroAnimation`. Visitors who prefer reduced motion receive only a short fade to the live homepage. For layout inspection, append `?introProgress=0`, `0.25`, `0.5`, `0.75`, or `1` to freeze a representative frame; append `?intro=force` to replay without clearing session storage.

## Configure direct form delivery

Set `VITE_CONTACT_FORM_ENDPOINT` in `.env.local` and in the deployment provider’s environment settings. The endpoint must accept JSON and protect its own email/API secrets server-side. Without it, the website correctly says direct delivery is unconfigured and offers a prefilled WhatsApp message.

## Final publishing checklist

- Replace draft service copy or hide drafts with `showDraftServices: false`.
- Supply the approved logo path under `branding.logo`.
- Add genuine events, testimonials and media only.
- Confirm the phone, social destinations, domain and canonical URL.
- Run `npm test` and `npm run build`.
- Test the booking form and every external link on mobile.
