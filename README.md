# UMT Lahore · Campus Ride

![A blue car beside the UMT Greens at sunset, with the Main Building behind](src/background.jpg)

Open **dist/index.html** in a current desktop browser. The game works offline. WebGL 2 provides the full lighting and wet surfaces. A lighter Canvas renderer starts on devices without WebGL 2. Reference links open online.

The first view faces the white car entrance. The blue Girls Gate is immediately to the left. Boys Gate is farther along the same road. Press **W** to enter straight ahead. For a car, select **Drive from Main Gate** in the menu. The two pedestrian entrances are excluded from car routes.

Choose **Guided tour** for a 42-stop circuit. Steering, accelerating or braking returns control to you. The car tour pauses on the nearest connected road and shows the destination. When exploring on your own, park and switch to walking for destinations off the road. The whistle and speed penalty are game mechanics.

Open **gallery/index.html** for 55 model views, including five views of the aircraft and three of the car entrance. Search by place name, select a picture to enlarge it or open the reference links to compare the model with the campus. Some references cover the area generally. The gallery works offline except for those links.

## Controls

| Action | Control |
| --- | --- |
| Move, reverse and turn | WASD, arrow keys or touch buttons |
| Look around | Drag or swipe |
| Zoom in follow and aerial views | Scroll |
| Walk, cycle, drive | 1, 2, 3 |
| Brake or boost | Space or Shift |
| Main Gate or Jet 1203 | G or J |
| Follow, first person, aerial, overhead and free flight | C |
| Free flight, climb, descend | V, E, Q |
| Choose a destination, set a route or jump to a viewpoint | M or the mini-map |
| Day, sunset, night, clear, cloudy, rain and fog | Weather button |
| Ambient audio, bell or horn | F, H |
| Take a picture without the rider or interface | P then press the shutter |
| Return to the Greens | R |
| Menu, references, fullscreen or exit photo mode | Escape |

Approach each stop to add it to your discovery count. Progress uses local storage where supported. Browsers may handle this differently for local files and private browsing.

## Suggested ride

1. Enter through the Main Gate. SAI is on the right. Continue towards Administration, faculty parking, Cohort 2 and Jamia Masjid.
2. Pass the commerce and design buildings, then return from the South Gate via Zero Point and UMT Greens.
3. Visit South Block and the flag area. Ride under the patterned arches to Centre Block.
4. Continue to North Block. Explore the front of the main cafeteria and the lane at its back, then the admissions side, North Gate 1 and the Happiness Center.
5. Pass Symposium, the library and SEN before returning along C Solar Walk. Look for the white UMT letters beside the Greens. Finish by the separate pedestrian opening at Girls Gate. Try this stretch at night in the rain.

## Visual details

The STD entrance follows the two supplied photos. It has four lower cusped arches, five upper openings, a large pointed stone frame, broad steps, paired columns, wood screens, rooftop panels and palms. The model uses open areas for the main arcade, the solar walk and the café frontage. Most other interiors remain closed.

The lawn combines sparse and leafy ground scans, moving blades and a worn cricket strip. Rain adds drops, gusts, splashes, puddle ripples and a reflected view of the buildings. The directional light, cloud cover, fog, wetness, lamps, vehicle lights and umbrellas respond to weather and time. The audio is on by default, starts with your first tap or key press, and includes a delayed thunder sound and softer rain under covered walkways.

The aircraft stands at the bend between Palm Drive and South Drive. Look for the number 1203, round intake and splitter, paired canopy, roundels, exposed wheels, white supports, display plaque, flowers and clipped UMT hedge. Press J for the side profile, then select Zero Point on the map for the front view. The gallery uses offscreen renders of the same 3D scene. WebGL lighting, shadows, textures and people in motion can differ.

## Scope and references

This is an unofficial outdoor reconstruction. It blends UMT’s earlier campus plan, its labelled panorama, satellite imagery, mosque references and recent campus posts, including the five Instagram links supplied for the project. The in-game menu lists the links and additional viewing material. The buildings and characters are modelled in code. Map distances are in game metres.

