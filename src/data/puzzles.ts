import type { PuzzleDefinition } from '../types/chess';

export const PUZZLES: PuzzleDefinition[] = [
  {
    id: 'puzzle-1',
    number: 1,
    title: 'გუდავის შამათი',
    theme: 'ლაზიერის შეწირვა • 4 სვლა',
    description:
      'კუთხეში გამომწყვდეულ შავ მეფეს ლაზიერისა და მხედრის შეთანხმებული შეტევით დაუდე შამათი.',
    playerColor: 'w',
    playerMovesCount: 4,
    initialFen: '2r4k/pp3ppp/8/6N1/8/BQ6/PP3PPP/6K1 w - - 0 1',
    solutionMoves: ['Nxf7+', 'Kg8', 'Nh6+', 'Kh8', 'Qg8+', 'Rxg8', 'Nf7#'],
    hint: 'დაიწყე მხედრით f7 უჯრაზე ქიშით, შემდეგ ორმაგი ქიში და ლაზიერის შეწირვა g8-ზე!',
  },
  {
    id: 'puzzle-2',
    number: 2,
    title: 'ანასტასიას შამათი (შავებით)',
    theme: 'მხედარი, ლაზიერი და ეტლი • 3 სვლა',
    description:
      'მხედარი აკონტროლებს გასაქცევ უჯრებს. გამოიყენე ლაზიერის შეწირვა და გაუხსენი გზა ეტლს h-ხაზზე.',
    playerColor: 'b',
    playerMovesCount: 3,
    initialFen: 'r5k1/pp3ppp/3r4/8/3n3q/8/PP3PPP/R4RK1 b - - 0 1',
    solutionMoves: ['Ne2+', 'Kh1', 'Qxh2+', 'Kxh2', 'Rh6#'],
    hint: 'პირველი სვლაა მხედრით e2-ზე ქიში (Ne2+), შემდეგ ლაზიერის შეწირვა h2-ზე!',
  },
  {
    id: 'puzzle-3',
    number: 3,
    title: 'კუთხის გახსნა ეტლით',
    theme: 'შეტევა h-ხაზზე • 3 სვლა',
    description:
      'თეთრი ფიგურები მზად არიან გადამწყვეტი შეტევისთვის. მხედრისა და ლაზიერის დახმარებით ეტლით დაასრულე პარტია.',
    playerColor: 'w',
    playerMovesCount: 3,
    initialFen: 'r4rk1/pp3ppp/8/3N3Q/8/3R4/PP3PPP/6K1 w - - 0 1',
    solutionMoves: ['Ne7+', 'Kh8', 'Qxh7+', 'Kxh7', 'Rh3#'],
    hint: 'ჯერ მხედრით e7-ზე გამოაცხადე ქიში, შემდეგ h7 პაიკი აიყვანე ლაზიერით!',
  },
  {
    id: 'puzzle-4',
    number: 4,
    title: 'დაწინაურება და ბოლო ხაზი',
    theme: 'პაიკის გაყვანა • 3 სვლა',
    description:
      'e7 პაიკი დაწინაურების ზღვარზეა. გაიყვანე ლაზიერი შეწირვით და ეტლით დაამთავრე ბოლო ჰორიზონტალზე.',
    playerColor: 'w',
    playerMovesCount: 3,
    initialFen: '5rk1/3rP2p/5K2/8/8/8/8/R7 w - - 0 1',
    solutionMoves: ['exf8=Q+', 'Kxf8', 'Ra8+', 'Rd8', 'Rxd8#'],
    hint: 'პაიკით აიყვანე f8 ეტლი და გაიყვანე ლაზიერი (exf8=Q+), შემდეგ კი Ra8+!',
  },
  {
    id: 'puzzle-5',
    number: 5,
    title: 'ხაზის გახსნა ლაზიერით',
    theme: 'ეტლის გაცვლა და შეტევა • 3 სვლა',
    description:
      'შავი ლაზიერი და კუები უმიზნებენ თეთრ მეფეს. ჩამოაშორე დამცველი ეტლი და დაუდე შამათი.',
    playerColor: 'b',
    playerMovesCount: 3,
    initialFen: '4r1k1/pp3ppp/3b4/8/6bq/8/PP3PPP/R3R1K1 b - - 0 1',
    solutionMoves: ['Rxe1+', 'Rxe1', 'Qxh2+', 'Kf1', 'Qh1#'],
    hint: 'პირველ სვლაზე ეტლით აიყვანე e1-ზე (Rxe1+), შემდეგ ლაზიერით h2!',
  },
];
