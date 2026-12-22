// The opening library. Moves were checked with Stockfish 19.
// Line format: "move explanation", one per row (separated by |). root = moves the bot always starts with.
import { LONDON } from './london.js?v=15';

const row = s => s.trim().split(/\s*\|\s*/).join('\n');
const V = (id, name, w, when, plan, line) => ({ id, name, w, when, plan, line: row(line) });
const Z = (id, t, pre, sol, hint, why) => ({ id, t, pre, sol, hint, why });

const ITALIAN = {
  id: 'italian', name: 'Italian Game', color: 'w', level: 'beginner', root: 'e4 e5', sig: 'e4 e5 Nf3 Nc6 Bc4',
  idea: 'Fast, natural development: knight to f3, bishop to c4 aiming at f7, then castle. A great way to learn how to attack.',
  lines: [
    V('main', 'Main line: Bc5', 14, 'Nc6, then Bc5', 'Build up slowly. Bring the knight from b1 to d2, f1 and g3, then push d4 when you are ready.', `e4 Take the center and open lines for your queen and bishop.|e5 Black does the same.|Nf3 Attack the e5 pawn and develop.|Nc6 Black defends it.|Bc4 The Italian bishop. It aims at f7, the weakest square near the black king.|Bc5 Black copies your idea.|c3 Prepare d4 and give your bishop a retreat square.|Nf6 Attacking e4.|d3 Protect e4 and keep everything solid.|d6 Black does the same.|O-O King to safety.|O-O Black castles too.|Re1 Support e4 so your knight on b1 is free to move.|a6 Making a hole for the bishop on a7.|Bb3 Tuck the bishop away before it gets chased.|Ba7 Same idea for Black.|h3 Stop Bg4, which would pin your knight.`),
    V('knights', 'Two Knights: Nf6', 12, 'Nc6, then Nf6', 'Keep the slow setup: castle, Re1, c3, and only then think about d4.', `e4|e5|Nf3|Nc6|Bc4|Nf6 Black attacks e4 at once.|d3 The calm answer. It protects e4 and avoids wild tactics.|Be7 A modest but solid square.|O-O Castle early. That is the Italian spirit.|O-O Black castles.|Re1 Back up e4.|d6 Solid.|c3 Prepare d4 and make room for the bishop.`),
    V('be7', 'Passive: Be7', 4, 'Nc6, then Be7', 'Black gave you the center. Take it with d4 and develop freely.', `e4|e5|Nf3|Nc6|Bc4|Be7 Safe, but passive.|d4 Black did not fight for d4, so take it.|d6 Holding e5.|O-O Castle first.|Nf6 Developing.|Nc3 All your pieces are coming out fast.`),
    V('nd4', 'Trap attempt: Nd4', 4, '3...Nd4', 'Do not grab e5. Trade knights and you are simply better.', `e4|e5|Nf3|Nc6|Bc4|Nd4 A famous online trap. If you grab e5, Qg5 gets dangerous.|Nxd4 Just trade. The trap is over.|exd4 Black's pawn is now far from home.|O-O King safe, and you are ahead in development.|d6 Black tries to catch up.|c3 Attack the lonely pawn on d4.`),
    V('h6', 'Timid: h6', 5, '3...h6', 'h6 wastes a move. Open the center before Black is developed.', `e4|e5|Nf3|Nc6|Bc4|h6 Black is afraid of Ng5, but this develops nothing.|d4 Open the center while you are ahead.|exd4 Black takes.|Nxd4 Your knight lands in the middle.|Nf6 Attacking e4.|Nc3 Protect e4 and develop.`),
    V('d6', 'Slow: d6 and Nf6', 4, '3...d6', 'Castle, and when Black plays Nf6 too early, jump to g5 and hit f7.', `e4|e5|Nf3|Nc6|Bc4|d6 Solid, but it shuts in the other bishop.|O-O Castle first.|Nf6 Black forgot about f7.|Ng5 Attack f7 twice.|d5 The only good defense.|exd5 Take, and Black's knight on c6 is attacked.`),
    V('philidor', 'Philidor: 2...d6', 5, '2...d6', 'Take space with d4, then develop toward the king and castle long if you like.', `e4|e5|Nf3|d6 Black protects e5 with a pawn.|d4 Hit the center right away.|exd4 Black gives up the center.|Nxd4 A strong central knight.|Nf6 Attacking e4.|Nc3 Protect e4.|Be7 Preparing to castle.|Bf4 Active development. Queen to d2 comes next.`),
    V('petrov', 'Petrov: 2...Nf6', 5, '2...Nf6', 'Take e5, step back and take the center with d4.', `e4|e5|Nf3|Nf6 Black attacks your pawn instead of defending.|Nxe5 Take it.|d6 Kick the knight before taking on e4.|Nf3 Step back.|Nxe4 Black wins the pawn back.|d4 Take the center.|d5 Supporting the knight.|Bd3 Attack the knight and prepare to castle.|Nc6 Developing.|O-O Now Re1 and c4 will pressure the knight on e4.`)
  ],
  puzzles: [
    Z('p1', 'Classic knockout', 'e4 e5 Nf3 Nc6 Bc4 h6 d4 Na5', 'Bxf7+', 'Look at the weakest square near the king.', 'After Kxf7 comes Nxe5 with check, and the black king is dragged into the open.'),
    Z('p2', 'Open diagonal', 'e4 e5 Nf3 Nc6 Bc4 h6 d4 exd4 Nxd4 f6', 'Qh5+', 'The f-pawn moved. Which diagonal opened?', 'f6 opened the line to the king. The check leads to a forced mate.'),
    Z('p3', 'Punish the careless knight', 'e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 O-O Nf6 Nc3 Nh5', 'Ng5', 'Two targets: f7 and h5.', 'Your queen now sees the knight on h5, and your knight hits f7. Black cannot save both.'),
    Z('p4', 'Fork with a pawn', 'e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 O-O Be6', 'd5', 'One pawn move hits two pieces.', 'd5 forks the bishop on e6 and the knight on c6.')
  ]
};

