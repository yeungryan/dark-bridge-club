# Ryan's to-do list

Things Ryan raised that aren't decided or built yet. Updated in each PR that touches one.

## Open
1. **Underdog bonus (tabled, round 23).** A pair with few high-card points that wins gets 2 instead of 1.
   - To decide: the cut-off, *15 or fewer* (recommended) or *14 or fewer*.
   - Proposed details: defending wins count (in the bot simulation and in our real games, nearly all weak-pair wins came from defending); shown only on the result screen; doesn't stack with sweeps; past games unchanged.
   - Optional: a "Giant Killer" award.
   - Evidence so far: 20,000 bot deals (weak pairs, 15 or fewer, win 9.5%) and our 19 real games since the 0–0 reset (they won 2 of 7, which could be luck). Rerun the read-only check script after another 30–50 real games.

2. **Ending the night when someone has left without agreeing (round 25).** All four have to agree, so if the player who left hadn't agreed, the other three wait for them or for the 30-minute auto-close. Option to decide: let the three who are here end the night once the fourth has been away a while (e.g. 2 minutes).

## Decided
- **Votes while paused (round 25):** agreeing to end the night or the game, and "Keep playing", work while the table waits for someone who's away (spec S08).
- **Select, then Confirm Bid (round 24):** tap a chip to select (gold check), Pass becomes Confirm Bid, tap again to deselect (spec S12).
- **Lift to select (round 23):** sliding a finger across cards or bid chips selects on lift, never on a pause. Kept.
- **Who are we waiting for (round 23):** option C in the lobby, 2 minutes before *away*, the night starts unless someone is away, and an "on another screen" hint (spec S08).
