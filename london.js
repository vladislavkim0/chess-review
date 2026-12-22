// The London System for White. Every line was checked with Stockfish 19.
// Each line is "move explanation", one move per row. w = rough share of games, used by the bot until Lichess is connected.
export const LONDON = {
  id: 'london', name: 'London System', color: 'w',
  idea: 'Build the same sturdy triangle every game: pawns on d4, e3 and c3, bishop outside it on f4. Then castle and attack.',
  setup: ['d4', 'Bf4 before e3, so the bishop is not locked in', 'e3', 'Nf3', 'c3 when Black hits d4 with c5', 'Bd3, aiming at h7', 'Nbd2', 'Castle', 'Then Ne5, or push e4'],
  groups: [['solid', 'Black plays d5 and e6'], ['c5', 'Black attacks with c5'], ['bishop', 'Black brings the bishop out'], ['king', "Black plays g6"], ['odd', 'Surprises and gambits']],
  lines: [
    { id: 'main', name: 'Main line: Bd6', group: 'solid', w: 16, when: 'd5, Nf6, e6, Bd6', plan: 'Prepare e4. If it comes with tempo on the bishop or knight, you take over the center.', line: `
d4 Take the center and open the way for your dark-squared bishop.
d5 Black claims an equal share of the center.
Bf4 The London move. The bishop comes out before e3 would lock it in.
Nf6 A natural developing move.
e3 Support d4 and open the door for your other bishop.
e6 Solid, but it locks in Black's own light-squared bishop.
Nf3 Develop, and get a grip on the e5 square.
Bd6 Black offers to trade your best bishop.
Bg3 Step back. If Black takes on g3, you recapture with the h-pawn and your rook gets an open file.
O-O Black castles.
Bd3 This bishop points straight at h7, next to the black king.
c5 Black hits your center.
c3 Hold d4 with a pawn. The London triangle is complete.
Nc6 More pressure on d4.
Nbd2 The knight goes to d2, not c3, because c3 is taken. It supports e4 later.
b6 Black prepares to bring the last bishop to b7.
O-O Your king is safe. Now the fun starts.
Bb7 Black finishes developing.
Qe2 The queen backs up the e4 push.
Re8 A normal waiting move.
e4 The break you were preparing. It opens lines and threatens e5, forking bishop and knight.` },
    { id: 'trade', name: 'Black trades on g3', group: 'solid', w: 7, when: 'Bd6, then Bxg3', plan: 'Your rook on h1 already attacks. Delay castling, put a knight on e5 and aim everything at h7.', line: `
d4
d5
Bf4
Nf6
e3
e6
Nf3
Bd6
Bg3
Bxg3 Black takes. This looks harmless but it helps you.
hxg3 Take with the h-pawn. Your rook on h1 now stares at h7 without moving.
O-O Castling into an open h-file is risky for Black.
Bd3 The bishop and the rook now both hit h7.
c5 Black looks for play in the center.
c3 Hold d4 as usual.
Nc6 Developing.
Nbd2 Keep developing. Do not castle yet, because the rook is perfect on h1.
h6 Black covers up. Without a move like this, h7 can fall apart.
Ne5 The dream square. The knight joins the attack and g4 to g5 is coming.` },
    { id: 'be7', name: 'Quiet setup: Be7', group: 'solid', w: 8, when: 'd5, Nf6, e6, Be7', plan: 'Same setup. Play h3 so the bishop always has a home on h2, castle, then aim for e4 or Ne5.', line: `
d4
d5
Bf4
Nf6
e3
e6
Nf3
Be7 Black keeps the bishops on and prepares to castle.
h3 A useful little move. If a knight attacks your bishop, it can hide on h2.
O-O Black castles.
Bd3 Same square as always, looking at h7.
c5 The standard hit on d4.
c3 Same answer as always: hold d4.
Nc6 Developing.
Nbd2 Support e4 and keep things solid.
b6 Preparing Bb7.
O-O All your pieces are out and your king is safe. Now look for e4 or Ne5.` },
    { id: 'bb4', name: 'Early check: Bb4+', group: 'solid', w: 4, when: 'e6, then Bb4+', plan: 'The check only helps you. You get c3 for free.', line: `
d4
d5
Bf4
Nf6
e3
e6
Nf3
Bb4+ A common beginner check. It does not threaten anything.
c3 Block with the pawn you wanted to move anyway, and hit the bishop.
Bd6 The bishop has to move again. Black has lost time.
Bg3 Your normal answer to Bd6.
O-O Black castles.
Bd3 You are playing the main line with an extra move.` },
    { id: 'nh5', name: 'Knight chases bishop: Nh5', group: 'solid', w: 4, when: 'e6, then Nh5', plan: 'Do not fear the chase. Bg5 hits the queen and makes Black solve problems.', line: `
d4
d5
Bf4
Nf6
e3
e6
Nf3
Nh5 Black tries to grab your London bishop.
Bg5 Attack the queen. The bishop escapes with tempo.
Be7 The best answer. Pushing f6 and g5 to chase the bishop loses material.
Bxe7 Trade. Black's knight is left misplaced on the edge.
Qxe7 Black recaptures.
c4 Switch plans and hit the center while the knight is out of play.` },
    { id: 'qb6', name: 'Queen attack: Qb6', group: 'c5', w: 8, when: 'c5, Nc6, Qb6', plan: 'Meet Qb6 with Qb3. When Black pushes c4, step back and break with e4.', line: `
d4
d5
Bf4
Nf6
e3
c5 The most testing plan. Black hits d4 right away.
c3 Hold d4. If Black takes, you can take back with the e-pawn.
Nc6 Another attacker on d4.
Nd2 Keep the knight flexible and cover c4 and e4.
Qb6 The queen eyes your pawn on b2.
Qb3 The key answer. Offer a queen trade and protect b2.
c4 Black gains space and kicks the queen.
Qc2 Step back. From here the queen supports e4 and guards b2.
g6 Black stops your queen from using the long diagonal.
e4 Strike now. The pawn on c4 left the center weaker.
dxe4 Black takes.
Nxc4 Hit the queen and win the pawn back with a great knight.` },
    { id: 'c5main', name: 'Solid c5 with e6', group: 'c5', w: 9, when: 'c5, Nc6, e6', plan: 'You reach the main London setup. Bishop to d3, then Ne5 or e4.', line: `
d4
d5
Bf4
Nf6
e3
c5
c3
Nc6
Nd2
e6 Black locks the light bishop in and plays it safe.
Ngf3 The other knight comes to its natural square.
Bd6 Offering a bishop trade.
Bg3 The usual retreat. You would love to recapture with the h-pawn.
O-O Black castles.
Bd3 The London attack formation is ready.` },
    { id: 'cxd4', name: 'Black trades pawns on d4', group: 'c5', w: 7, when: 'c5, then cxd4', plan: 'Take back with the e-pawn. Your pieces get easy squares and the half-open e-file is yours.', line: `
d4
d5
Bf4
Nf6
e3
c5
c3
cxd4 Black releases the tension early.
exd4 Take with the e-pawn. This opens the e-file for your rook.
Nc6 Developing with an eye on d4.
Bd3 Take this diagonal first, so Black's bishop cannot use f5.
Bg4 The bishop looks for another active square.
Qb3 Punish it. The bishop left b7 unprotected, and your queen hits it.
Qd7 Black guards b7.
Nd2 Develop and prepare Ngf3.
e6 Opening the way for the other bishop.
Ngf3 Everything is developed. Castle next and use the e-file.` },
    { id: 'qb6early', name: 'Very early Qb6', group: 'c5', w: 4, when: '2...c5, 3...Qb6', plan: 'This is the one time to play Nc3. The threats on d5 and b5 come fast.', line: `
d4
d5
Bf4
c5 Black hits the center on move two.
e3 Hold d4 and keep developing.
Qb6 Too early. The queen attacks b2 but leaves d5 weak.
Nc3 The exception to the c3 rule. You threaten Nxd5 with an attack on the queen.
e6 Black must protect d5.
Nb5 Now the threat is Nc7+, forking king and rook.
Na6 The only good way to stop it.
a4 Support the knight and gain space. Black's position is cramped.` },
    { id: 'c5bf5', name: 'c5 with an active Bf5', group: 'c5', w: 4, when: 'c5, Nc6, Bf5', plan: 'Once the bishop leaves c8, the b7 pawn is weak. Qb3 hits it.', line: `
d4
d5
Bf4
Nf6
e3
c5
c3
Nc6
Nd2
Bf5 Black gets the bishop out before e6.
Ngf3 Keep developing.
e6 Now Black's structure is solid, but b7 is loose.
Qb3 Hit b7, the pawn the bishop left behind.` },
    { id: 'bf5', name: 'Copycat: Bf5', group: 'bishop', w: 8, when: 'd5, then Bf5', plan: 'Hit d5 with c4 and b7 with Qb3. Copying your bishop move costs Black on the queenside.', line: `
d4
d5
Bf4
Nf6
e3
Bf5 Black copies your bishop. The drawback is that b7 is now unprotected.
c4 Change plans. Attack d5 and open a path for your queen to b3.
e6 Support d5.
Nc3 More pressure on d5.
c6 Black builds a wall.
Qb3 Hit b7.
Qb6 Black offers a queen trade.
c5 Push past with a gain of time on the queen.
Qxb3 Black trades.
axb3 Your rook on a1 now has an open file. Next comes b4 and b5.` },
    { id: 'bg4', name: 'Pin attempt: Bg4', group: 'bishop', w: 6, when: 'c6 or nothing, then Bg4', plan: 'Ask the question with h3. Either you win the bishop pair or you chase the bishop with g4 and Ne5.', line: `
d4
d5
Bf4
Nf6
e3
c6 A solid support of d5.
Nf3 The usual knight move.
Bg4 Black pins your knight to the queen.
h3 Ask the bishop to decide right now.
Bh5 Black keeps the pin.
g4 Break the pin by force.
Bg6 The bishop runs to g6.
Ne5 Jump in. You plan to trade on g6 or push h4 to trap the bishop.` },
    { id: 'bg4x', name: 'Bg4 and Black takes on f3', group: 'bishop', w: 4, when: 'Bg4, then Bxf3', plan: 'You have two bishops against bishop and knight. Trade the dark bishops, then expand with g4.', line: `
d4
d5
Bf4
Nf6
e3
c6
Nf3
Bg4
h3
Bxf3 Black gives up the bishop for your knight.
Qxf3 Take with the queen. You now own the bishop pair.
e6 Opening the diagonal for the other bishop.
Nd2 Finish developing. The queen already sits on f3.
Bd6 Offering a trade.
Bxd6 Here trading is right, because your queen on f3 is already active.
Qxd6 Black recaptures.
g4 Gain space on the kingside. You can castle long.` },
    { id: 'nc6', name: 'Early Nc6', group: 'bishop', w: 6, when: 'd5, then Nc6', plan: 'The knight blocks its own c-pawn, so Black cannot hit your center. Take your time.', line: `
d4
d5
Bf4
Nc6 Very common online. The knight blocks the c-pawn, so c5 is no longer easy.
e3 Carry on as usual.
Nf6 Developing.
Nf3 Same again.
Bg4 Pinning the knight.
h3 Ask the question.
Bxf3 Black takes.
Qxf3 You get the bishop pair.
e6 Solid.
c3 Now c3 also stops the knight from jumping to b4.
Bd6 Offering a trade.
Bxd6 Trade, since your queen is already active on f3.
Qxd6 Black recaptures.
Nd2 Finish developing. You have the easier game.` },
    { id: 'kid', name: "King's Indian: g6, Bg7, c5", group: 'king', w: 12, when: 'Nf6, g6, Bg7, d6', plan: 'Put the bishop on e2, not d3, since h7 is well guarded. Play h3 early to keep the London bishop.', line: `
d4
Nf6 Black waits before showing a center.
Bf4 The London works against almost everything.
g6 Black plans to put a bishop on g7.
e3 Build the same base.
Bg7 The bishop aims at d4 and beyond.
Nf3 Develop as usual.
O-O Black castles.
Be2 The bishop goes to e2 here. On d3 it would only bump into the g6 pawn.
d6 Preparing e5 or c5.
h3 Make a hiding place on h2. This matters a lot against g6 setups.
c5 Black hits d4 from the side.
O-O King to safety first.
Nc6 More pressure on d4.
c3 Hold d4. The triangle blunts the bishop on g7.
Qb6 Eyeing b2.
Nbd2 Let Black look at b2. Nc4 is coming with an attack on the queen.` },
    { id: 'kid2', name: "King's Indian: Nbd7 and b6", group: 'king', w: 7, when: 'g6, Bg7, d6, Nbd7', plan: 'Use the extra time to grab space with a4 and c4.', line: `
d4
Nf6
Bf4
g6
e3
Bg7
Nf3
O-O
Be2
d6
h3
Nbd7 Black prepares e5.
O-O Castle before things open up.
b6 The bishop is heading to b7.
a4 Gain space on the queenside and annoy the b6 pawn.` },
    { id: 'grunfeld', name: 'g6 with d5', group: 'king', w: 9, when: 'Nf6, g6, Bg7, d5', plan: 'Solid for both sides. Keep the triangle, keep h3 in, then look for Ne5 or a queenside push.', line: `
d4
Nf6
Bf4
g6
e3
Bg7
Nf3
O-O
Be2
d5 Black takes the center after all.
O-O Safe king first.
c5 The standard hit on d4.
c3 The standard answer.
Nc6 Developing.
h3 Give the bishop a home on h2 before Nh5 comes.` },
    { id: 'nid', name: 'b6 and Bb7 setup', group: 'odd', w: 7, when: 'Nf6, e6, b6', plan: 'Here Bd3 and h3 fit perfectly. Finish the setup, then push e4.', line: `
d4
Nf6
Bf4
e6 Flexible and solid.
e3 Your base again.
b6 The bishop will go to b7.
Nf3 Developing.
Bb7 Controlling e4.
Bd3 Fight for the e4 square.
Be7 Preparing to castle.
h3 Keep the London bishop safe from Nh5.
O-O Black castles.
O-O You castle too.
c5 Hitting d4.
c3 Hold d4.
d6 Solid and compact.
Nbd2 Ready for e4.` },
    { id: 'dutch', name: 'Dutch Defense: f5', group: 'odd', w: 3, when: '1...f5', plan: 'f5 weakens the black king. Develop calmly, castle, then open the center with c4.', line: `
d4
f5 Black fights for e4 but weakens the king.
Bf4 The London setup is a great fit here.
Nf6 Developing.
e3 Same base.
e6 Building a wall.
Nf3 Same knight.
Be7 Preparing to castle.
h3 A home for the bishop on h2.
O-O Black castles.
Be2 A modest square. The diagonal to h7 is blocked by the f5 pawn.
d6 Aiming for e5.
O-O Castle. Next, c4 and Nc3 give you more space.` },
    { id: 'benoni', name: 'Benoni: c5 on move one', group: 'odd', w: 3, when: '1...c5', plan: 'Do not play the London here. Push d5, back it up with e4 and enjoy the space.', line: `
d4
c5 Black attacks d4 on move one.
d5 The exception. Push past and take space instead of playing Bf4.
e5 Black locks the center.
e4 Build a big pawn center.
d6 Holding e5.
Nc3 Develop and support the center.
Be7 Developing.
Nf3 Your pieces come out easily.
Nf6 Developing.
h3 Stop Bg4 and keep your space.` },
    { id: 'englund', name: 'Englund Gambit: e5', group: 'odd', w: 5, when: '1...e5', plan: 'Take the pawn and play Nc3. Black wants cheap tricks with Qb4+, and Nd5 ends them.', line: `
d4
e5 A trap-filled gambit you will meet online a lot.
dxe5 Take it. The pawn is really free.
Nc6 Attacking e5.
Nf3 Protect the pawn and develop.
Qe7 Attacking e5 again. The hidden idea is Qb4+, hitting b2 and any bishop on f4.
Nc3 The cleanest answer. Give the pawn back and get a big lead in development.
Nxe5 Black takes the pawn back.
Nd5 Hit the queen and the c7 pawn.
Nxf3+ Black trades with check.
gxf3 Take back. The doubled pawns do not matter here.
Qd8 The queen has to go home to guard c7.
Qd4 The queen dominates the board and eyes g7.
d6 Black tries to develop.
Bg5 Attack the queen again. Black is badly behind in development.` },
    { id: 'd6e5', name: 'Old-fashioned: d6 and e5', group: 'odd', w: 2, when: '1...d6, 2...e5', plan: 'Take twice and trade queens. You win a clean pawn and Black cannot castle.', line: `
d4
d6 Black prepares e5.
Bf4 The normal London move already stops e5.
e5 This does not work, because it costs a pawn.
dxe5 Take.
dxe5 Black takes back and attacks your bishop.
Qxd8+ Trade queens. Black's king loses the right to castle.
Kxd8 Forced.
Bxe5 Pick up the pawn for free.` },
    // Short answers so the trainer knows what to do against other common moves.
    { id: 'x1', mini: 1, w: 3, line: 'd4\ne6\nBf4 The London again. It works against almost anything.\nd5\ne3 Same base.\nBd6\nBg3 The usual retreat.\nNf6\nNf3' },
    { id: 'x2', mini: 1, w: 3, line: 'd4\nd6\nBf4\nNf6\ne3 Same base.\ng6\nNf3\nBg7\nh3 Make a home on h2.\nO-O\nBe2' },
    { id: 'x3', mini: 1, w: 3, line: 'd4\ng6\nBf4 Same move, same plan.\nBg7\ne3\nd6\nNf3\nNf6\nh3' },
    { id: 'x4', mini: 1, w: 2, line: 'd4\nc6\nBf4 Keep it simple.\nd5\ne3\nNf6\nNf3' },
    { id: 'x5', mini: 1, w: 1, line: 'd4\nb6\nBf4 Fine and simple. Pushing e4 is even stronger if you want a big center.\nBb7\ne3\ne6\nNf3' },
    { id: 'x6', mini: 1, w: 2, line: 'd4\nNc6\nBf4\nd5\ne3' },
    { id: 'x7', mini: 1, w: 3, line: 'd4\nd5\nBf4\nc5\ne3\nNc6\nc3 Hold d4.\nNf6\nNd2' },
    { id: 'x8', mini: 1, w: 2, line: 'd4\nd5\nBf4\nc5\ne3\ncxd4\nexd4 Take with the e-pawn.\nNc6\nc3 Hold d4.\nNf6\nBd3' },
    { id: 'x9', mini: 1, w: 3, line: 'd4\nd5\nBf4\nBf5\ne3 Hold d4 first.\ne6\nc4 Hit d5, since b7 is loose.\nc6\nNc3\nNf6\nQb3 Hit b7.' },
    { id: 'x10', mini: 1, w: 3, line: 'd4\nd5\nBf4\nNf6\ne3\nBg4\nNf3 Block the attack on your queen.\ne6\nh3 Ask the bishop to decide.\nBxf3\nQxf3 You get the bishop pair.\nBd6\nNd2' },
    { id: 'x11', mini: 1, w: 3, line: 'd4\nd5\nBf4\ne6\ne3\nNf6\nNf3' },
    { id: 'x12', mini: 1, w: 2, line: 'd4\nd5\nBf4\ne6\ne3\nBd6\nBg3 The usual retreat.\nNf6\nNf3' },
    { id: 'x13', mini: 1, w: 2, line: 'd4\nd5\nBf4\nNc6\ne3\nBf5\nc4 Hit d5.\ne6\nNc3' },
    { id: 'x14', mini: 1, w: 3, line: 'd4\nd5\nBf4\nNf6\ne3\ng6\nNf3\nBg7\nBe2 Against g6 the bishop belongs on e2.\nO-O\nO-O' },
    { id: 'x15', mini: 1, w: 2, line: 'd4\nNf6\nBf4\nd5\ne3' },
    { id: 'x16', mini: 1, w: 3, line: 'd4\nNf6\nBf4\nc5\ne3 Hold d4.\ncxd4\nexd4\nd5\nc3' },
    { id: 'x17', mini: 1, w: 1, line: 'd4\nNf6\nBf4\nc5\ne3\nQb6\nNc3 Nb5 is coming, so taking on b2 is dangerous for Black.' },
    { id: 'x18', mini: 1, w: 1, line: 'd4\ne5\ndxe5\nd6\nNf3 Develop and keep the pawn.\nNc6\nexd6 Take it.\nBxd6\nNc3' },
    { id: 'x19', mini: 1, w: 3, line: 'd4\nd5\nBf4\nNf6\ne3\ne6\nNf3\nc5\nc3 Hold d4.\nNc6\nNbd2' },
    { id: 'x20', mini: 1, w: 1, line: 'd4\nd5\nBf4\nNf6\ne3\nc6\nNf3\nBf5\nc4 Hit d5.\ne6\nQb3 Hit b7.' },
    { id: 'x21', mini: 1, w: 2, line: 'd4\nd5\nBf4\nNf6\ne3\nNc6\nNf3\ne6\nc4 The knight on c6 blocks the c-pawn, so grab space.' },
    { id: 'x22', mini: 1, w: 1, line: 'd4\nc5\nd5\nNf6\nNc3 Support d5 and prepare e4.\ng6\ne4 A big center.\nd6\nNf3\nBg7\nBe2\nO-O\nO-O' },
    { id: 'x23', mini: 1, w: 1, line: 'd4\nc5\nd5\nd6\ne4 A big center.\nNf6\nNc3\ng6\nNf3' }
  ],
  // pre: moves up to Black's mistake (the last move). sol: White's moves and Black's replies.
  puzzles: [
    { id: 'p1', t: 'The greedy queen', pre: 'd4 d5 Bf4 c5 e3 Qb6 Nc3 Qxb2', sol: 'Nxd5', hint: 'The queen left something unprotected.', why: 'The knight takes d5 and threatens Nc7+, forking king and rook. The b2 pawn was poisoned.' },
    { id: 'p2', t: 'Fork alert', pre: 'd4 d5 Bf4 c5 e3 Qb6 Nc3 Nf6 Nb5 a6', sol: 'Nc7+ Kd8 Nxa8', hint: 'Your bishop on f4 guards a key square.', why: 'Nc7+ forks king and rook, and your London bishop protects the knight.' },
    { id: 'p3', t: 'The pawn fork', pre: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 b6 O-O Bb7 Qe2 Re8 e4 h6', sol: 'e5', hint: 'A pawn can attack two pieces at once.', why: 'e5 forks the bishop on d6 and the knight on f6. This is why you prepare e4.' },
    { id: 'p4', t: 'The h-file pays off', pre: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 Bxg3 hxg3 O-O Bd3 c5 c3 Nc6 Nbd2 Ng4', sol: 'Bxh7+', hint: 'The knight just left the defense of h7.', why: 'Your rook backs up the bishop, so the king cannot take it. The black king is wide open.' },
    { id: 'p5', t: 'One quiet move', pre: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 Bxg3 hxg3 O-O Bd3 c5 c3 Nc6 Nbd2 b6', sol: 'Ne5', hint: 'Find the dream square for your knight.', why: 'Ne5 hits the loose knight on c6 and brings a third attacker toward the king. b6 was too slow.' },
    { id: 'p6', t: 'Finish the attack', pre: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 Bxg3 hxg3 O-O Bd3 c5 c3 Nc6 Nbd2 b6 Ne5 Nxe5 dxe5 Nd7', sol: 'Bxh7+', hint: 'Start with a check.', why: 'The king must go to h8, and then any bishop move uncovers a check from your rook. With the queen joining, it is forced checkmate.' },
    { id: 'p7', t: 'Loose knight', pre: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 Re8 Ne5 b6', sol: 'Nxc6', hint: 'Look at what b6 stopped protecting.', why: 'After b6 nothing protects the knight on c6. Always check if a pawn move leaves a piece hanging.' },
    { id: 'p8', t: 'Break the shell', pre: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 Re8 Ne5 Bd7', sol: 'Nxf7 Kxf7 Bxd6', hint: 'The bishop on d6 has lost its queen as a guard.', why: 'Bd7 blocked the queen from guarding d6. Nxf7 grabs a pawn, and if the king takes, Bxd6 wins the bishop.' },
    { id: 'p9', t: 'Punish the pinner', pre: 'd4 d5 Bf4 Nf6 e3 c5 c3 cxd4 exd4 Nc6 Bd3 Bg4 Qb3 e6', sol: 'Qxb7', hint: 'Black ignored what your queen attacks.', why: 'The bishop went to g4 and nobody guards b7. The pawn is free and the c6 knight is in trouble.' },
    { id: 'p10', t: 'Greedy on c4', pre: 'd4 d5 Bf4 Nf6 e3 Bf5 c4 e6 Nc3 c6 Qb3 dxc4', sol: 'Qxb7', hint: 'Do not recapture automatically.', why: 'Taking b7 beats recapturing on c4. The rook on a8 and the pawn on c6 are both in danger.' },
    { id: 'p11', t: 'Lost guard', pre: 'd4 d5 Bf4 Nf6 e3 Bf5 c4 e6 Nc3 c6 Qb3 Qb6 c5 Bxc5', sol: 'dxc5', hint: 'Your queen on b3 is safe. Count the captures.', why: 'You win a bishop for a pawn. If the queen takes back on c5, b7 is loose and the rook on a8 is next.' },
    { id: 'p12', t: 'The open a-file', pre: 'd4 d5 Bf4 Nf6 e3 Bf5 c4 e6 Nc3 c6 Qb3 Qb6 c5 Qxb3 axb3 Na6', sol: 'Bxa6', hint: 'Your rook on a1 is already active.', why: 'After the queen trade your rook owns the a-file, so after bxa6 Rxa6 you have won a pawn and wrecked the queenside.' },
    { id: 'p13', t: 'Queens trade, line opens', pre: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 Qb6 Qb3 Qxb3 axb3 Na5', sol: 'Rxa5', hint: 'What does your rook see?', why: 'axb3 opened the a-file. The knight on a5 walks straight into the rook.' },
    { id: 'p14', t: 'e5 does not work', pre: 'd4 d6 Bf4 e5', sol: 'dxe5 dxe5 Qxd8+ Kxd8 Bxe5', hint: 'Count the captures on e5, and look at the queens.', why: 'You trade queens, stop Black from castling and win a clean pawn.' },
    { id: 'p15', t: 'Knight too early', pre: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 Ne4', sol: 'Nxe4 dxe4 d5', hint: 'Trade first, then push with a threat.', why: 'After the trade, d5 kicks the knight on c6 and leaves the e4 pawn weak.' },
    { id: 'p16', t: 'The chase backfires', pre: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Nh5 Bg5 f6 Bh4 g5', sol: 'Nxg5 fxg5 Qxh5+', hint: 'The knight on h5 has no protection.', why: 'You give a knight and win it back with check, and then the g5 pawn falls too.' },
    { id: 'p17', t: 'Trap the knight', pre: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Nh5 Bg5 Be7 Bxe7 Qxe7 c4 f6', sol: 'g4', hint: 'The knight on h5 has no safe way back.', why: 'f6 took away the knight\'s retreat. Now g4 wins it.' },
    { id: 'p18', t: 'Two for one', pre: 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 Nh5 Bh2 Bf5', sol: 'g4', hint: 'One pawn, two pieces.', why: 'g4 forks the bishop on f5 and the knight on h5. h3 made this possible.' },
    { id: 'p19', t: 'Queen in the center', pre: 'd4 e5 dxe5 Nc6 Nf3 Qe7 Nc3 Nxe5 Nd5 Nxf3+ gxf3 Qd8 Qd4 c6', sol: 'Qe5+ Be7 Qxg7', hint: 'Check first, then grab something with tempo.', why: 'The check forces Be7, which unguards g7. The rook on h8 is next.' },
    { id: 'p20', t: 'Avoid the Englund trap', pre: 'd4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2', sol: 'Nc3', hint: 'Bc3 looks natural, but it runs into Bb4.', why: 'Bc3 loses to Bb4, pinning the bishop. Nc3 develops, keeps your queen guarding a1 and leaves you winning.' },
    { id: 'p21', t: 'Space advantage', pre: 'd4 c5 d5 Nf6 Nc3 g6 e4 a6', sol: 'e5', hint: 'Use your big center.', why: 'e5 chases the knight back home while your center rolls forward.' },
    { id: 'p22', t: 'Lock them in', pre: 'd4 c5 d5 e5 e4 Be7', sol: 'd6', hint: 'A pawn can go deep and hurt.', why: 'd6 attacks the bishop and freezes Black\'s whole queenside.' },
    { id: 'p23', t: 'Dare to take', pre: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 Qb6 Qb3 c4 Qc2 Bf5', sol: 'Qxf5 Qxb2 Qb1', hint: 'Take the bishop. Then ask how your rook survives.', why: 'Black hopes that Qxb2 traps your rook, but Qb1 holds everything and you stay a piece up.' },
    { id: 'p24', t: 'Ruin the structure', pre: 'd4 d5 Bf4 Nf6 e3 c6 Nf3 Bg4 h3 Bh5 g4 Bg6 Ne5 h6', sol: 'Nxg6', hint: 'h6 weakened something next to it.', why: 'After h6 Black can only recapture with the f-pawn, which leaves the king exposed and g6 weak.' }
  ]
};
