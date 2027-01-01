# User Guide

[Docs home](../index.md)

## What works today

### Signing in

1. Accounts are by invitation. Your invitation email has a temporary password, which works for 7 days.
2. Open the app, choose **Sign in**, and enter your email address and password. The first time, you'll choose your own password: at least 12 characters, with upper- and lowercase letters and a number.
3. You stay signed in for 30 days, then sign in again.
4. Forgot your password, or want a new one? On the sign-in page, enter your email address and choose **Forgot your password?**. You'll be emailed a code to set a new one.
5. To sign out, click your name at the top right and choose **Sign out**. On a phone, it's the person icon.

#### Two-step sign-in

This asks for a code from an app on your phone as well as your password, so a stolen password isn't enough. It's optional.

1. Click your name at the top right and choose **Account**.
2. Under **Two-step sign-in**, confirm your password, then choose **Set it up**.
3. Scan the QR code with an authenticator app, such as Google Authenticator, Microsoft Authenticator or 1Password, and enter the 6-digit code it shows.

Turn it off in the same place. There are no backup codes: if you lose your phone, ask whoever invited you to turn it off for you.

If something you do can't be saved, the form or panel says why. A problem nothing on screen can show, such as losing the connection mid-save, appears briefly at the bottom of the page.

Wherever the app uses an icon to show information, such as a sun for sunlight or drops for moisture, hover over it (or tab to it with the keyboard) to see what it means.

### Homes

After signing in you land on **Your homes**, a list of every property you have access to, with its address, its yards, and a small drawing of its lot outline once you've imported one.

- **Add a home:** click **Add home**, enter a name and address (notes are optional), and click **Create home**. You become its owner.
- **Open a home:** click it in the list to open its map, with the home's details and yards in the panel on the left.
- **Edit a home:** in the panel, click **⋯** next to the home's name and choose **Edit home** to change its name, address, or notes.
- **Delete a home:** click **⋯** next to the home's name and choose **Delete home**. This also deletes all of its yards and beds and can't be undone. Only the home's owner can do this.

### The home map

The map shows the area around the home. On a phone, the map sits at the top of the page with the home's details below it. Use the **Map** / **Satellite** / **Plan** buttons at the top left to switch between a street map, aerial imagery, and a plan view that drops the base map and shows beds as mulch, like a drawn garden plan, and the controls at the top right to zoom and rotate (drag with the right mouse button, or two fingers, to tilt or turn).

**Importing your lot boundary:** click **Import lot boundary** and choose a GeoJSON file (`.geojson` or `.json`) of your property. Many county GIS websites let you download a parcel this way. The map zooms to the lot and outlines it in gold. To fix a wrong boundary, click **⋯** next to the home's name, choose **Replace lot boundary**, and pick another file.

If the import is rejected:
- *"Coordinates don't look like longitude/latitude"* or *"uses coordinate system …"* — the file is in a local survey coordinate system. Look for a download option labelled WGS 84, EPSG:4326, or "latitude/longitude", or convert the file with a free tool such as QGIS or mapshaper.org.
- *"No polygon boundary was found"* — the file holds points or lines, not an area.

### Yards

Each home is divided into yards, such as the front yard and back yard. They're listed on the home's page.

- **See a yard's beds:** each yard lists its beds; click the yard's name to collapse or expand the list.
- **Add a yard:** fill in the **Add a yard** form with a name and location (front, back, left side, right side, or other) and an optional description.
- **Rename or change a yard:** click **⋯** next to the yard, choose **Edit yard**, change it, and click **Save**.
- **Delete a yard:** click **⋯** next to the yard and choose **Delete yard**. This also deletes the yard's beds.

### Garden beds

Beds are the planted areas within a yard, drawn as shapes on the map. Each bed is colored by how much sun it gets: **orange** for full sun, **teal** for part shade, and **blue** for full shade. The legend in the corner of the map shows the colors.

