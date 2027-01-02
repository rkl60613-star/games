# Working on this game

NOTE FOR ANY CHAT EDITING THIS GAME. More than one chat works on this file, so nothing may be saved over a newer copy.
1. Right before saving, check the artifact's current version. If it is not the one your copy came from, read the live file again and redo only your own change on top of it.
2. Never save an older full copy, and never pass a new base version with an old file.
3. Push the same file to GitHub after saving (jetstream/index.html in the games repo), and add one line to the log below.
Who is working on what: chat "Nightjar stealth catamaran" = fitting out destroyers in 3D (functions f3..., F3_..., DDPLAN). Chat "Fighter engines in 3D" = fighters in 3D with every engine (FTR3_LIB, and fp3..., FP3_... in the plane designer). The submarine chat = submarines in 3D (SUBR, SUB, and b3..., B3_... in the ship designer). Chat "3D battleships" = battleships in 3D (BG, BB, B_..., and bFit, bMain, bDraw and the rest in the ship designer; not b3...). The "Plan for 3D planes and navy" chat = the shared 3D system (FIT3_THREE, Kit, G3_ALL with core, Air and Sea, g3P, g3Pic) and new plane and ship types for it. The main chat = everything else.

## Log


v73, v74: 3D spot-by-spot fitting for modern destroyers, gun and missile toggle (Nightjar chat)

v75: 13 modern sea projects in the X Lab; rotor and wing sails (windOf, windSpots, rotS, wngS); closed gun housings (gunEnc, encG); railgun and laser can come early. In the 3D fitting only f3ItemY changed. (main chat)


v76: the 3D fitting works for older destroyers too, 1893 to 1985 (ODPLAN, buildOld, and o..., O_..., OV in the ship designer). Only the 3D fitting parts changed. (Nightjar chat)


v78: fighters in 3D in the military design bureau, with a model of every fighter engine (FTR3_LIB, fp3...). The SpaceX Merlin is now engine id "merlin1", because it shared "merlin" with the Rolls-Royce one. (Fighter engines chat)


v79: every submarine from 1864 on can be fitted out in 3D (SUBR, SUB, b3..., B3_...). Two small hooks outside that: the flat picture is hidden for submarines, and a button jumps to the 3D card. (submarine chat)


v80: battleships in 3D: all 27 real layouts plus Iowa rebuilt, Yamato and the Trump class, guns changed spot by spot (BG, BB, B_..., b... in the ship designer); Yamato and the Trump class are for sale, and battleships can be designed again from 2026. Small edits to castOn, shipOk and the preview line; no f3... or o... function was rewritten. (3D battleships chat)


v81: one shared 3D engine for the whole game (loaded once, one graphics context). Models can be made of named sections with build stages (G3, Air, Sea). Design lists show 3D pictures for fighters, destroyers, submarines and battleships. No f3, b3, B_ or fp3 function was rewritten; the kit inside FIT3_LIB is a newer copy with everything the old one had. (3D system chat)
v82: the Trump-class battleship carries 200 missile cells (was 128), up to 264 in the designer. Only the battleship code changed. (3D battleships chat)
v83: six more close-in mounts on the Trump-class battleship, as two new spots in the designer (od, ux) that also take a Phalanx. Only the battleship code changed. (3D battleships chat)
v84: the Trump-class battleship has modern boats, torpedo tubes and decoy launchers (new designer spots tp, dc), and its radar panels sit flat on the walls. Only the battleship code changed. (3D battleships chat)


v85: Every plane and warship in 3D: 360 real bombers, airliners, business jets, transports, helicopters, airships, carriers, cruisers, frigates, landing ships, ironclads and sailing ships, plus player designs, with a 3D card in the designer and 3D pictures in the lists


v86: carrier capable fighters now look it in 3D: wings that fold (new Fold wings button, and they swing up once when the option is switched on), a striped hook, twin nose wheels with a catapult bar, thicker legs and navy paint. Nuclear ships of every kind have no smokestack, only a low reactor house (G3 noStacks, M.nuk, BB fun with o.nuk). Saved fighters are drawn in the paint of their own year. (3D system chat)


