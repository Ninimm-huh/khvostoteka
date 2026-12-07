import { db } from "../src/server/db";
import { purgeQueuedPhotos } from "../src/server/photos/cleanup";

void purgeQueuedPhotos()
  .then((failed) => {
    if (failed === 0) {
      console.log("Очередь удаления фото пуста.");
      return;
    }
    console.error(`Не удалось удалить файлов: ${failed}. Проверьте права на UPLOAD_DIR.`);
    process.exitCode = 1;
  })
  .catch(() => {
    console.error("Не удалось обработать очередь удаления фото. Проверьте подключение к БД и миграции.");
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
