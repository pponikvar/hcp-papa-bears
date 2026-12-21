# Papa Bears website

The website for the Papa Bears, the dads' and father-figures' volunteer group at H. Clarke Powers Elementary in Loomis, CA.

It's plain HTML and CSS with no build step: `index.html`, `styles.css` and `assets/`. GitHub Pages serves the `main` branch at https://hcppapabears.org, so a change goes live a minute or two after it's pushed. The `CNAME` file holds the domain; don't delete it.

## Keep it current
- **Events** (`#events` in `index.html`): the 2026 Santa Parade recap with photos (`assets/photos/parade-*.jpg`). Before next December, swap it for a "Coming up" card for the next parade.
- **In the news**: add new stories to the list under the parade card.
- **Impact numbers**: these come from the school's Papa Bears campus activity log. See "How the impact numbers are counted" below.
- **Year calendar**: the months are based on past years. Update them as dates are set.
- **Volunteer packet link**: the Informed K12 link comes from the district. Replace it if the district changes it.
- **Photos**: only use photos the school has approved, and none with students' faces close up.

## Flyer
`flyer.html` is a one-page, letter-size flyer. Open it in a browser and print it. `papa-bears-flyer.pdf` is the same flyer as a ready-made PDF. The orange QR code opens the Papa Bears GroupMe; the navy one opens hcppapabears.org.

## How the impact numbers are counted
- A **visit** is one Papa Bear on one day. A sign-in and sign-out the same day count once, and so does a day with only one of the two. Name spellings are merged (e.g. Nate/Nathan).
- **Hours** use the real sign-in and sign-out times. Visits missing one use the median visit length.
- 2026–27 through 12/16: 151 log rows, 90 visits (61 with both, 26 sign-in only, 3 sign-out only), 128 hours.
- 2024–25 full year, counted the same way: 15 Papa Bears, 77 visits (44 with both, 28 sign-in only, 5 sign-out only), 47 days, 130 hours. Excluded: non-Papa-Bear visitors and a classroom volunteer.

## Meet the Papa Bears

The `#meet` section shows intros that Papa Bears submit through a Google Form. `meet.js` reads the form's response sheet, published as CSV, and shows only rows whose **Approved** column says `yes`.

To connect it, set two attributes on `<section id="meet">` in `index.html`:
- `data-form`: the Google Form's share link (the "Add your intro" button)
- `data-csv`: the response sheet's "Publish to web" CSV link

Column titles are matched by keyword: name, grade, since, favorite/help, about, fun, approved. Until `data-form` is set, the section shows "Intro form coming soon."

Add a **Photo** question to the form if you want pictures on the cards. The answer can be any image link, or a Google Drive link to a photo shared as "Anyone with the link". Cards without a photo show initials.

## Everyday edits

- **Next-shift banner:** the orange bar at the very top is the `<div class="ribbon">` near the top of `index.html`. Change its text, or delete the whole block to hide it.
- **Photos:** pages use the `.webp` files in `assets/photos/`, plus an `-800.webp` copy for phones. Keep the `.jpg` originals; the flyer uses `team-flag.jpg`.
- **Parade video:** `assets/video/parade-truck.mp4` and `.webm` are a 9-second silent clip, with `parade-truck.jpg` as the still shown before it plays.
- **Share preview:** `assets/og-image.jpg` (1200×630) is the picture shown when the link is texted or posted.
- **Motion:** `site.js` adds the scroll fade-ins, count-up numbers, growing chart bars, menu highlight and photo viewer. All of it turns off for visitors whose device asks for reduced motion, and the page still works without JavaScript.

The headline font is Bricolage Grotesque (SIL Open Font License), self-hosted in `assets/fonts/`.
