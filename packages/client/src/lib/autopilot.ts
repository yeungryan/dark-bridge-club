// Dev-only (spec S22): lets the four-seat test page fill seats with practice bots.
// The bot sees exactly what its player sees, and acts through the same messages a person sends.
// Bots never propose or answer concessions; an offer to a bot simply expires. They never ask to
// play on, but agree when their partner asks.
import { ELEMENTS, partner } from '@dark/engine';
import { botCall, botCard } from '@dark/engine/bots';
import type { Connection } from './connection.svelte';

const THINK_MS = 450;

export function startAutopilot(conn: Connection): () => void {
  let pending: ReturnType<typeof setTimeout> | null = null;
  let lastKey = '';

  const tick = () => {
    const view = conn.view;
    const room = conn.room;
    if (!view || !room || conn.status !== 'open') return;
    // While the table waits for someone who's away, a bot still answers votes to end the night
    // or the game (the server takes those then), and does nothing else.
    if (room.paused && !(view.endNightVotes.length > 0 || view.endGameVotes.length > 0)) return;
    const me = view.me;
    const deal = view.deal;
    const key = `${view.endNightVotes.length}:${view.phase}:${view.dealNumber}:${deal?.calls.length}:${deal?.tricksPlayed}:${deal?.currentTrick?.cards.length}:${view.readyForNext.length}:${deal?.concession?.by}:${deal?.playOnAsk?.by}:${view.endGameVotes.length}`;
    if (key === lastKey) return;

    let act: (() => void) | null = null;
    const pick = conn.myAvatar;
    if (view.phase === 'lobby' && pick && !pick.avatar) {
      // A bot picks a random animal from its offer and a random element (S24).
      const avatarKey = `avatar:${pick.offered.join()}`;
      if (lastKey === avatarKey) return;
      lastKey = avatarKey;
      const animal = pick.offered[Math.floor(Math.random() * pick.offered.length)]!;
      const element = ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)]!;
      if (pending) clearTimeout(pending);
      pending = setTimeout(() => conn.send({ type: 'avatar', action: { type: 'lock', animal, element } }), THINK_MS);
      return;
    }
    if (view.endNightVotes.length > 0 && !view.endNightVotes.includes(me)) {
      // A bot agrees when a person proposes ending the night.
      act = () => conn.intent({ type: 'voteEndNight' });
    } else if (view.endGameVotes.length > 0 && !view.endGameVotes.includes(me)) {
      // ...or ending the game (round 21).
      act = () => conn.intent({ type: 'voteEndGame' });
    } else if (view.phase === 'partnerPick' && view.captain === me) {
      const choice = view.suggestedPartner ?? view.profiles.find((p) => p !== me)!;
      act = () => conn.intent({ type: 'pickPartner', partner: choice });
    } else if (view.phase === 'awaitingDeal' && view.dealer !== null && view.dealer === view.mySeat) {
      act = () => conn.intent({ type: 'dealCards' });
    } else if (view.phase === 'betweenDeals' && !view.readyForNext.includes(me)) {
      act = () => conn.intent({ type: 'readyForNext' });
    } else if (deal && view.mySeat !== null) {
      if (deal.phase === 'awaitingPlayOn' && deal.playOnAsk && partner(deal.playOnAsk.by) === view.mySeat) {
        // Bots never ask to play on, but always agree when their partner asks (Ryan, round 21).
        act = () => conn.intent({ type: 'deal', action: { type: 'playOn' } });
      } else if (deal.turn === view.mySeat && deal.phase === 'auction') {
        act = () => conn.intent({ type: 'deal', action: { type: 'call', call: botCall(deal, view.mySeat!) } });
      } else if (deal.turn === view.mySeat && deal.phase === 'play') {
        act = () => conn.intent({ type: 'deal', action: { type: 'play', card: botCard(deal, view.mySeat!) } });
      }
    }
    if (!act) return;
    lastKey = key;
    if (pending) clearTimeout(pending);
    // Round 11: a new set's lead waits until the last set has played out (the server says when).
    const leading = deal?.phase === 'play' && (deal.currentTrick?.cards.length ?? 0) === 0 && deal.tricksPlayed > 0;
    const wait = leading && room.leadOpensAt ? room.leadOpensAt - conn.now() + 100 : 0;
    pending = setTimeout(act, Math.max(THINK_MS, wait));
  };

  const interval = setInterval(tick, 150);
  return () => {
    clearInterval(interval);
    if (pending) clearTimeout(pending);
  };
}
