Gavenze - assets
================

Brand colours

  #1B1B1B / #17191E   black, sampled from the logo artwork
  #CE332C             red, sampled from the logo artwork
  #FFFFFF             white

  Those three carry the whole site. The red is an accent only - it marks the
  one thing to press, the links and the live state - and everything else is
  black, white or a true grey with no colour cast of its own.

  White on #CE332C is 5.08:1, so the red works as a solid button face at the
  value it comes out of the logo at. On the dark panels it does not: red text
  on #17191E is 3.46:1, and those use #E8554E (4.89:1) instead.

  Two hues survive from the category system and are deliberately not brand
  colour: indigo for profiling rows and teal for payout rows, in the wallet
  and activity lists. They are what tells one kind of row from another at a
  glance, and a three-colour site still needs that.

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
  portrait-*.jpg         review portraits
  testimonial-sophia.jpg

  The photographs are stock and brand-neutral.

  hero-main.jpg fills the whole hero band, edge to edge, with the headline
  and buttons over it behind a scrim. It is 3:1 and the band is nearer 2:1,
  so object-fit crops the sides: object-position is 68% rather than centred,
  because the subject sits in the right third and dead centre cut him in
  half. A phone sees about a fifth of the width, so it crops to 80% instead.

  If this photograph is ever swapped, re-check the hero: the scrim is tuned
  so the accent red clears 3:1 against the brightest thing this picture puts
  behind the headline, and a lighter photograph would need a heavier scrim.

  Generated, not drawn by hand. Re-run these only if you edit the shape data
  inside them:

    auth-sky.svg    tools-draw-auth-sky.py    sign-in / sign-up background
    cta-waves.svg   tools-draw-cta-waves.py   the call-to-action band
    og-card.jpg     tools-draw-og-card.py     link preview, 1200x630

  icon-surveys.svg, icon-users.svg and icon-uptime.svg are the three homepage
  stat icons. Everything else drawn as an icon is an inlined Lucide sprite in
  the page that uses it, not a file. The reward brand marks on the homepage
  are inline SVG in their official colours, which is why they are the one
  place on the site that is not black, red or white.
