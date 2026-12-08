# Gavenze

Static front end for Gavenze, a paid-survey platform. Marketing pages plus
the signed-in screens. No build step, no framework.

## Stack

- HTML5, CSS3, vanilla JS
- Bootstrap 5.3 and GSAP 3.12 (both from CDN)
- Inter via Google Fonts

## Running it

Serve over HTTP rather than opening the files directly, or the relative paths
won't resolve:

```bash
python -m http.server 8123
```

Then <http://localhost:8123>.

## Pages

```
index.html              marketing homepage
recruitment.html        two-step join: what this is + consent, then the form
signin.html             log in
forgot-password.html    send yourself a reset link
signup.html             create an account
dashboard.html          available surveys, balance, activity
profiling-survey.html   a profiling survey: the three question types
finish.html             where a survey leaves you when it ends
wallet.html             balance, progress to the payout minimum, ledger
payout-methods.html     gift cards / PayPal / virtual card
invite.html             referral link and how it works
profile.html            account details, editable in a dialog
terms-conditions.html   legal
privacy-policy.html     legal
```

### Pages with more than one state

`finish.html` is both versions of the survey-finished page, picked by the same
query the live site uses:

- `finish.html` - did not qualify
- `finish.html?s=completed` - finished it

An inline script in the `<head>` sets a class on `<html>` before first paint, so
neither version is ever briefly visible as the other. The completed version
states the points earned; that figure has to be passed in on the redirect.

All of these sit inside the signed-in shell - same app bar, same footer as
the dashboard - because that is where a panelist meets them.

`recruitment.html` holds both steps. Step one is the explanation and the two
consent checkboxes; the Continue button stays disabled until both are ticked.
Step two is the account form. Going back keeps what was typed, because nothing
is reloaded.

`profiling-survey.html` has one question of each type - single choice, multiple
choice, open text - and swaps itself for the confirmation on submit. "None of
these" clears the other answers and any other answer clears it.

## Files

```
css/style.css   shared: tokens, header, footer, marketing sections, legal pages
css/app.css     signed-in screens only, loaded after style.css
css/auth.css    two jobs: the glass stage, used only by signin and signup,
                and the form components (fields, consents, the step bar)
                which recruitment also uses from inside the app shell
js/main.js      header, nav marking, sliding pill, reward tooltips, FAQ
js/animations.js  scroll and entrance animation (GSAP + ScrollTrigger)
js/app.js       segmented controls, wallet arc, copy, modals, profile editing
js/auth.js      password toggle, region cascade, form validation
assets/         images, icons, brand marks, generated backgrounds
tools-*.py      one-off generators for the generated assets (not used at runtime)
```

Colours, radii, shadows and buttons are all CSS custom properties declared at
the top of `style.css`. `app.css` and `auth.css` build on those rather than
declaring their own, so changing `--red` moves the whole site.

## Language

Thirty-three languages in the picker in the header. The interface is
translated - navigation, buttons, field labels, validation messages, the
signed-in screens. The long marketing copy and the two legal pages are not,
on purpose: those want a translator with the contract in front of them.

```
js/i18n.js           the picker, the flags, and the string swapping
i18n/<code>.js       one dictionary per language, generated
tools-build-i18n.py  the table they are generated from - edit this
```

Anything carrying a `data-i18n` attribute gets swapped. English is not a
dictionary: it is read out of the markup on load and kept as the baseline, so
English can never drift from what the pages actually say, and any key a
dictionary is missing falls back to it.

The chosen language is remembered in `localStorage` and `?lang=xx` overrides
it, which is also how you link someone straight into a language.

To add or fix a string, edit `tools-build-i18n.py` and re-run it. Editing a
file in `i18n/` directly works until the next build overwrites it.

## Colour

Black, red, white. The red is `#CE332C`, taken off the logo, and it is only
ever an accent - the thing to press, links, the live state. Nothing else on
the page is coloured, so the greys are flat greys with no cast in them.

Contrast figures, plus the two row colours that are deliberately outside the
brand, are in `README_ASSETS.txt`.

## Notes

- There is no back end. Forms validate and report success, but nothing is sent
  and nothing is stored.
- Designed against a 1440px reference. Breakpoints at 1200, 992, 768 and 576;
  the container widens above 1500 so the page scales instead of stranding a
  fixed column.
- Animation is declared in the markup with `data-anim` attributes, not listed
  in the script. The start state is CSS behind `html.sd-anim`, which an inline
  script in each `<head>` adds and `animations.js` removes. A 2.5s failsafe
  drops it if GSAP never loads, so the pages render without it.
- Icons are an inlined Lucide sprite. `stroke-width` is set in CSS, not on the
  symbols, so it can scale with the rendered size.
- `tools-draw-auth-sky.py`, `tools-draw-cta-waves.py` and
  `tools-draw-og-card.py` generate three of the assets. Re-run them only if
  you edit what's inside. The og-card one needs Playwright, because the card
  has to be set in Inter and a browser already knows how.
