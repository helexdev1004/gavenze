Gavenze - assets
================

Brand colours

  #1B1B1B / #17191E   black, sampled from the logo artwork
  #CE332C             red, sampled from the logo artwork
  #FFFFFF             white

  That's the whole palette. Red is the accent and nothing else; everything
  doing the work of the page is black, white or a flat grey.

  White on #CE332C measures 5.08:1, so the red can be a button face exactly
  as it comes off the logo. On the dark panels it can't - red on #17191E is
  only 3.46:1 - so those use #E8554E instead (4.89).

  Two exceptions, on purpose: indigo on profiling rows and teal on payout
  rows, in the wallet and activity lists. Those aren't brand colour, they're
  how you tell one kind of row from another without reading it, and three
  colours isn't enough to do that job.

/assets

  logo-mark.png        the G mark, 256px, transparent background
  logo-mark-white.png  the same mark knocked out white, for dark grounds
  logo-lockup.png      mark + wordmark, 471x96
  logo-lockup-white.png

  All four are derived from the supplied logo artwork. Only logo-mark.png is
  loaded by a page - it has a transparent background and sits directly on
  whatever is behind it. The other three are here as the brand kit.

  hero-main.jpg          the homepage hero photograph, 2172x724
  how-it-works-main.jpg
  usecase-*.jpg          the four topic cards

  The photographs are stock and brand-neutral. hero-main.jpg is wide (3:1)
  and the hero frame is tall, so object-fit crops it hard - the subject sits
  right of centre on purpose, because the left of the frame is where the
  dissolve mask fades the photo into the page.

  Generated, not drawn by hand. Re-run these only if you edit the shape data
  inside them:

    auth-sky.svg    tools-draw-auth-sky.py    sign-in / sign-up background
    cta-waves.svg   tools-draw-cta-waves.py   the call-to-action band
    og-card.jpg     tools-draw-og-card.py     link preview, 1200x630

  hero-wave-bg.svg is hand-written and small enough to edit directly.

  The flags in the language picker are not files. They are drawn in
  js/i18n.js, because a flag each is a request each and an external sprite
  referenced with <use href="sprite.svg#id"> does not resolve from file://.
  They are 20x15 and show at about 22px, so they are built to be recognised,
  not to be heraldically correct.

  icon-surveys.svg, icon-users.svg and icon-uptime.svg are the three homepage
  stat icons. Everything else drawn as an icon is an inlined Lucide sprite in
  the page that uses it, not a file. The reward brand marks on the homepage
  are inline SVG in their official colours, which is why they are the one
  place on the site that is not black, red or white.