- **Draw a bed:** click **Draw a bed** (you need at least one yard first). Click on the map to place each corner, then click the first point again to close the shape. Press **Esc** or click **Cancel** to stop. Zooming in and switching to **Satellite** makes it easier to trace a bed you can see from above.
- **Name it:** after you close the shape, fill in the bed's name, which yard it's in, its sunlight and moisture, and an optional description, then click **Save bed**. Click **Redraw** to start the shape over. If the edges of the shape cross each other, the bed is rejected and you'll need to redraw it.
- **Open a bed:** click it on the map, or click its name under its yard. Its details open in a panel to the right of the map (below the map on a phone). Click **×** to close the panel.
- **Edit a bed:** in the bed panel, click **⋯** and choose **Edit bed** to change its name, yard, sunlight, moisture, or description.
- **Comments:** use the bed panel to keep a dated log of notes, such as what you planted or how it's doing. Newest notes appear first.
- **Delete a bed:** in the bed panel, click **⋯** and choose **Delete bed**. This also deletes its comments.

### Plantings

A planting is a plant from the catalog growing (or planned) in a bed: for example, three Purple Coneflowers bought from a local nursery. Open a bed to see its plantings under **Plantings**. Current ones are listed first; removed ones are tucked under "removed plantings" at the bottom.

