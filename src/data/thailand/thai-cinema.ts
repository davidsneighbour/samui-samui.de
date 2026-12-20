type Film = {
  slug: string;
  title: string;
  thaiTitle: string;
  year: number;
  videoId: string;
  note: string;
  audio?: 'silent';
  captions?: 'en' | 'th';
  chapters?: readonly { seconds: number; label: string }[];
};

// The first entry opens when a viewer visits the channel.
export const thaiFilms: readonly [Film, ...Film[]] = [
  {
    captions: 'th',
    note: 'Eine junge Frau stiehlt Futter, das für die Hunde eines reichen Mannes bestimmt war. Aus ihrer Flucht macht Rattana Pestonji ein Drama mit Komik und Musik. Das Thai Film Archive hat den Film aus den originalen Bild- und Tonnegativen restauriert.',
    slug: 'dark-heaven',
    thaiTitle: 'สวรรค์มืด',
    title: 'Dark Heaven',
    videoId: 'upr49vrlOiU',
    year: 1958,
  },
  {
    audio: 'silent',
    note: 'Ein stummer Geisterfilm, wie er damals im Vorprogramm eines Kinos laufen konnte. In der Sammlung des Thai Film Archive ist er der älteste erhaltene Horrorfilm.',
    slug: 'prai-takian',
    thaiTitle: 'พรายตะเคียน',
    title: 'Prai Takian',
    videoId: '2mceKcKlpfU',
    year: 1940,
  },
  {
    note: 'Geld, Geld, Geld: Mitr Chaibancha und Petchara Chaowarat führen ein Ensemble von über 60 Darstellerinnen und Darstellern an. Das Thai Film Archive zählt 14 Lieder – ein guter Einstieg in das thailändische Starkino der Sechziger.',
    slug: 'ngoen-ngoen-ngoen',
    thaiTitle: 'เงิน เงิน เงิน',
    title: 'Ngoen, Ngoen, Ngoen',
    videoId: 'oIyMIRt4cPg',
    year: 1965,
  },
  {
    note: 'Ein antikommunistischer Propagandafilm aus dem Kalten Krieg. Schon der Titel liefert ein Bild für seine Absicht: „Kaltes Feuer“ bezeichnet hier das Spiel mit einem ausgeblasenen Streichholz, dessen Glut andere erschrecken soll.',
    slug: 'fai-yen',
    thaiTitle: 'ไฟเย็น',
    title: 'Fai Yen',
    videoId: 'T0NnwPL-7Dc',
    year: 1965,
  },
];
