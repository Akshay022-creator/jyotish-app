// Classical remedial practice, given as information only.
// Nothing here is for sale and the app has no store or link to buy anything.

export type Remedy = {
  planet: string;
  day: string;
  japa: string;
  dana: string;
  vrata: string;
  gem: string;
};

export const REMEDIES: Remedy[] = [
  { planet: 'Sun (Surya)', day: 'Sunday', japa: 'Aditya Hridayam, or the Gayatri mantra 108 times at sunrise', dana: 'Wheat, jaggery, copper', vrata: 'A Sunday fast (phalahar)', gem: 'Ruby (manik) — classical texts name it; its effect is not established by evidence' },
  { planet: 'Moon (Chandra)', day: 'Monday', japa: '"Om Shram Shreem Shraum Sah Chandramase Namah" 108 times', dana: 'Rice, milk, white cloth, silver', vrata: 'A Monday fast', gem: 'Pearl (moti) — classical, effect unproven' },
  { planet: 'Mars (Mangal)', day: 'Tuesday', japa: 'Hanuman Chalisa, or the Mangal mantra 108 times', dana: 'Red lentils (masoor), jaggery, red cloth', vrata: 'A Tuesday fast', gem: 'Red coral (moonga) — classical, effect unproven' },
  { planet: 'Mercury (Budha)', day: 'Wednesday', japa: 'Vishnu Sahasranama, or the Budha mantra 108 times', dana: 'Green moong, green cloth, books to a student', vrata: 'A Wednesday fast', gem: 'Emerald (panna) — classical, effect unproven' },
  { planet: 'Jupiter (Guru)', day: 'Thursday', japa: '"Om Gram Greem Graum Sah Gurave Namah" 108 times', dana: 'Chana dal, turmeric, yellow cloth, books', vrata: 'A Thursday fast', gem: 'Yellow sapphire (pukhraj) — classical, effect unproven' },
  { planet: 'Venus (Shukra)', day: 'Friday', japa: 'Shri Suktam, or the Shukra mantra 108 times', dana: 'White rice, curd, white cloth, perfume', vrata: 'A Friday fast', gem: 'Diamond or white sapphire — classical, effect unproven' },
  { planet: 'Saturn (Shani)', day: 'Saturday', japa: 'Hanuman Chalisa, or the Shani stotra 108 times', dana: 'Black sesame, mustard oil, black cloth, food to a labourer', vrata: 'A Saturday fast', gem: 'Blue sapphire (neelam) — classical, effect unproven' },
  { planet: 'Rahu', day: 'Saturday', japa: 'Durga Saptashati path, or the Rahu mantra 108 times', dana: 'Coconut, blue cloth, sesame', vrata: 'A Saturday fast', gem: 'Hessonite (gomed) — classical, effect unproven' },
  { planet: 'Ketu', day: 'Tuesday', japa: 'Ganesha Atharvashirsha, or the Ketu mantra 108 times', dana: 'Sesame, grey cloth, food to dogs', vrata: 'A Tuesday fast', gem: "Cat's eye (lehsunia) — classical, effect unproven" },
];

export const REMEDY_NOTE =
  'These are the classical prescriptions (japa, dana, vrata) as the texts give them, offered as information. Jyotish sells nothing and links to no shop. Gemstones are named because the texts name them; there is no established evidence that they work, and no remedy here is a substitute for medical care or advice.';
