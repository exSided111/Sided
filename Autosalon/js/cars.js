// js/cars.js
// Статический каталог (без БД). Можно редактировать/расширять как угодно.
// main.js читает каталог из `window.cars`.
// Важно: используем именно window.cars (а не `let cars`),
// потому что переменные, объявленные через `let` в глобальной области,
// НЕ становятся свойством window и могут быть не видны другим скриптам.

window.cars = [
  { id: 1, brand: "Porsche", model: "Cayenne", year: 2021, fuel: "Бензин", transmission: "Автомат", mileage: 42000, price: 10990000 },
  { id: 2, brand: "Mercedes-Benz", model: "E 200", year: 2020, fuel: "Бензин", transmission: "Автомат", mileage: 53000, price: 5290000 },
  { id: 3, brand: "BMW", model: "X5 30d", year: 2019, fuel: "Дизель", transmission: "Автомат", mileage: 68000, price: 6490000 },
  { id: 4, brand: "Audi", model: "A6 45 TFSI", year: 2021, fuel: "Бензин", transmission: "Робот", mileage: 39000, price: 5790000 },
  { id: 5, brand: "Toyota", model: "Camry", year: 2022, fuel: "Бензин", transmission: "Автомат", mileage: 21000, price: 3790000 },
  { id: 6, brand: "Lexus", model: "RX 350", year: 2020, fuel: "Бензин", transmission: "Автомат", mileage: 47000, price: 6390000 },
  { id: 7, brand: "Volvo", model: "XC60", year: 2021, fuel: "Гибрид", transmission: "Автомат", mileage: 32000, price: 6190000 },
  { id: 8, brand: "Land Rover", model: "Range Rover Velar", year: 2019, fuel: "Дизель", transmission: "Автомат", mileage: 75000, price: 5990000 },
];
