import type { animals } from "../../src/server/db/schema";

type Animal = typeof animals.$inferInsert;
export type PhotoAsset = "cat-ginger.jpg" | "cat-tabby.jpg" | "dog-collie.jpg" | "dog-forest.jpg" | "rabbit.jpg";
type DemoAnimal = Pick<Animal, "name" | "species" | "sex" | "size" | "status"> & {
  key: string;
  years: number;
  months: number;
  photo: PhotoAsset;
  description: string;
};

export const demoAnimals: DemoAnimal[] = [
  { key: "lyutik", name: "Лютик", species: "cat", sex: "male", size: "small", status: "searching", years: 0, months: 7, photo: "cat-ginger.jpg", description: "Любит бумажные шарики и долго наблюдает за птицами из окна." },
  { key: "luna", name: "Луна", species: "dog", sex: "female", size: "medium", status: "searching", years: 2, months: 0, photo: "dog-forest.jpg", description: "На прогулке держится рядом, дома спокойно отдыхает на лежанке." },
  { key: "tim", name: "Тим", species: "other", sex: "male", size: "small", status: "searching", years: 1, months: 0, photo: "rabbit.jpg", description: "Любопытный кролик. Подходит за угощением и любит картонные тоннели." },
  { key: "businka", name: "Бусинка", species: "cat", sex: "female", size: "small", status: "reserved", years: 1, months: 6, photo: "cat-tabby.jpg", description: "Привыкает к новым людям постепенно, а потом сама просится на колени." },
  { key: "tuman", name: "Туман", species: "dog", sex: "male", size: "large", status: "searching", years: 4, months: 0, photo: "dog-collie.jpg", description: "Любит неспешно ходить по знакомым маршрутам и искать лакомства в траве." },
  { key: "sima", name: "Сима", species: "cat", sex: "female", size: "medium", status: "searching", years: 8, months: 0, photo: "cat-tabby.jpg", description: "Ценит тишину и тёплое место рядом с человеком." },
  { key: "dina", name: "Дина", species: "dog", sex: "female", size: "large", status: "adopted", years: 5, months: 0, photo: "dog-forest.jpg", description: "Дина уехала домой. Там её уже ждёт большая мягкая лежанка." },
  { key: "iris", name: "Ирис", species: "cat", sex: "male", size: "small", status: "hidden", years: 0, months: 5, photo: "cat-ginger.jpg", description: "Молодой кот осваивается в приюте и знакомится с командой." },
  { key: "lesya", name: "Леся", species: "dog", sex: "female", size: "small", status: "searching", years: 3, months: 0, photo: "dog-collie.jpg", description: "Любит мячики и спокойно ездит в машине." },
  { key: "marta", name: "Марта", species: "cat", sex: "female", size: "medium", status: "searching", years: 4, months: 0, photo: "cat-tabby.jpg", description: "Утром первой встречает волонтёров и тихо мурчит в ответ на голос." },
  { key: "ray", name: "Рэй", species: "dog", sex: "male", size: "medium", status: "reserved", years: 2, months: 6, photo: "dog-forest.jpg", description: "Охотно учит команды, особенно если занятие заканчивается игрой." },
  { key: "dunya", name: "Дуня", species: "other", sex: "female", size: "small", status: "searching", years: 0, months: 9, photo: "rabbit.jpg", description: "Дуня устраивает себе укрытие в домике и с интересом исследует комнату." },
  { key: "pasha", name: "Паша", species: "cat", sex: "male", size: "medium", status: "searching", years: 6, months: 0, photo: "cat-ginger.jpg", description: "Спокойно относится к другим кошкам и любит подремать на полке." },
  { key: "bim", name: "Бим", species: "dog", sex: "male", size: "medium", status: "searching", years: 0, months: 10, photo: "dog-collie.jpg", description: "Подвижный подросток. Учится спокойно ждать у двери и ходить на поводке." },
  { key: "nora", name: "Нора", species: "cat", sex: "female", size: "small", status: "adopted", years: 3, months: 0, photo: "cat-tabby.jpg", description: "Нора уже дома и постепенно знакомится с новой семьёй." },
  { key: "rik", name: "Рик", species: "dog", sex: "male", size: "large", status: "searching", years: 9, months: 0, photo: "dog-forest.jpg", description: "Предпочитает короткие прогулки и любит, когда рядом просто сидят." },
  { key: "tosya", name: "Тося", species: "cat", sex: "female", size: "small", status: "searching", years: 1, months: 0, photo: "cat-ginger.jpg", description: "Вечером приносит игрушку и сама зовёт поиграть." },
  { key: "graf", name: "Граф", species: "dog", sex: "male", size: "large", status: "hidden", years: 4, months: 6, photo: "dog-collie.jpg", description: "Граф пока знакомится с распорядком приюта и отдыхает после переезда." },
  { key: "yasha", name: "Яша", species: "other", sex: "male", size: "small", status: "reserved", years: 2, months: 0, photo: "rabbit.jpg", description: "Любит свежие веточки и выходит из домика, когда вокруг тихо." },
  { key: "sonya", name: "Соня", species: "cat", sex: "female", size: "medium", status: "searching", years: 7, months: 0, photo: "cat-tabby.jpg", description: "Встречает знакомых людей у двери и неторопливо обходит комнату." },
  { key: "misha", name: "Миша", species: "dog", sex: "male", size: "medium", status: "searching", years: 1, months: 4, photo: "dog-forest.jpg", description: "С интересом нюхает всё на прогулке и быстро осваивает новые игры." },
  { key: "romashka", name: "Ромашка", species: "cat", sex: "female", size: "small", status: "searching", years: 0, months: 8, photo: "cat-ginger.jpg", description: "Любит шуршащие игрушки и иногда засыпает рядом с миской после еды." },
];
