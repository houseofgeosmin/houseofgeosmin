# House of Geosmin — Website Editing Guide (for beginners)

You don't need to know coding. You only ever do three things: **open a file → change some words → save ("commit")**. A minute later the live website updates by itself.

---

## 1. What's in your website folder

| File / Folder | What it does | Do you edit it? |
|---|---|---|
| `index.html` | The page itself: all the text (about, services, contact) | Sometimes |
| `projects.js` | **Your projects list.** Names, details, photo paths | **Most often** |
| `images/` | All your project photos | Yes (add photos) |
| `style.css` | Colours, fonts, look and feel | Rarely |
| `main.js` | Menu, project layout, pop-up, videos, WhatsApp number | Rarely |
| `EDITING-GUIDE.md` | This guide | No |

---

## 2. The 5-step way to edit anything (on GitHub, from any computer)

1. Go to **github.com** and open your repository (`houseofgeosmin`).
2. Click the file you want to change (for example `projects.js`).
3. Click the **pencil icon** ✏️ (top right of the file) to edit.
4. Change the words. Press **Ctrl + F** to search inside the file (e.g. search "Project Name 1").
5. Click the green **Commit changes** button, then **Commit changes** again in the pop-up.

Wait about 30 to 60 seconds, then refresh your website (press **Ctrl + Shift + R** to force a fresh load). Done!

> **Safety net:** GitHub remembers every version. If you break something, open the file → **History** → pick an older version → restore it. You can't permanently ruin the site.

---

## 3. Adding a new project (the important one)

### Step A: Prepare the photos (on your computer)

1. Pick 3 to 8 of your best photos for the project. Bright, daytime, straight angles work best.
2. Make them smaller so the site loads fast. Go to **squoosh.app** (free), drop a photo in, set the width to about **1600 px** and quality ~75%. Aim for **under 400 KB** each.
3. Rename them simply, all lowercase, no spaces:
   - `cover.jpg` (the picture shown on the project card, pick the best one)
   - `1.jpg`, `2.jpg`, `3.jpg` … (the photos inside the pop-up)
4. Put them in a new folder on your computer named for the project, e.g. `project-5`.

### Step B: Upload the photos to GitHub

1. In your repository, click the **images** folder.
2. Click **Add file → Upload files**.
3. **Drag the whole `project-5` folder** from your computer into the box. (Dragging the folder keeps it as a folder.)
4. Click **Commit changes**.

Now your photos live at `images/project-5/cover.jpg`, `images/project-5/1.jpg`, and so on.

### Step C: Add the project details

