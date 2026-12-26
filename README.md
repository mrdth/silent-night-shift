# Silent Night Shift

A Christmas Eve stealth platformer built with Phaser 3. Deliver 26 gifts across eight houses, from Mistletoe Cottage to Starfall Palace.

[Play Silent Night Shift](https://mrdth.github.io/silent-night-shift/)

Run `npm start` and open [http://127.0.0.1:4173](http://127.0.0.1:4173). Phaser is bundled locally, so the game runs without installing npm dependencies.

| Control | Action |
| --- | --- |
| Left and right arrows or A and D | Move |
| Space, Up, or W | Jump |
| Shift or S | Sneak |
| Down + Space | Drop through a platform |
| E | Deliver a gift up close or take the treat |
| Hold E, then release | Aim and toss a gift from a distance |
| Q | Swap parcels when Santa mixes them up |
| Esc | Pause or resume |

On a touchscreen, Play starts fullscreen where the browser supports it. Rotate to landscape for the widest view. Hold either arrow on the left to move, tap Sneak to toggle it, and use the right-side buttons with your other thumb. Open Menu to pause, change fullscreen or sound, restart the route, or switch to the whole-house view when the camera is following Santa.

Look above each pillow to see the sleeper’s wish. If Santa mixes up the parcels, the action prompt shows what he’s carrying. Swap until the pictures match. A correct delivery turns the wish into a heart and the toy drops onto the quilt. A wrong gift gets a red cross. In ghost races you’ll need to swap and try again.

Each stocking you fill lights up a section of the garland and a little more of the Christmas tree. When the last gift lands, follow the golden star to the treat table. Sneak near sleepers to quiet footsteps and soften landings. Watch for question marks over the beds as Alert rises. If Santa gets caught, retry that house.

- **Mistletoe Cottage.** Sneak up the creaky stairs to the loft.
- **Holly House.** Sneak past the dog and stop when it listens. Wait for it to fall asleep before moving again, or take the beam overhead.
- **The Snowdrift Inn.** Jump the toy train as it approaches or bypass it on the balconies. Sneak under the bells and take a running jump across the gap.
- **Lantern Lodge.** Cross behind the sweeping light or crouch behind a log crate. Climb up from the right and watch for the train on the loft.
- **The Last Light.** Outrun the train downstairs, then sneak past the dog on the ice. Climb to the attic for cocoa.
- **Clockwork Hall.** Jump onto the gold lift when it dips. Ride it up to the balconies and sneak under the bells. Tea is on the left.
- **Aurora Chalet.** Jump the train, then climb the shelves on the right. Step onto the cable car when it docks to reach the far stocking. Ride back for cider.
- **Starfall Palace.** Dodge the spotlight downstairs. The twin lifts move in opposite directions. Use them to reach the icy wings and jump to the high central balcony for a gingerbread star.

Lifts pause at both ends. The gold arrow shows which way the lift will go next. Stand still on a moving lift to aim a gift toss. Release while the stocking is still in range.

Toy trains pause at each end of their tracks. Touch one and its whistle wakes the house.

Milk and cookies quiet Santa’s boots. Sherry makes Santa sway and slide. Beer blurs the room and mixes up parcels. Whisky combines heavier movement and visual effects with parcel mix-ups. Hot cocoa restores steady footing, peppermint tea widens the green band for tosses, and spiced cider mixes up parcels.

A treat affects the following house. In houses 3–8, the HUD shows the carried present as Santa approaches a stocking. When parcels get mixed up, compare Carrying and Needs, then use Q or Swap before delivering.

## Ghost races

Choose **Ghost races** on the title screen to race any of the eight houses. The blue Santa follows a recorded run and can’t disturb the house. You start with the previous house’s treat effect. Your first move, jump, swap or use starts the clock, the ghost and the hazards together.

Fill every stocking with the right gift, then take the treat. You can deliver in any order. Each delivery shows how far ahead or behind you are at that many gifts. On desktop, the panel below the house shows the ghost’s times and your margins.

Beat the staff time to earn a gold star on the house picker and race your own fastest run. Use **Choose house** from the race menu or results to switch houses or start a full route. Race records stay separate from route points and stars. This browser remembers them between visits when local storage is available.

## House cats

Each house has a cat to befriend. Hold **Shift** or toggle **Sneak** within a few steps of the cat for half a second. Watch the bar under the heart fill. You can keep moving as long as you stay close on the same floor.

Your new friend follows you around the house, halving the noise from footsteps, creaky stairs and landings. Bells, dogs, toy trains, the spotlight and missed throws are still dangerous. Try running up the cottage stairs with Pip, or jumping left from the inn’s middle shelf to find Maple.

Reach the treat to keep that cat in your route photo. If you get caught, befriend the cat again on your retry. Collecting all eight is optional and leaves points and stars unchanged.

## Gift tosses

Stand still facing an empty stocking. When the toss prompt appears, hold **E** or **Use**. Release when the marker is in the green band. Farther targets need more power. The green band gets narrower after sherry, beer and whisky, with the tightest timing after whisky. The marker sweeps back and forth, so you can wait for another pass. Move or jump to cancel.

Try tossing over the train at the Snowdrift Inn or up to the attic from the ice at The Last Light. You can move as soon as you release. A miss makes a loud thump and leaves the gift available for another try. Check Carrying and Needs before throwing when labels get blurry. Throws and hand deliveries score the same.

## Sleigh flights

After each of the first seven houses, choose **Fly for extra time** or skip directly to **Next house**. Hold Space or press and hold the playfield to climb. Release to dive. Guide the reindeer through the trail of 15 golden sparks.

Every five sparks add one second to the next house’s time target, up to three extra seconds. You keep that time on retries. Sparks don’t count toward the 24 route stars or add points directly.

## Scoring

Each house offers three stars. Match every gift, clear the house on the first try, and reach the treat before the bonus clock expires. The clock starts on your first move, jump or toss attempt, stops while paused, and resets on a retry. You can still finish after it runs out.

Correct gifts earn 100 points and wrong ones earn 35. Clearing a house earns 50 points, with 50 more for a first try and 50 for beating the clock. A perfect route is 24 stars and 3,800 points. Your best completed score is saved in this browser when local storage is available.