v87: a ship's model and all of its settings are in one box now, so nothing about a ship sits in two places. Run engines works on every ship and plane: ships put to sea with a bow wave, a wake and funnel smoke (none on nuclear ships), sailing ships set their sails, jets blow exhaust or afterburner. The same button is on the destroyer, battleship and submarine cards. New: the XB-70 Valkyrie, a real six-engine Mach 3 bomber from 1965, its J93 engine, and a six-engine choice for your own bombers. In code: Way and Burn next to Sea and Air, svPanel wrapped once more after the V3 card, kit viewer gained draw, castWith and also. (3D system chat)


v88: dry docks in 3D: every build line is a yard seen from an angle with keel, hull, outfitting, flooded paint dock and pier, cranes that carry the blocks in, and scenery that changes with the era from timber docks to robot welders. X Lab in 3D: all 55 projects have a model in the hangar, the dock and on every card. Merchant ships in 3D: cargo ships, tankers, ro-ros, liners, ferries, yachts, icebreakers, and the stealth catamaran. The 3D models moved out of this page into models3d.js next to it, so keep that file when you save the game; it is built from jetstream/3d/. In code: drawYardRow, yardRowH and yardWide are wrapped (Y3), drawXHangar and xlabView once more (X3). (3D system chat)


v89: the aircraft factory floor in 3D: every assembly line is a hall seen from an angle with body, wings, engines, paint and the apron outside, in five eras, and planes come out in their buyer's colors. Every real fighter jet has its own true shape, with see-through canopies, seats, landing gear legs, bays and doors. A design that starts from a real plane or ship keeps its true shape until you change its layout (bp, bpReal). The museum is drawn from the 3D models. The strip of waiting planes and ships under the factory is gone; the shipping line keeps its harbor. In code: Hall and HK in models3d.js, H3 and drawHall3 next to Y3, top3 for pictures from above, JETS inside FTR3_LIB0. (3D system chat)


v90: the works is one live 3D map (W3, w3..., Works in models3d.js): dry docks side by side on the water, assembly lines behind, a campus and a test field. Drag to turn, Move to walk about, zoom, full screen. Every upgrade is on it as a building, a test rig or equipment on the lines, comes up out of the ground when bought, and shows what it changed. Finished planes take off, ships sail, rockets launch. Rockets, missiles, torpedoes, spacecraft and radars are 3D types with their own halls (spacekit.js). Every real fighter has its own shape and paint, propeller ones too, and the player's military upgrades show on his fighters. Fighter library moved from the page into models3d.js. The torpedo designer shows which ships it fits and why not (torp4.js); about 5,000 ship names with a picker (names4.js). Museum in the Market redraws when the 3D models are ready. (3D works chat)


v91: the works map moves like a map: drag to move, scroll to zoom at the pointer, right-drag or the turn buttons to turn, two fingers on a phone; the backs of the dry docks stand in one line and the campus sits closer. Weapons can be chosen on every naval ship (arms4.js, P.sv.fit, M.fits): carriers, cruisers, frigates, corvettes, amphibious ships, ironclads, sailing ships, armed merchants and liners. (3D works chat)


v92: every train in 3D (types/steam.js, dielec.js, trainsets.js, railkit.js): 26 locomotives and trainsets, coaches and freight cars, the locomotive works as a map, a live view on its design page, and your trains passing your station (loco4.js, L4, l4...). Naval engines in 3D (types/shipeng.js, neng4.js): an engine room on every ship's design page with every engine and what it changes, ship engines of your own design, and a Naval kind in the engine works from 1840 (it was called Aero Engine Works). Every weapon says what it fits and why not: missiles, bombs and radars on ships, planes and trucks (weap4.js). Show pads marks every mounting point on every naval ship (arms4.js, M.fits). Submarines can't take steam or gas turbines. Ship engines stay on sale until their real last years. (3D works chat)