The main portal, side arcade, palms, courtyard access, mosque portico and other exterior features are interpretations of visible details. No surveyed dimensions or complete current site plan were available. SAI uses the name and gate-side location supplied by the player. The precise identity and location of STD2 remain unverified. It appears provisionally beside SDT. SST 2 / Cohort 2 is a separate stop. Smaller buildings, some paths, parking, signs and planting are approximations. Most indoor spaces are outside the playable area. Driving routes are for this game only.

The order and colours of the three entrances follow the visitor’s correction. The spacing and opening angles are estimates. The entrance wall, narrow cutouts, gatehouse, blue roofs and striped kerbs draw on street and campus footage. The cafeteria sign, green awning and seating use older gallery details. The Happiness Center facade draws on opening photos and its location is approximate. The exact ILM Office door, shuttle bay and shopfronts are illustrative. The model does not cover every indoor room or every corner of the campus.

Each map destination includes a reference. Open the menu for the full collection. The gallery groups the links by stop.

- [Zero Point](https://www.google.com/maps/search/?api=1&query=31.4503435,74.2924593), [UMT Sociology aircraft footage](https://www.facebook.com/reel/682955314672447), [aircraft garden](https://www.instagram.com/p/DVX87WSjFYn/) and [aircraft markings](https://www.instagram.com/p/DgJxlAUll9H/)
- [Supplied reel](https://www.facebook.com/share/r/1KeKriStHV/?mibextid=wwXIfr), [campus video](https://www.youtube.com/watch?v=8uKr_7huPc4) and [short](https://www.youtube.com/shorts/CUuItc8pBd4)

- [UMT campus map](https://oin.umt.edu.pk/Campus-map.aspx) and [map key](https://admin.umt.edu.pk/Media/Site/oin/FileManager/2021/Map-only.jpg)
- [December campus walk](https://www.youtube.com/shorts/OIHOHl0UqKs), [night view](https://www.youtube.com/shorts/LKhaTP9x8uc), [orientation view](https://www.youtube.com/shorts/arC3edBKwQU) and [arcade construction](https://www.youtube.com/watch?v=-NL24KjiQlY)
- [UMT Happiness Center](https://spp.umt.edu.pk/happinesscenter/Contact-and-Follow-Us.aspx) and [map listing](https://www.google.com/maps/search/?api=1&query=Happiness+Center+UMT+Lahore)
- [Girls Gate](https://www.google.com/maps/search/?api=1&query=Girls+Gate+UMT+Lahore) and [cafeteria](https://www.google.com/maps/search/?api=1&query=UMT+Cafeteria+Lahore)
- The four surface images in src/scans are [Poly Haven](https://polyhaven.com/textures) textures, [CC0](https://polyhaven.com/license). The skyline and clouds are procedural. The game contains no embedded map tiles or social media footage.

## Source and checks

The included dist/index.html is ready to play. To rebuild from source with Node.js 20 or newer, run `npm install`, `npm test`, then `npm run build`. Serve dist as static files if desired.

- src/world.js contains the plan, circuit, obstacles and routing costs.
- src/street.js and src/zero.js contain the entrances and the aircraft display.
- src/buildings.js and src/landscape.js model other campus buildings and grounds.
- src/software.js draws the same meshes in the lightweight renderer.
- src/references.js maps links to stops. Run `node gallery.mjs` to rebuild the gallery page from the included JPEG files. To regenerate the renders after a model change, run `npm install --no-save @napi-rs/canvas`, then `node render-gallery.mjs`. Run `node gallery.mjs` again to update the labels.
- src/actors.js defines the rider, vehicles and pedestrians.
- src/art.js and src/air.js handle meshes, light and weather.
- src/surfaces.js, src/grass.js and src/render.js handle surface textures, procedural blades, the reflection camera and the depth and color passes.
- src/play.js, src/ui.js, src/page.html and src/style.css handle movement, controls and the map.

The route test checks all 5,292 start, destination and travel mode combinations. It also checks the entrance order, road restrictions, model bounds and circuit coverage. The controls test runs the game in Node with a simulated display and checks all three guided tours, search, first ride, climate controls and restart. These checks cover game logic. They do not measure actual browser frame rate or validate GPU rendering. The Three.js license is embedded in the game.