- **Add a planting:** in the bed panel, click **Add planting**. Search the catalog and pick the plant (if it's missing, add it to the catalog first). Then fill in how many, its status, and whatever else you know: the dates you planted and bought it, where it came from, the total you paid, a nickname, care notes, and reference links. Click **Add planting**.
- **Status:** **Planned** means it isn't in the ground yet. **Planted** means it's growing. **Removed** means it died or was taken out; the planting stays as a record of what you tried.
- **Fit warning:** a warning triangle next to a planting means the plant's sun or moisture needs don't match the bed. Hover over it to see why, for example "Prefers average soil; this bed is dry."
- **Open a planting:** click its name. Its details open in the side panel, with a link back to the bed at the top.
- **Photos:** in the planting panel, click **Add photos** and choose one or more pictures. Type a caption first if you'd like one. Photos are resized before uploading, and their location data is removed. Click a thumbnail to see it full size; use the arrow keys or buttons to move between photos, and the trash icon to delete one.
- **Comments:** keep a dated log for each plant, such as first bloom, pests, or how it came through the winter.
- **Edit or delete a planting:** in the planting panel, click **⋯** and choose **Edit planting** or **Delete planting**. Deleting also deletes its photos and comments.

### Arranging plants in a bed

You can place each plant where it stands in the bed. Placed plants appear on the map as plan symbols at their full-grown width: drifts of colored circles for perennials and grasses, see-through canopies for trees. Planned plantings are drawn faded. Hover over a plant to see its name.

- **Start:** open a bed, click **⋯**, and choose **Arrange plants on the map**. The bed needs an outline and at least one planting. The map zooms to the bed and a toolbar appears at the bottom (at the top on a phone).
- **Choose the planting** to place from the list; it shows how many of each are placed. **Clear** removes all of the chosen planting's plants.
- **Place one plant:** choose the circle-with-plus tool and click in the bed. Good for trees and shrubs. Clicks outside the bed are ignored.
- **Fill an area:** choose the hexagon tool, click corners around part of the bed, and click the first corner to finish. The area fills with plants in staggered rows, the way a drift is planted. **Spacing** starts at the plant's mature spread; set it smaller for a denser planting. The part of the area outside the bed is left empty.
- **Move or remove:** with the arrow tool, click a plant to select it, drag it to move it, and press Delete (or **Remove plant**) to remove it. A plant dragged outside the bed is ringed in red and must be moved back before saving.
- **Save:** nothing is kept until you click **Save**; **Cancel** throws your changes away. Saving sets each planting's **how many** to the number placed. While a planting has plants placed, its count can't be typed in the planting form; it follows the map.
- If someone else saved the same bed's arrangement first, your save is refused; click **Discard mine and reload** to see theirs.

### Site features

Draw the things your beds sit among, so the map reads like a garden plan: the house, a shed or garage, a deck or patio, the driveway, sidewalks and walkways, lawn, garden paths, fences, existing trees, stepping stones, boulders, a birdbath, and a compost bin.

- **Show or hide them:** click **Site** at the top of the map. Hover over any feature except lawn to see what it is.
- **Start editing:** click **Draw site features** (or **Edit site features** once there are some).
- **Draw:** pick what to draw from the **Draw…** list. Areas (house, driveway, lawn and so on): click each corner and click the first corner to finish. Paths and fences: click along the line and double-click to finish. Trees and objects: click where it stands.
- **Details:** a new feature is selected straight away. Change its kind, type a label such as "Red maple", and set its size: a tree's canopy width, a path's width, or an object's width. Each kind starts at a typical size. Click a feature later with the arrow tool to change it, drag it to move it, or drag its corners to reshape it. The trash icon deletes it.
- **Save and Cancel** work as in the irrigation sketch, including when someone else saved first.

Lawn and paving are drawn under the beds; existing trees and objects are drawn over the beds but under your plants.

### Irrigation sketch

Each home can have a sketch of its irrigation drawn over the map: drip zones, pipe runs, sprinkler heads, drippers, valves, spigots, and rain barrels. It's a picture for planning and remembering where things are; it doesn't track flow or coverage.

- **Show or hide it:** click **Irrigation** at the top of the map. Hover over any pipe, zone, or marker to see what it is.
- **Start editing:** click **Sketch irrigation** (or **Edit irrigation** once one exists). A toolbar appears at the bottom of the map; on a phone it sits at the top. Drawing is easiest on a computer.
- **Draw a pipe:** choose the curved-line tool, click along the route, and click the last point again (or double-click) to finish.
- **Draw a zone:** choose the shape tool, click each corner, and click the first corner to finish.
- **Place a marker:** choose a sprinkler head, dripper, valve, spigot, rain barrel, or general marker, then click the map.
- **Label and color:** a new item is selected straight away; type a label such as "Zone A" and pick a color. Click any item later with the arrow tool to change it, drag it to move it, or drag its points to reshape it. The trash icon deletes the selected item.
- **Save:** nothing is kept until you click **Save**. **Cancel** throws away your changes. If you try to leave the home with unsaved changes, you'll be asked first.
- **If someone else saved first:** when two people edit the same sketch, the second save is refused rather than overwriting the first. Click **Discard mine and reload** to see their version, then make your changes again.

While you're editing site features or irrigation, or arranging plants, beds can't be clicked or drawn, and the other editors can't be opened; save or cancel first.

### Planting plans

Click **Planting plan** under the home's address (or **Print this bed's planting plan** in a bed's **⋯** menu) for a sheet to print: the property drawn to scale in flat plan colors, every placed plant as its symbol at mature size, a plant list, a north arrow and a scale bar.

- **Sheet:** the whole property, all of one yard, or one bed. A yard or bed sheet zooms in on it and lists only the plants it shows.
- **Paper:** letter, legal or tabloid, all landscape. The plan picks the largest standard scale that fits, such as 1/8" = 1'-0". Print at actual size (100%, not "fit to page") and you can measure the plan with an architect's scale.
- **Plant list:** every species on the sheet with its symbol, common and scientific names, bloom months and how many are drawn, grouped by plant form or by soil moisture.
- **Bloom color:** drag the slider to a month and only the plants blooming then keep their flower color; the rest turn foliage green. Slide back to **All year** to show every plant in its bloom color.
- **Notes:** click **Add a note**, click the spot it's about, type the note and click **Add note**. Drag a note to move its text; select it to change the words, drag the ringed dot to move what it points to, or delete it. Notes are saved as you go and appear on every sheet that shows their spot.

Only plants you've placed on the map appear on the plan (see [Arranging plants in a bed](#arranging-plants-in-a-bed)).

### Reports

Click **Reports** in the top bar. Every report covers only homes you're a member of, and keeps its choices in the page address, so you can bookmark it or reload without losing them. Click **Print** for a clean printout without the app's menus and buttons.

- **Maintenance calendar:** what to do each month for the plants you have: prune, cut back, leave stems and seed heads standing for wildlife, water new plantings in their first summer, and plant what's planned. Pick a home or all homes, then click a month; the number under each month is how many tasks it has, and this month is outlined in gold. **Whole year** lists every month that has tasks, which is the view to print. Your own maintenance notes for a planting appear under its task. The timing suits the mid-Atlantic; shift it a few weeks earlier in warmer areas and later in colder ones.
- **Shed poster:** from the maintenance calendar, click **Shed poster** for one property's whole year on a single landscape sheet to pin up where you keep your tools. Each month lists its tasks, the plants, and the beds they're in (with how many plants), followed by a short how-to; your own maintenance notes are gathered in a box at the end. Print it landscape; a large property may run to a second page.
- **Plants to try elsewhere:** pick the home where plants are doing well and the home you're planning for. It lists plants marked Planted at the first home that aren't yet at the second, and which of the second home's beds have the sun and moisture they need. The swap button reverses the two homes.
- **Purchase history:** every planting with a purchase date, source, or price, newest first, including removed ones, with the total spent. Filter by home, purchase dates, or source (for example a nursery's name).
- **Bed summary:** for one home, each bed's growing, planned, and removed plantings, how many plants and species it has, and what was spent on it, with totals.

### Plant catalog

The plant catalog is a shared list of plant species, open from **Plant catalog** in the top bar. It starts with 45 plants native to Virginia, from wildflowers to shade trees, and everyone who uses the app shares the same catalog.

Each plant in the list shows its **plan symbol** (how it will be drawn on garden plans), its plant form, whether it's native, its sunlight and moisture as icons, its size, and a **bloom calendar**: a strip of twelve months with the bloom months filled in. The current month's letter is bold, so you can see what's flowering now.

- **Search:** type in the search box to match common or scientific names, native range, or description. Partial words work, so "cone" finds Purple Coneflower.
- **Filter:** click a **Plant form** (tree, shrub, perennial, grass…), **Native status**, **Sunlight** or **Moisture** choice to narrow the list, and click it again to clear it. Plants marked "Sun to shade" or "Dry to wet" tolerate a range, so they show up under any specific choice. Click tags under **Wildlife and uses** (pollinator, rain-garden…) to show only plants with all of the selected tags; click a tag again to remove it.
- **More results:** the list shows 20 plants at a time; click **Load more** at the bottom for the next 20.
- **See a plant:** click its name for its full details: plant form, native status, bloom time and color, plan symbol, mature height and spread, native range, description, tags, and reference links. Going back with **← Plant catalog** or the browser's back button returns you to the list with your search and filters still applied.
- **Add a plant:** click **Add species**. Common name, scientific name, sunlight, and moisture are required. Set both bloom months or neither; a start month later than the end month (Nov to Feb) means it blooms over the winter. Enter the mature height and mature spread (how wide the plant gets) in ft, in, m, or cm using the unit picker next to each (feet is the default); changing the unit converts the number you typed. Spread is what sets how much room a plant needs in a bed, or how far a shade tree reaches beyond it. Choose the plant form, native status and bloom color; pick "None (foliage)" for plants grown for their leaves or with flowers too small to notice. Enter tags separated by commas.
- **Plan symbol:** the form shows a live preview of how the plant will be drawn on garden plans. It's filled with the bloom color (or a green for foliage plants) and has a pattern inside. Trees have a scalloped canopy, grasses a tuft, ferns fronds. If two plants you'll use together look alike, change one's **Pattern** or tick **Custom color** to pick another color.
- **Edit a plant:** on the plant's page, click **Edit**.
- **Delete a plant:** on the plant's page, click **⋯** and choose **Delete from catalog**. A plant that's used in any planting can't be deleted; the menu says how many plantings use it.

Each scientific name can only be in the catalog once.

People with view-only access to a home can see it, its yards, its beds, bed comments, the site features, and the irrigation sketch but won't see the edit, delete, drawing, or comment controls.

## What's coming

The planned application lets you:

- Manage multiple properties ("homes"), each broken into yards (front/back/side).

See the [product concept](../../concept.md) for the full vision and the [roadmap](../../plan.md) for delivery order. This page will grow section by section as each sprint ships.