1. Open **projects.js** → click the pencil ✏️.
2. Scroll to the end. Find the last project block and the `/* To add another project... */` note.
3. Put a **comma** right after the last `}` (if there isn't one already), then paste this block:

```js
  {
    name: "Mehta Residence",
    location: "Koramangala, Bengaluru",
    type: "Residential · Villa",
    area: "3,500 sq ft",
    year: "2025",
    duration: "11 months",
    scope: "Architecture, Construction, Interiors",
    about: "A warm family home built around a courtyard.\n\nThe family wanted lots of light and a kitchen that opens to the garden. We delivered both.",
    cover: "images/project-5/cover.jpg",
    photos: [
      "images/project-5/1.jpg",
      "images/project-5/2.jpg",
      "images/project-5/3.jpg"
    ]
  }
```

4. Change the words **inside the quotes** to your project's details.
5. Click **Commit changes**. Wait a minute, refresh the site. Your project card appears, and clicking it opens the big pop-up with photos on the left and details on the right.

### What each line means

| Line | What to write |
|---|---|
| `name` | Project name. This is what people click. |
| `location` | Area and city. |
| `type` | e.g. Residential · Apartment Interiors |
| `area` | Built-up area. |
| `year`, `duration` | When and how long. |
| `scope` | What you did: Architecture, Construction, Interiors. |
| `about` | A short story. Use `\n\n` where you want a new paragraph. |
| `cover` | Photo shown on the project card. |
| `photos` | The list of photos in the pop-up. Add or remove lines freely. |

**Don't want a detail?** Leave it as `""` (empty quotes) and that row simply won't show.


### Optional extras for a project (new)

| Line | What it does |
|---|---|
| `label: "Design visualisation",` | Small note under the card. Use it for renders of homes that aren't built yet. |
| `wide: true,` | The card fills the whole width of the page. |
| `coverVideo: "images/project-9/room.mp4",` | A short silent video plays on the card instead of the cover photo. |
| A `.mp4` inside `photos` | Shows as a video in the pop-up. Put a still photo with the same name plus `-poster.jpg` next to it, e.g. `room.mp4` and `room-poster.jpg`. |

Keep videos short (5 to 10 seconds), silent and under about 5 MB each.

### Pencil-sketch effect on the project cards
Each card shows a pencil sketch of its cover, drawn straight onto the page. Rubbing a card with the mouse erases the pencil to show the colour photo underneath, and the sketch slowly comes back afterwards (on phones it happens when the card reaches the middle of the screen). The sketch is a file next to the cover with `-sketch` added to the name, e.g. `images/project-3/cover.jpg` → `images/project-3/cover-sketch.jpg`.
- **New or changed cover?** Put a pencil sketch of it next to the cover with `-sketch.jpg` added to the name. Hand or AI sketches work best: crop off the notebook edges and make the paper white so it melts into the page. `tools/make_sketch.py` can also draw one from the photo.
- **The big sketches at the top of the page** are in `images/sketches/` and listed in `index.html` (search for `heroStage`).
- **No sketch file?** The card simply shows the colour photo, nothing breaks.

### The newer sketchbook sections
- **Material palette** (search `MATERIAL PALETTE` in `index.html`): six taped swatches; the pictures are in `images/materials/`.
- **Sticky notes** on the studio page (search `sticky notes`).
- **Hand-drawn map** (search `WHERE WE BUILD`): pins and labels are plain text inside the map; it's a sketch, not to scale.
- **Little sketched people**: each is a `<span class="fig ...">`; the words in `data-say` are what they say on hover.

### How the homepage lays out projects
Cards are placed automatically in an uneven, gallery-like pattern: a big card with a small one beside it, then a small one with a big one, then a full-width one, and repeat. Re-order the blocks in `projects.js` to change which project gets which size. Portrait (tall) photos look best as the cover of the 2nd, 3rd, 5th… projects; wide photos look best on `wide: true` projects.

### Removing, hiding or re-ordering projects
- **Remove:** delete the whole block from `{` to `}` (and one comma next to it).
- **Re-order:** cut and paste blocks. The site shows them in the same order as the file.
- **Hide for now:** put `/*` before the block and `*/` after it.

---

## 4. Changing the words on the page

Open **index.html** and press **Ctrl + F**. Every place you may want to edit has a note like `✏️ EDIT` next to it. Handy searches:

| To change… | Search for |
|---|---|
| The big photos at the top of the page | `images/hero` (change the file names; put new wide photos in `images/hero/`) |
| The words over the top photos | `Turning houses` |
| The line under the top photos | `smell of rain` |
| About heading and paragraph | `We build houses` |
| Name story (Geosmin meaning) | `earthy scent` |
| Services | `What we do` |
| How-we-work steps | `Talk &amp; Plan` |
| Rampura dusk/day videos | `dusk.mp4` |
| Anjan section drawings | `section-1.jpg` |
| Footer quote | `Leave People and Place` |
| "Work with us" (internship) text | `Students wanted` |
| The WhatsApp message people send when applying for an internship | `Apply on WhatsApp`, the message is the text after `text=` in the same line (`%20` = space, `%0A` = new line) |

**Careful:** only change the plain words. Don't delete anything inside `< >` brackets (like `<p>` or `</p>`).

---

## 5. Changing phone, email, WhatsApp, Instagram

Open **index.html**, press Ctrl + F and search:

- `8884942593`: appears a few times (WhatsApp links and the call link). Change every one. Keep the format `91` + number for WhatsApp (e.g. `919876543210`) and `+91` + number for the call link.
- `88849 42593`: the number as *displayed* on the page.
- `geosminconstructions@gmail.com`: email (appears twice).
- `thehouseofgeosmin`: Instagram handle (appears a few times).

Also open **main.js** and change `WA_NUMBER` at the top (this is the number used by the "Enquire about a project like this" button inside the pop-up).

---

## 6. Changing colours

Open **style.css**. At the very top there is one block of colours:

```css
--bg: #fbf6f1;      /* page background */
--ink: #2b0a07;     /* text */
--accent: #a31508;  /* logo red, used for links on hover */
```

Change the `#` codes. Find a colour code with Google: "colour picker".

---

## 7. Fixing common problems

| Problem | Why it happens | Fix |
|---|---|---|
| New project doesn't show | Missing **comma** between two blocks in `projects.js`, or a missing quote `"` | Check the block above yours ends with `},` and every line inside ends with a comma except the last |
| Photo shows "Photo coming soon" | Photo name or folder doesn't match | Names are case-sensitive: `Cover.JPG` ≠ `cover.jpg`. Also `.jpeg` ≠ `.jpg`. Fix the name in `projects.js` or rename the photo |
| Whole site looks broken after an edit | A bracket or quote got deleted | GitHub → the file → **History** → open the previous version → copy it back |
| Changes not showing | Browser remembers the old page | Press **Ctrl + Shift + R**; on phone, open in a private tab |
| Photos load slowly | Pictures too big | Re-save at 1600 px wide (squoosh.app) |

**Tip to test before publishing:** download the folder to your computer and double-click `index.html`. It opens in your browser, so you can check your changes first.

---

## 8. Good things to do next (optional)

1. **Fix the `www` link** in Vercel/Zoho (the CNAME step you paused).
2. Create a free **Google Business Profile** for your HSR Layout office. This is how people find you on Google Maps.
3. Add a **link-preview image** (what shows when you share the link on WhatsApp): save a 1200×630 image as `images/og.jpg`, then in `index.html` add this line under the other `og:` lines: `<meta property="og:image" content="https://www.houseofgeosmin.com/images/og.jpg">`
4. Use real client testimonials (with permission) once you have them, and I can add a section for them.

---

### Quick cheat sheet

- **New project** → upload photos to `images/project-X/` → paste a block into `projects.js`.
- **Change words** → edit `index.html`.
- **Change contact details** → search `8884942593` in `index.html` and `main.js`.
- **Always** → Commit changes → wait a minute → Ctrl + Shift + R.
