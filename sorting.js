const houses = [
  "Solstice",
  "Aether",
  "Verdant",
  "Nocturne",
  "Elysian",
  "Ignis"
];

function sortStudent(answers) {
  const scores = {};

  houses.forEach(house => {
    scores[house] = 0;
  });

  answers.forEach(answer => {
    scores[answer]++;
  });

  const highestScore = Math.max(...Object.values(scores));

  const tiedHouses = houses.filter(
    house => scores[house] === highestScore
  );

  const chosenHouse = tiedHouses[
    Math.floor(Math.random() * tiedHouses.length)
  ];

  return {
    house: chosenHouse,
    scores: scores
  };
}

module.exports = { sortStudent };