const CARO = {
  id: 'caro', name: 'Caro-Kann Defense', color: 'b', level: 'beginner', root: 'e4', sig: 'e4 c6',
  idea: 'Your answer to 1.e4. Play c6, then d5, and bring your light bishop out before e6. Very solid and easy to learn.',
  lines: [
    V('advance', 'Advance: e5', 12, 'd4, then e5', 'Bishop out, e6, then attack the center with c5 and pile up on d4.', `e4 White takes the center.|c6 Prepare d5 with a pawn behind it.|d4 White builds a full center.|d5 Challenge it right away.|e5 White gains space.|Bf5 The main point of the Caro-Kann. The bishop gets out before e6.|Nf3 Developing.|e6 Now lock the chain. Your bishop is already outside.|Be2 A quiet setup.|c5 Hit the base of White's pawn chain.|Be3 Defending d4.|cxd4 Release the tension at a good moment.|Nxd4 The knight takes back and attacks your bishop.|Ne7 Protect the bishop on f5 and develop.|O-O White castles.|Nbc6 Challenge the knight on d4. You are fully in the game.`),
    V('exchange', 'Exchange: exd5', 10, 'exd5, then Bd3', 'Develop quickly, pin the knight or annoy the queen with Bg4, and castle.', `e4|c6|d4|d5|exd5 White trades pawns.|cxd5 Take back toward the center.|Bd3 White stops Bf5.|Nc6 Attack d4.|c3 Defending d4.|Nf6 Develop.|Bf4 White develops the other bishop.|Bg4 Your bishop gets out anyway, with an attack on the queen.|Qb3 Hitting b7.|Qd7 Protect b7 and connect your pieces.`),
    V('classical', 'Classical: Nc3', 9, 'Nc3 and Nxe4', 'Trade the light bishops, play e6, then Ngf6 and castle. Your structure has no weaknesses.', `e4|c6|d4|d5|Nc3 White protects e4.|dxe4 Take first.|Nxe4 White takes back.|Bf5 Hit the knight and develop outside the pawn chain.|Ng3 The knight attacks your bishop.|Bg6 Step back.|h4 White wants to trap the bishop with h5.|h6 Make a hiding place on h7.|Nf3 Developing.|Nd7 Stop the knight from jumping to e5.|h5 White gains space.|Bh7 Safe and sound.|Bd3 Offering a trade.|Bxd3 Accept it. White's good bishop is gone.|Qxd3 White takes back.|e6 A rock-solid position.`),
    V('panov', 'Panov Attack: c4', 5, 'exd5, then c4', 'White gets an isolated d-pawn. Block it with a knight on d5 and aim at it.', `e4|c6|d4|d5|exd5|cxd5|c4 White attacks d5 with a second pawn.|Nf6 Defend and develop.|Nc3 More pressure.|e6 Support d5.|Nf3 Developing.|Be7 Get ready to castle.|cxd5 White opens the center.|Nxd5 The knight sits perfectly in front of the isolated pawn.`),
    V('fantasy', 'Fantasy: f3', 3, 'd4, then f3', 'f3 weakens White\'s king. Pin the knight with Bb4 and develop fast.', `e4|c6|d4|d5|f3 White holds the big center but weakens the king.|e6 Stay solid and open the bishop's diagonal.|Nc3 Developing.|Bb4 Pin the knight and pressure e4.|Bf4 Developing.|Ne7 Flexible, since f6 is less useful here.`),
    V('twok', 'Two Knights: Nc3 and Nf3', 5, 'Nc3, then Nf3', 'Pin with Bg4, trade on f3, and play a solid setup with e6.', `e4|c6|Nc3 White delays d4.|d5 Same plan.|Nf3 Both knights are out.|Bg4 Pin the knight.|h3 Asking the bishop to decide.|Bxf3 Trade. You will put your pawns on light squares.|Qxf3 White takes back.|e6 Solid as always.|d4 White takes the center.|dxe4 Trade when it is safe.|Nxe4 White takes back.|Nd7 Prepare Ngf6 so you can always take back with a knight.`),
    V('nf3', 'Quiet: Nf3', 4, '2.Nf3', 'You get the same solid position as in the Exchange line.', `e4|c6|Nf3 A flexible move.|d5 Nothing changes.|exd5 White trades.|cxd5 Take toward the center.|d4 White takes space.|Nc6 Develop and look at d4.`),
    V('bc4', 'Beginner try: Bc4', 4, '2.Bc4', 'd5 hits the bishop at once. You gain time and equalize easily.', `e4|c6|Bc4 Common online, but it runs into your main idea.|d5 Attack the bishop with a free move.|exd5 White trades.|cxd5 The bishop has to move again.|Bb3 Stepping back.|Nf6 You are already comfortable.`)
  ],
  puzzles: [
    Z('p1', 'Loose center', 'e4 c6 d4 d5 f4', 'dxe4', 'Is e4 protected?', 'f4 does not protect e4, so the pawn is free and White\'s king is weaker.'),
    Z('p2', 'Hidden double attack', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nh5', 'Qa5+', 'A check can win a piece.', 'The check comes first, and then you take the undefended knight on h5.'),
    Z('p3', 'Unprotected again', 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 f3', 'Nxd4', 'What does your knight attack?', 'White\'s bishop on d3 blocks the queen from protecting d4.'),
    Z('p4', 'Say thank you', 'e4 c6 Bc4 d5 Nf3', 'dxc4', 'Do not overthink it.', 'White ignored the attack on the bishop. Always check if your opponent answered your threat.')
  ]
};

const QGD = {
  id: 'qgd', name: "Queen's Gambit Declined", color: 'b', level: 'beginner', root: 'd4', sig: 'd4 d5',
  idea: 'Your answer to 1.d4. Meet it with d5 and e6, develop behind a strong pawn, castle, then free yourself with c5.',
  lines: [
    V('main', 'Main line: Bg5', 10, 'c4, Nc3, Bg5', 'Trade a few pieces, play b6 and Bb7, then break with c5.', `d4 White takes the center.|d5 Take your share.|c4 The Queen's Gambit. White offers a pawn to pull you off the center.|e6 Decline it and support d5.|Nc3 More pressure on d5.|Nf6 Defend and develop.|Bg5 Pinning your knight.|Be7 Break the pin.|e3 Opening the other bishop.|O-O Castle early.|Nf3 Developing.|h6 Ask the bishop to decide.|Bh4 It keeps the pin.|b6 Prepare to put your last bishop on b7.|cxd5 White trades.|Nxd5 Take with the knight to swap pieces.|Bxe7 White trades bishops.|Qxe7 The trades ease your game. c5 comes next.`),
    V('exchange', 'Exchange: cxd5', 8, 'Nc3, then cxd5', 'Play c6, Re8 and Nf8. Your knights are well placed and e4 is a good outpost.', `d4|d5|c4|e6|Nc3|Nf6|cxd5 White fixes the structure.|exd5 Take back and free your light bishop.|Bg5 The usual pin.|Be7 The usual answer.|e3 Developing.|c6 Make d5 rock solid.|Bd3 Aiming at your king.|O-O Castle.|Nf3 Developing.|Nbd7 Support the other knight.|O-O White castles.|Re8 Take the half-open e-file.`),
    V('bf4', 'Modern: Bf4', 7, 'Nf3, then Bf4', 'Castle and hit the center with c5 as soon as you can.', `d4|d5|c4|e6|Nc3|Nf6|Nf3 A flexible choice.|Be7 Prepare to castle.|Bf4 The bishop takes an active diagonal.|O-O King first.|e3 Solid.|c5 The key freeing move.|dxc5 White takes.|Bxc5 You get an active bishop and an equal game.`),
    V('london', 'London System: Bf4', 14, '2.Bf4', 'Attack d4 with c5 and Nc6, then offer to trade White\'s London bishop with Bd6.', `d4|d5|Bf4 The London. You know it from the other side.|Nf6 Develop.|e3 White's usual base.|c5 Hit d4 at once.|c3 Holding d4.|Nc6 Add pressure.|Nf3 Developing.|e6 Open your other bishop.|Nbd2 Developing.|Bd6 Challenge the London bishop.|Bg3 White steps back.|O-O Castle. You have a fully equal game.`),
    V('catalan', 'Catalan: g3', 4, 'Nf3, then g3', 'Take on c4 at the right time, then play b5 and Bb7.', `d4|d5|c4|e6|Nf3 White waits with the other knight.|Nf6 Develop.|g3 The bishop goes to g2.|Be7 Stay calm.|Bg2 A strong diagonal.|O-O Castle.|O-O White castles.|dxc4 Now take. White needs time to win it back.|Qc2 Attacking c4.|a6 Prepare b5.|Qxc4 White gets the pawn back.|b5 Gain time on the queen.|Qc2 Stepping back.|Bb7 Fight for the long diagonal.`),
    V('bdg', 'Gambit: e4', 3, '2.e4', 'Take the pawn, develop with g6 and Bg7, and castle. You are a healthy pawn up.', `d4|d5|e4 The Blackmar-Diemer Gambit. White wants a quick attack.|dxe4 Take it.|Nc3 Attacking e4.|Nf6 Protect it.|f3 White offers more.|exf3 Take again.|Nxf3 White has open lines, you have an extra pawn.|g6 A safe setup against the attack.|Bc4 Aiming at f7.|Bg7 Next you castle and keep the pawn.`),
    V('colle', 'Quiet: Nf3 and e3', 8, 'Nf3, e3, Bd3', 'Hit the center with c5 and develop. Watch for White\'s e4 push.', `d4|d5|Nf3 A quiet setup.|Nf6 Develop.|e3 Solid.|e6 Match it.|Bd3 Looking at h7.|c5 Take space on the queenside.|c3 Holding d4.|Nc6 Everything is natural.`)
  ],
  puzzles: [
    Z('p1', 'The Elephant Trap', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5', 'Nxd5 Bxd8 Bb4+', 'White thinks your knight is pinned. Is it?', 'You give the queen, but Bb4+ forces White to give it back. You end up a piece ahead.'),
    Z('p2', 'Center push gone wrong', 'd4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 e4', 'dxe4', 'Count attackers and defenders on e4.', 'After Bxe4 Nxe4 White has lost a piece, because nothing can take back.'),
    Z('p3', 'Unmasking the queen', 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nf3 e6 Nh4', 'Ne4', 'Move one piece to open the line for another.', 'Your queen now attacks the knight on h4, and your own knight lands on a great square.'),
    Z('p4', 'Hunt the bishop', 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 Bf4 O-O Nh4', 'Nh5', 'The bishop on f4 and knight on h4 are both loose.', 'You attack the bishop on f4 and open the line from e7 to the knight on h4.')
  ]
};

const QG = {
  id: 'qg', name: "Queen's Gambit", color: 'w', level: 'intermediate', root: 'd4 d5', sig: 'd4 d5 c4',
  idea: 'Offer the c-pawn to pull Black away from the center. You get space, open lines and long-term pressure.',
  lines: [
    V('qgd', 'Declined: e6', 14, '2...e6', 'Fix the structure with cxd5, then push on the queenside with b4 and b5, or prepare e4 with f3.', `d4 Take the center.|d5 Black does the same.|c4 The gambit. You attack d5 from the side.|e6 Black keeps d5 protected.|Nc3 Add pressure.|Nf6 Defending.|cxd5 The Exchange Variation gives you a clear plan.|exd5 Black takes back.|Bg5 Pin the knight that guards d5.|Be7 Breaking the pin.|e3 Open the way for your other bishop.|O-O Black castles.|Bd3 The best diagonal, toward h7.|c6 Supporting d5.|Qc2 Line up with the bishop against h7.|Nbd7 Developing.|Nge2 This way you can still play f3 and e4.|Re8 Taking the e-file.|O-O Both plans, b4 or f3 and e4, are ready.`),
    V('qga', 'Accepted: dxc4', 9, '2...dxc4', 'You win the pawn back and have an easier position. In the endgame your pieces are more active.', `d4|d5|c4|dxc4 Black takes, but cannot keep it.|e3 Open the bishop's path to c4.|Nf6 Developing.|Bxc4 The pawn is back.|e6 Solid.|Nf3 Develop.|c5 Hitting your center.|O-O King safe.|a6 Preparing b5.|dxc5 A simple, strong choice.|Qxd1 Black trades queens.|Rxd1 Your rook takes the open file.|Bxc5 Black gets the pawn back.|Be2 Step back before b5 gains time.`),
    V('slav', 'Slav: c6 and Bf5', 9, '2...c6', 'Win the bishop pair with Nh4, then play for e4.', `d4|d5|c4|c6 The Slav. Black supports d5 without locking the bishop.|Nf3 Develop.|Nf6 Developing.|e3 Protect c4.|Bf5 The bishop gets out.|Nc3 Pressure on d5.|e6 Solid.|Nh4 Hunt the bishop.|Bg6 It steps back.|Nxg6 Take it. You own the bishop pair.|hxg6 Black takes back.|Bd3 Develop and prepare e4.`),
    V('semislav', 'Semi-Slav: c6 and e6', 6, 'c6, then e6', 'Keep the bishop on d3, then break with e4.', `d4|d5|c4|c6|Nf3|Nf6|e3|e6 A very solid triangle.|Nc3 Develop.|Nbd7 Preparing to fight back.|Bd3 A natural square.|dxc4 Black waited for your bishop to move.|Bxc4 Take back.|b5 Gaining space with tempo.|Bd3 Step back and get ready for e4.`),
    V('albin', 'Albin Counter-Gambit: e5', 4, '2...e5', 'Take the pawn and give your bishop the long diagonal with g3.', `d4|d5|c4|e5 A sharp try.|dxe5 Take it.|d4 This pawn is annoying but can become weak.|Nf3 Attack it.|Nc6 Defending.|g3 The bishop on g2 will hit the queenside.|Bg4 Pinning your knight.|Bg2 Finish the setup.|Qd7 Preparing to castle long.|O-O Now attack on the queenside with b4.`),
    V('chigorin', 'Chigorin: Nc6', 5, '2...Nc6', 'Trade on d5 and gain time on the queen. You get the bishop pair and a strong center.', `d4|d5|c4|Nc6 Active, but it blocks the c-pawn.|cxd5 Bring the queen out early.|Qxd5 Black takes back.|e3 Protect d4.|e5 Attacking your center.|Nc3 Hit the queen.|Bb4 Pinning the knight.|Bd2 Break the pin.|Bxc3 Black has to give up the bishop.|Bxc3 You have two strong bishops.`),
    V('marshall', 'Early Nf6', 6, '2...Nf6', 'Take, then chase the knight and build a big center with e4.', `d4|d5|c4|Nf6 A common mistake. Black loses time.|cxd5 Take.|Nxd5 The knight will be chased.|Nf3 Develop first and prepare e4.|Nf6 It steps back.|Nc3 You have more center and more development.`),
    V('symm', 'Symmetrical: c5', 3, '2...c5', 'Trade and develop with tempo on the queen.', `d4|d5|c4|c5 Black copies you.|cxd5 Take.|Qxd5 The queen comes out too early.|Nf3 Protect d4 and develop.|cxd4 Black trades.|Nc3 Hit the queen before taking back.`)
  ],
  puzzles: [
    Z('p1', 'Greedy defense', 'd4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5', 'Qf3', 'The long diagonal just opened.', 'The rook on a8 is attacked and cannot be saved without giving up a piece.'),
    Z('p2', 'Queen fork', 'd4 d5 c4 Nc6 cxd5 Nb4', 'Qa4+', 'Check and attack at once.', 'The check also attacks the knight on b4, so you win it.'),
    Z('p3', 'Blocked defender', 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 c6 Qc2 Nbd7 Nge2 Bd6', 'Bxh7+', 'The bishop left e7. What about the knight on f6?', 'The knight on f6 is pinned to the queen, so Black cannot use it. You win a pawn with check.'),
    Z('p4', 'Remove the guard', 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Bd7', 'Bxf6', 'What protects d5?', 'The bishop on d7 blocks the queen. Remove the knight and the d5 pawn falls.')
  ]
};

const VIENNA = {
  id: 'vienna', name: 'Vienna Game', color: 'w', level: 'intermediate', root: 'e4 e5', sig: 'e4 e5 Nc3',
  idea: 'Develop the knight to c3 first and keep your f-pawn free. Then f4 gives you a strong attack.',
  lines: [
    V('gambit', 'Vienna Gambit: d5', 12, 'Nf6, then d5', 'Challenge the knight on e4, castle, and use the open f-file.', `e4 Take the center.|e5 Black does the same.|Nc3 Protect e4 and keep the f-pawn free.|Nf6 The most popular reply.|f4 The Vienna Gambit.|d5 The best answer. Black strikes back.|fxe5 Take.|Nxe4 The knight jumps in.|Nf3 Develop and stop Qh4+.|Be7 Preparing to castle.|d4 Build your center.|O-O Black castles.|Bd3 Challenge the knight. Castling and the f-file come next.`),
    V('accepted', 'Black takes: exf4', 10, 'Nf6, then exf4', 'Push e5 and send the knight home. You get a huge lead in development.', `e4|e5|Nc3|Nf6|f4|exf4 Natural, but a mistake.|e5 Chase the knight.|Ng8 It has to go all the way home.|Nf3 Develop and stop Qh4+.|d6 Hitting e5.|d4 A big center.|dxe5 Black trades.|Qe2 Pin the e5 pawn. You will win it back with a strong attack.`),
    V('nc6', 'Solid: 2...Nc6', 9, '2...Nc6', 'Play it like an Italian Game. Castle, then prepare f4.', `e4|e5|Nc3|Nc6 Developing.|Bc4 Aim at f7.|Nf6 Developing.|d3 Protect the center.|Bb4 Pinning your knight.|Nge2 Break the pin's sting and keep the f-pawn free.|d6 Solid.|O-O Castle. f4 is coming.`),
    V('bc5', 'Active: 2...Bc5', 5, '2...Bc5', 'Hit the bishop with d4 and get a strong central knight.', `e4|e5|Nc3|Bc5 An active square.|Nf3 Attack e5.|d6 Protecting it.|d4 Hit the bishop and the center.|exd4 Black takes.|Nxd4 A strong knight.|Nf6 Developing.|Be2 Castle next.`),
    V('gnc6', 'Gambit with Nc6', 6, 'f4, then Nc6', 'Take on e5 and push your center pawns with tempo.', `e4|e5|Nc3|Nf6|f4|Nc6 Black defends e5 with the knight.|fxe5 Take anyway.|Nxe5 Black takes back.|d4 Gain time on the knight.|Ng6 It moves again.|e5 Gain time on the other one.|Ng8 Back to the start.|Nf3 You have a dream center.`),
    V('gd6', 'Gambit with d6', 5, 'f4, then d6', 'Develop and pin the knight to increase the pressure on e5.', `e4|e5|Nc3|Nf6|f4|d6 Solid but passive.|Nf3 Pressure on e5.|Nc6 Defending.|Bb5 Pin the defender.`),
    V('d6', 'Passive: 2...d6', 4, '2...d6', 'Take the center with d4.', `e4|e5|Nc3|d6 Black plays it safe.|Nf3 Develop.|Nf6 Developing.|d4 Take the center.`)
  ],
  puzzles: [
    Z('p1', 'Knight on the edge', 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Ng4', 'd4', 'Protect your pawn and open a line at the same time.', 'd4 holds e5 and builds a huge center. The knight on g4 has nothing to attack and will be chased away.'),
    Z('p2', 'Overextended', 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 Nd7', 'Nxd5', 'The knight on d7 blocks something.', 'Nd7 blocked the queen, so d5 is free.'),
    Z('p3', 'Too optimistic', 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 d4', 'Nxe4', 'Your knight is attacked. What can it take?', 'The pawn that moved was protecting the knight on e4.'),
    Z('p4', 'Dangerous retreat', 'e4 e5 Nc3 Nf6 f4 Nc6 fxe5 Nxe5 d4 Neg4', 'e5', 'Attack the other knight.', 'The f6 knight has no good square, because the other knight took g4.')
  ]
};

const FRENCH = {
  id: 'french', name: 'French Defense', color: 'b', level: 'intermediate', root: 'e4', sig: 'e4 e6',
  idea: 'Let White build a center, then tear it down with c5 and f6. A tough counterattacking choice against 1.e4.',
  lines: [
    V('advance', 'Advance: e5', 12, 'd4, then e5', 'Everything aims at d4: c5, Nc6, Qb6. Trade your bad bishop when you can.', `e4 White takes the center.|e6 Prepare d5.|d4 White takes more space.|d5 Challenge e4.|e5 White pushes past.|c5 Hit the base of the chain at once.|c3 Holding d4.|Nc6 More pressure.|Nf3 Defending again.|Qb6 Attack d4 and b2 together.|a3 Preparing b4.|Bd7 Develop and keep the options open.`),
    V('exchange', 'Exchange: exd5', 11, 'exd5', 'Equal and symmetrical. Your bad bishop is free, so develop actively.', `e4|e6|d4|d5|exd5 White takes the easy road.|exd5 Your light bishop is free now.|Nf3 Developing.|Nf6 Developing.|Bd3 A natural square.|Bd6 Copy it.|O-O White castles.|O-O So do you.|Bg5 Pinning.|Bg4 Pin back. You are fully equal.`),
    V('classical', 'Classical: Nc3 and Bg5', 7, 'Nc3, then Bg5', 'Castle, play c5, and later f6 to break the center.', `e4|e6|d4|d5|Nc3 White protects e4.|Nf6 Attack it again.|Bg5 Pinning the knight.|Be7 Break the pin.|e5 Now White pushes.|Nfd7 Step back and prepare c5.|Bxe7 White trades.|Qxe7 Your queen is active.|f4 Holding e5.|O-O Castle.|Nf3 Developing.|c5 The key break.`),
    V('steinitz', 'Steinitz: Nc3 and e5', 7, 'Nc3, then e5', 'Expand on the queenside with a6 and b5 while the center is closed.', `e4|e6|d4|d5|Nc3|Nf6|e5 White chases the knight.|Nfd7 A normal retreat in the French.|f4 A big center.|c5 Hit it.|Nf3 Defending d4.|Nc6 More pressure.|Be3 And more defense.|a6 Prepare b5.|Qd2 White gets ready to castle long.|b5 Start your attack first.`),
    V('tarrasch', 'Tarrasch: Nd2', 6, '3.Nd2', 'Break with c5 and then f6. Your pieces come alive.', `e4|e6|d4|d5|Nd2 White avoids the pin with Bb4.|Nf6 Attack e4.|e5 White pushes.|Nfd7 Back and ready for c5.|Bd3 Developing.|c5 Hit the chain.|c3 Holding it.|Nc6 Pressure on d4.|Ne2 White defends.|cxd4 Trade.|cxd4 White takes back.|f6 Attack the front of the chain too.|exf6 White takes.|Nxf6 Your knight is active and the f-file is open.`),
    V('kia', "King's Indian Attack: d3", 4, '2.d3', 'Take space with c5 and Nc6, then castle.', `e4|e6|d3 White plays slowly.|d5 Take the center.|Nd2 Avoiding the queen trade.|Nf6 Develop.|Ngf3 Developing.|c5 Claim space.|g3 The bishop goes to g2.|Nc6 Natural.|Bg2 White is ready to castle.|Be7 So are you.`),
    V('nf3', 'Club players: 2.Nf3', 7, '2.Nf3', 'You get a normal French with no problems.', `e4|e6|Nf3 Common at club level.|d5 The same plan.|exd5 White trades.|exd5 Your bishop is free.|d4 Taking space.|Nf6 An equal game.`)
  ],
  puzzles: [
    Z('p1', 'Queen on the loose', 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 f3', 'Qh4+', 'f3 weakened the king.', 'After g3 your queen takes d4 for free.'),
    Z('p2', 'Poisoned defense', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bf4', 'Qxb2', 'The bishop left b2 alone.', 'The bishop on c1 was the only guard of b2. Take it.'),
    Z('p3', 'Trapped bishop', 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 Nb3', 'c4', 'A pawn can fork.', 'c4 hits the bishop and the knight together.'),
    Z('p4', 'Broken center', 'e4 e6 d4 d5 Nd2 Nf6 Ngf3', 'dxe4', 'How many times is e4 protected?', 'The knight on f3 does not help. White loses a pawn, because Ng5 leaves d4 hanging.')
  ]
};

const SLAV = {
  id: 'slav', name: 'Slav Defense', color: 'b', level: 'intermediate', root: 'd4 d5 c4', sig: 'd4 d5 c4 c6',
  idea: 'Protect d5 with the c-pawn so your light bishop stays free. Solid against the Queen\'s Gambit, with real winning chances.',
  lines: [
    V('main', 'Main line: Nf3 and Nc3', 11, 'Nf3, Nc3, a4', 'You have easy development. Pin the knight with Bb4, castle, and aim for e5 or c5.', `d4 White takes the center.|d5 So do you.|c4 The Queen's Gambit.|c6 The Slav. Your bishop on c8 stays free.|Nf3 Developing.|Nf6 Develop.|Nc3 Pressure on d5.|dxc4 Take now, since b5 is a threat.|a4 White stops b5.|Bf5 Out comes the bishop and it controls e4.|e3 Getting the pawn back.|e6 Now close the chain behind it.|Bxc4 The pawn is back.|Bb4 Pin the knight and fight for e4.|O-O White castles.|O-O You are fully developed.`),
    V('exchange', 'Exchange: cxd5', 10, '3.cxd5', 'Symmetrical but playable. Bring your bishop to f5 and develop quickly.', `d4|d5|c4|c6|cxd5 White keeps it simple.|cxd5 Take back.|Nc3 Developing.|Nf6 Develop.|Bf4 An active bishop.|Nc6 Natural.|e3 Solid.|Bf5 Match it with your own active bishop.|Nf3 Developing.|e6 Close the chain. Equal game.`),
    V('quiet', 'Quiet: Nf3 and e3', 8, 'Nf3, then e3', 'You gave up a bishop, but you are solid and the h-file is open for your rook.', `d4|d5|c4|c6|Nf3|Nf6|e3 White protects c4 but locks in the bishop.|Bf5 Your bishop gets out. That is the point of the Slav.|Nc3 Developing.|e6 Solid.|Nh4 White hunts the bishop.|Bg6 Let it be taken on g6.|Nxg6 White takes.|hxg6 You get an open h-file.`),
    V('nc3', 'Nc3 and e3', 6, 'Nc3, then e3', 'Play a6 and b5 to gain space on the queenside.', `d4|d5|c4|c6|Nc3 The other knight first.|Nf6 Develop.|e3 Solid.|a6 Prepare b5.|Nf3 Developing.|b5 Gain space and ask what White does with c4.|b3 Holding c4.|Bg4 The bishop finds an active square.`),
    V('g3', 'Fianchetto: g3', 3, 'Nf3, then g3', 'Develop simply. Your bishop on f5 takes the best diagonal.', `d4|d5|c4|c6|Nf3|Nf6|g3 A slow setup.|Bf5 Take the good diagonal.|Bg2 Developing.|e6 Solid.|O-O White castles.|Be7 Castle next.`)
  ],
  puzzles: [
    Z('p1', 'Useful check', 'd4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 Nf3 e6 Nb5', 'Bb4+', 'White threatens Nc7+. Can you move first?', 'The check breaks White\'s attack, and the knight on b5 is out of play.'),
    Z('p2', 'Too early', 'd4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 Nb5', 'e5', 'Give something to open the position.', 'You block the bishop\'s path to c7. After Bxe5, a check on a5 will punish the wandering knight.'),
    Z('p3', 'Undefended', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O b3', 'Bxc3', 'b3 removed a protector.', 'The pawn on b2 was guarding the knight. Now it is free.'),
    Z('p4', 'Overpush', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 d5', 'cxd5', 'Is there a real threat?', 'White hoped for an attack, but you are just two pawns up.')
  ]
};

const RUY = {
  id: 'ruy', name: 'Ruy Lopez', color: 'w', level: 'advanced', root: 'e4 e5', sig: 'e4 e5 Nf3 Nc6 Bb5',
  idea: 'Pressure the knight that protects e5. You get a slow, lasting edge and a rich middlegame.',
  lines: [
    V('closed', 'Closed: main line', 12, 'a6, Nf6, Be7, d6', 'Keep the center tense. Send the b1 knight to d2, f1 and g3, then attack the king.', `e4 Take the center.|e5 Black does the same.|Nf3 Attack e5.|Nc6 Defending.|Bb5 The Ruy Lopez. You pressure the defender of e5.|a6 Asking the bishop.|Ba4 Keep the pressure.|Nf6 Attacking e4.|O-O Let e4 go for a moment. You can win it back.|Be7 Solid.|Re1 Now e4 is protected and e5 is a real target.|b5 Chasing the bishop.|Bb3 Still a great diagonal.|d6 Protecting e5.|c3 Prepare d4 and give the bishop c2.|O-O Black castles.|h3 Stop Bg4 before you play d4.|Na5 Going after your bishop.|Bc2 Keep it. It will matter against the king.|c5 Black takes queenside space.|d4 The center move you prepared.`),
    V('berlin', 'Berlin: 3...Nf6', 8, '3...Nf6', 'You keep a small, safe edge with easier development.', `e4|e5|Nf3|Nc6|Bb5|Nf6 The Berlin, a very solid defense.|O-O Ignore the attack on e4.|Nxe4 Black takes.|Re1 Win it back calmly.|Nd6 Hitting your bishop.|Nxe5 Take back.|Be7 Blocking the e-file.|Bf1 Step back and keep the bishop.|Nxe5 Trading.|Rxe5 The rook is active.|O-O Black castles.|d4 You have more space and easy play.`),
    V('open', 'Open: 5...Nxe4', 6, 'a6, Nf6, Nxe4', 'Undermine the knight on e4 and use your strong pawn on e5.', `e4|e5|Nf3|Nc6|Bb5|a6|Ba4|Nf6|O-O|Nxe4 Black takes the pawn.|d4 Open the center while the king is still in the middle.|b5 Chasing your bishop.|Bb3 Step back.|d5 Supporting the knight.|dxe5 You have the pawn back and more space.|Be6 Protecting d5.|c3 Make room for the bishop and control d4.`),
    V('marshall', 'Marshall Attack: d5', 4, 'O-O, then d5', 'You are a pawn up but under attack. Defend carefully with Re1 and g3.', `e4|e5|Nf3|Nc6|Bb5|a6|Ba4|Nf6|O-O|Be7|Re1|b5|Bb3|O-O A hint that something is coming.|c3 The principled move.|d5 The famous Marshall gambit.|exd5 Take it.|Nxd5 Black takes back.|Nxe5 Take the pawn.|Nxe5 Trading.|Rxe5 You are a pawn up.|c6 Black protects the knight and plans an attack.|d4 Open lines for your own pieces.|Bd6 Chasing the rook.|Re1 Step back and get ready for Qh4 with g3.`),
    V('steinitz', 'Steinitz: d6', 5, '3...d6', 'Take the center with d4 and trade on c6 when it helps you.', `e4|e5|Nf3|Nc6|Bb5|d6 Solid but passive.|d4 Hit the center, since the knight is pinned.|Bd7 Breaking the pin.|Nc3 Develop.|Nf6 Developing.|Bxc6 Trade at the right time.|Bxc6 Black takes back.|Qd3 Support e4 and keep more space.`),
    V('classical', 'Classical: Bc5', 5, '3...Bc5', 'Build the center with c3 and d4, gaining time on the bishop.', `e4|e5|Nf3|Nc6|Bb5|Bc5 An active bishop.|c3 Prepare d4.|Nf6 Attacking e4.|O-O Castle first.|O-O Black castles.|d4 Hit the bishop.|Bb6 It keeps an eye on d4.`),
    V('schliemann', 'Schliemann: f5', 3, '3...f5', 'Stay calm with d3, castle, and use the weak light squares.', `e4|e5|Nf3|Nc6|Bb5|f5 A wild gambit.|d3 The calm answer.|fxe4 Black trades.|dxe4 Your center is solid.|Nf6 Developing.|O-O Your king is safe and Black's is not.`)
  ],
  puzzles: [
    Z('p1', 'Fork the pieces', 'e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 Nc3 Nf6 O-O Bg4', 'd5', 'Which piece is pinned?', 'The knight on c6 is pinned to the king and now attacked by a pawn.'),
    Z('p2', 'Undefended knight', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 a6', 'Bxc6', 'Trade first, then collect.', 'After Black takes back, your rook takes the knight on e4.'),
    Z('p3', 'Weak diagonal', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Be7 Bf1 f6', 'Qh5+', 'f6 opened a line to the king.', 'After Kf8, Ng6+ wins the rook on h8.'),
    Z('p4', 'Fork on b4', 'e4 e5 Nf3 Nc6 Bb5 Bc5 c3 Nf6 O-O Na5', 'b4', 'A pawn loves two targets.', 'The pawn forks the bishop on c5 and the knight on a5.')
  ]
};

const CATALAN = {
  id: 'catalan', name: 'Catalan Opening', color: 'w', level: 'advanced', root: 'd4 Nf6 c4 e6', sig: 'd4 Nf6 c4 e6 g3',
  idea: 'Mix the Queen\'s Gambit with a bishop on g2. The long diagonal presses on Black\'s queenside for the whole game.',
  lines: [
    V('closed', 'Closed: Nbd7 and c6', 10, 'd5, Be7, Nbd7', 'Prepare e4. When the center opens, your bishop on g2 becomes a monster.', `d4 Take the center.|Nf6 Flexible.|c4 More space.|e6 Preparing d5 or Bb4.|g3 The Catalan. The bishop goes to g2.|d5 Black takes the center.|Bg2 The star piece of this opening.|Be7 Solid.|Nf3 Develop.|O-O Black castles.|O-O So do you.|Nbd7 A solid setup.|Qc2 Protect c4 and support e4.|c6 Blocking your diagonal.|Nbd2 Back up e4 and c4.|b6 Developing the last bishop.|e4 The break you prepared.`),
    V('open', 'Open: dxc4', 9, 'O-O, then dxc4', 'Win the pawn back, stop b5 with a4, and press on the open c-file.', `d4|Nf6|c4|e6|g3|d5|Bg2|Be7|Nf3|O-O|O-O|dxc4 Black takes the pawn.|Qc2 Go and get it back.|a6 Preparing b5.|a4 Stop it.|Bd7 Black looks for Bc6.|Qxc4 The pawn is back.|Bc6 Fighting for your diagonal.|Bg5 Develop with pressure on the knight.`),
    V('early', 'Early dxc4', 6, 'd5, then dxc4', 'Castle and trust your development. You will get the pawn back or strong pressure.', `d4|Nf6|c4|e6|g3|d5|Bg2|dxc4 Black grabs it early.|Nf3 Develop first.|a6 Wanting b5.|O-O King safe.|Nc6 Holding the pawn.|e3 Protect d4 and prepare to win back c4.`),
    V('bb4', 'Check: Bb4+', 7, '3...Bb4+', 'You have a normal Catalan. The bishop on d2 can go to c3 or f4 later.', `d4|Nf6|c4|e6|g3|Bb4+ A check to disturb you.|Bd2 The simple block.|Be7 Black retreats. Your bishop is a bit misplaced on d2.|Bg2 Carry on.|d5 Taking the center.|Nf3 Develop.|O-O Black castles.|O-O A normal position for you.`),
    V('benoni', 'Benoni: c5', 5, '3...c5', 'Take space with d5. Aim a knight at c4 to attack d6.', `d4|Nf6|c4|e6|g3|c5 Black hits d4.|d5 Push past and take space.|exd5 Black trades.|cxd5 Take back.|d6 Stopping your pawn.|Nc3 Protect d5.|g6 A bishop on g7 next.|Bg2 Develop.|Bg7 A strong bishop for Black too.|Nf3 Develop.|O-O Black castles.|O-O Next, Nd2 and Nc4.`),
    V('c5', 'Tarrasch style: d5 and c5', 4, 'd5, then c5', 'Let Black take on d4 and win it back with better development.', `d4|Nf6|c4|e6|g3|d5|Bg2|c5 Black strikes the center.|Nf3 Develop.|cxd4 Black takes.|O-O Do not hurry. The pawn on d4 will not run away.`)
  ],
  puzzles: [
    Z('p1', 'The long diagonal', 'd4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 a6 O-O Nc6 e3 b5', 'Ne5', 'Open the line for your bishop.', 'The knight jumps out and your bishop hits c6 and the rook behind it.'),
    Z('p2', 'Asleep at the corner', 'd4 Nf6 c4 e6 g3 Bb4+ Bd2 Be7 Bg2 b6', 'Bxa8', 'Look down the whole diagonal.', 'b6 opened the way to a8. Black needed Nc6 or d5 first.'),
    Z('p3', 'Center fork', 'd4 Nf6 c4 e6 g3 Bb4+ Bd2 Be7 Bg2 Bd6', 'e4', 'A pawn push with a follow-up threat.', 'Next comes e5, forking the bishop and the knight.'),
    Z('p4', 'Shut the door', 'd4 Nf6 c4 e6 g3 c5 d5 exd5 cxd5 Be7', 'd6', 'Black forgot to play d6. You can.', 'The pawn chases the bishop back and freezes the queenside.')
  ]
};

const NAJDORF = {
  id: 'najdorf', name: 'Sicilian Najdorf', color: 'b', level: 'advanced', root: 'e4', sig: 'e4 c5',
  idea: 'Fight for the win from move one. Trade your c-pawn for White\'s d-pawn, then use the half-open c-file.',
  lines: [
    V('english', 'English Attack: Be3', 11, 'Nc3, then Be3', 'White attacks on the kingside, you attack on the queenside with b5. Be fast.', `e4 White takes the center.|c5 The Sicilian. You fight for d4 from the side.|Nf3 Preparing d4.|d6 Control e5.|d4 White opens the game.|cxd4 Trade a side pawn for a center pawn.|Nxd4 White takes back.|Nf6 Attack e4 and bring out Nc3.|Nc3 Protecting it.|a6 The Najdorf. It controls b5 and prepares your own b5.|Be3 The English Attack.|e5 Kick the knight and take space.|Nb3 Stepping back.|Be6 Develop and watch d5.|f3 Holding e4 and preparing g4.|Be7 Get ready to castle.|Qd2 White will castle long.|O-O Castle. The race is on.|O-O-O Opposite sides.|Nbd7 Support b5 and Nb6.`),
    V('bg5', 'Sharpest: Bg5', 6, 'Nc3, then Bg5', 'Develop with Qc7 and Nbd7, then push b5 with Bb7.', `e4|c5|Nf3|d6|d4|cxd4|Nxd4|Nf6|Nc3|a6|Bg5 The sharpest try.|e6 Protect against a wrecked pawn structure.|f4 White wants e5.|Be7 Break the pin.|Qf3 Preparing to castle long.|Qc7 Control c4 and e5.|O-O-O White is ready to attack.|Nbd7 Hold everything together. b5 comes next.`),
    V('be2', 'Positional: Be2', 6, 'Nc3, then Be2', 'Take space with e5 and fight for the d5 square.', `e4|c5|Nf3|d6|d4|cxd4|Nxd4|Nf6|Nc3|a6|Be2 A calm setup.|e5 Gain space.|Nb3 Stepping back.|Be7 Develop.|O-O White castles.|O-O So do you.`),
    V('bc4', 'Fischer: Bc4', 6, 'Nc3, then Bc4', 'Block the bishop with e6 and chase it with b5.', `e4|c5|Nf3|d6|d4|cxd4|Nxd4|Nf6|Nc3|a6|Bc4 Aiming at f7.|e6 Shut the diagonal.|Bb3 Stepping back early.|b5 Gain space.|O-O White castles.|Be7 Get your own king ready.`),
    V('alapin', 'Alapin: c3', 8, '2.c3', 'Hit e4 at once with the knight, then attack the center with d6.', `e4|c5|c3 White wants d4 with a pawn behind it.|Nf6 Attack e4 before White is ready.|e5 Chasing the knight.|Nd5 A good central square.|d4 White gets the center.|cxd4 Trade.|Nf3 Developing.|Nc6 Add pressure.|cxd4 White takes back.|d6 Attack the center pawns.`),
    V('closed', 'Closed: Nc3 and g3', 7, 'Nc3, then g3', 'Copy the setup, then expand with Rb8 and b5.', `e4|c5|Nc3 White keeps it closed.|Nc6 Control d4.|g3 The bishop goes to g2.|g6 Do the same.|Bg2 Developing.|Bg7 Control the long diagonal.|d3 Solid.|d6 Solid too. Your play is on the queenside.`),
    V('bb5', 'Moscow: Bb5+', 5, 'Nf3, then Bb5+', 'Trade the bishops and develop. You are comfortable.', `e4|c5|Nf3|d6|Bb5+ White avoids the main lines.|Bd7 Offer a trade.|Bxd7+ White takes.|Qxd7 Develop the queen for free.|O-O White castles.|Nc6 Develop.|c3 Preparing d4.|Nf6 Attack e4.`),
    V('morra', 'Smith-Morra Gambit', 5, '2.d4, then c3', 'Take the pawn, build a wall with d6 and e6, and finish development.', `e4|c5|d4 White wants open lines.|cxd4 Take.|c3 Offering a pawn.|dxc3 Accept it.|Nxc3 White has quick development.|Nc6 Develop.|Nf3 Developing.|d6 Stop e5.|Bc4 Aiming at f7.|e6 Shut the diagonal.|O-O White castles.|Nf6 Catch up. You are a pawn ahead.`),
    V('bc4b', 'Beginner try: 2.Bc4', 6, '2.Bc4', 'Shut the bishop out with e6 and later gain time with d5.', `e4|c5|Bc4 Popular online, but not dangerous.|e6 The bishop now bites on a wall.|Nf3 Developing.|Nc6 Develop. d5 is coming with tempo.`)
  ],
  puzzles: [
    Z('p1', 'Free pawn center', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Bf4', 'e5', 'One pawn, two pieces.', 'e5 forks the bishop on f4 and the knight on d4.'),
    Z('p2', 'Loose bishop', 'e4 c5 d4 cxd4 Bb5', 'Qa5+', 'Check and something else.', 'The queen gives check and wins the bishop on b5.'),
    Z('p3', 'Off balance', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 Na4', 'Qa5+', 'Your queen can reach two targets.', 'The queen hits the king, the knight on a4 and the bishop on g5.'),
    Z('p4', 'Wrong capture', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 Bb3 b5 O-O Be7 Bf4', 'e5', 'You know this fork.', 'The same fork again: bishop on f4 and knight on d4.')
  ]
};

const KID = {
  id: 'kid', name: "King's Indian Defense", color: 'b', level: 'advanced', root: 'd4', sig: 'd4 Nf6 c4 g6',
  idea: 'Let White take the center, castle fast, then strike with e5 and f5 against the king.',
  lines: [
    V('classical', 'Classical main line', 11, 'Nf3, Be2, O-O', 'White plays on the queenside, you attack the king with f5, f4 and g5.', `d4 White takes the center.|Nf6 Stop e4 for now.|c4 More space.|g6 Prepare Bg7.|Nc3 Developing.|Bg7 Aim at the center from far away.|e4 White takes everything.|d6 Stop e5.|Nf3 Developing.|O-O King safe before the fight.|Be2 The classical setup.|e5 Strike the center.|O-O White castles.|Nc6 Force White to decide.|d5 White closes the center.|Ne7 Head for the kingside.|Ne1 Heading to d3 and helping f3.|Nd7 Make way for the f-pawn.|Nd3 White gets ready for the queenside.|f5 Your attack begins.`),
    V('samisch', 'Sämisch: f3', 5, 'e4, then f3', 'Give a pawn with c5 for fast, active pieces.', `d4|Nf6|c4|g6|Nc3|Bg7|e4|d6|f3 A strong wall for White.|O-O Castle.|Be3 Developing.|c5 Hit d4. This is a real pawn offer.|dxc5 White accepts.|dxc5 Take back.|Qxd8 Queens come off.|Rxd8 Your rook gets the open file.|Bxc5 White wins a pawn.|Nc6 You have great piece play for it.`),
    V('four', 'Four Pawns Attack', 4, 'e4, then f4', 'Hit the overextended center with c5 and e6.', `d4|Nf6|c4|g6|Nc3|Bg7|e4|d6|f4 White grabs a huge center.|O-O Stay calm.|Nf3 Developing.|c5 Attack it from the side.|d5 White pushes on.|e6 And attack it again.|Be2 Developing.|exd5 Open lines.|cxd5 White takes back.|Re8 Pressure on e4.`),
    V('fianchetto', 'Fianchetto: g3', 6, 'Nf3, then g3', 'Play Nbd7 and e5, then use the c5 square for your knight.', `d4|Nf6|c4|g6|Nf3 Flexible.|Bg7 Develop.|g3 White copies your bishop.|O-O Castle.|Bg2 A solid setup.|d6 Control e5.|O-O White castles.|Nbd7 Support e5.|Nc3 Developing.|e5 Your thematic break.`),
    V('exchange', 'Exchange: dxe5', 5, 'Be2, then dxe5', 'Equal endgame. Put a knight on d4 or c5 and enjoy the better dark squares.', `d4|Nf6|c4|g6|Nc3|Bg7|e4|d6|Nf3|O-O|Be2|e5|dxe5 White heads for a simple game.|dxe5 Take back.|Qxd8 Queens come off.|Rxd8 Take back.|Bg5 Pinning your knight.|Re8 Protect e5 and leave the pin.`),
    V('london', 'Against the London', 9, '2.Bf4', 'Your setup works here too. Castle, then hit d4 with c5.', `d4|Nf6|Bf4 The London System.|g6 Same setup as always.|e3 White builds the triangle.|Bg7 Develop.|Nf3 Developing.|O-O Castle.|Be2 A calm square.|d6 Control e5.|h3 Hiding place for the bishop.|c5 Challenge the center.`)
  ],
  puzzles: [
    Z('p1', 'Unprotected', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Nb5', 'Nxe4', 'What was the knight on c3 doing?', 'It protected e4. When it jumps away, the pawn falls.'),
    Z('p2', 'Discovered attack', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 c5 Bd3', 'Ng4', 'Uncover your bishop.', 'After fxg4 cxd4 you win the piece back with a much better position.'),
    Z('p3', 'Slow move punished', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 a3', 'exd4', 'White ignored the tension.', 'After Nxd4 comes Nxe4, using your bishop on g7. You win a pawn.'),
    Z('p4', 'Center collapse', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5 d5 e6 Be2 exd5 b3', 'Nxe4', 'Your bishop on g7 sees far.', 'Your knight takes a pawn and uncovers the bishop on g7. It now hits c3 and the rook behind it on a1.')
  ]
};

LONDON.level = 'beginner'; LONDON.root = 'd4'; LONDON.idea = 'Build the same sturdy triangle every game: pawns on d4, e3 and c3, bishop outside it on f4. Then castle and attack.';
export const LEVELS = [['beginner', 'Beginner', 'Simple plans you can repeat every game'], ['intermediate', 'Intermediate', 'More theory and sharper plans'], ['advanced', 'Advanced', 'Deep lines and complex middlegames']];
export const LIBRARY = [LONDON, ITALIAN, CARO, QGD, QG, VIENNA, FRENCH, SLAV, RUY, CATALAN, NAJDORF, KID];
