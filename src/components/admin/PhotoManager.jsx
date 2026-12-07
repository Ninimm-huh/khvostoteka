"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { deletePhoto, movePhoto, uploadPhotos } from "@/server/photos/actions";
import {
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Trash2,
  Upload,
} from "lucide-react";
import { photoUrl } from "@/lib/presentation";
import { Button, Notice, PageHeading } from "@/components/UI";

export default function PhotoManager({ animal }) {
  const input = useRef(null);
  const busy = useRef(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState([]);

  useEffect(() => () => {
    selected.forEach(({ url }) => URL.revokeObjectURL(url));
  }, [selected]);

  function selectFiles(files) {
    if (!files.length || busy.current) return;
    setError("");
    setNotice("");
    if (animal.photos.length + files.length > 10) {
      setError("У питомца может быть до 10 фотографий.");
      return;
    }
    const selectedFiles = Array.from(files);
    const invalid = selectedFiles.find((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024 || file.size === 0);
    if (invalid) {
      setError(`${invalid.name} — выберите непустой JPEG, PNG или WebP до 5 МБ.`);
      return;
    }
    setSelected(selectedFiles.map((file) => ({ file, url: URL.createObjectURL(file) })));
    if (input.current) input.current.value = "";
  }

  async function save(change, success) {
    if (busy.current) return false;
    busy.current = true;
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const result = await change();
      if (!result.ok) {
        setError(Object.entries(result.errors).map(([field, message]) => {
          const preview = field.startsWith("photos.") && selected[Number(field.split(".")[1])];
          return preview ? `${preview.file.name} — ${message}` : message;
        }).join(" "));
        return false;
      }
      setNotice(success);
      return true;
    } catch {
      setError("Не удалось сохранить фотографии");
      return false;
    } finally {
      busy.current = false;
      setUploading(false);
    }
  }

  async function upload() {
    const form = new FormData();
    for (const { file } of selected) form.append("photos", file);
    if (await save(() => uploadPhotos(animal.id, form), "Фотографии добавлены")) setSelected([]);
  }

  return (
    <>
      <PageHeading title={`Фотографии · ${animal.name}`}>
        Первая фотография — обложка карточки. До 10 фото на питомца.
      </PageHeading>
      <section className="panel">
        <div
          className={`upload-zone ${dragging ? "dragging" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            selectFiles(event.dataTransfer.files);
          }}
        >
          <Upload size={32} strokeWidth={1.5} />
          <h2>Добавьте фотографии</h2>
          <p className="muted small">JPEG, PNG или WebP · каждое до 5 МБ</p>
          <input
            ref={input}
            className="sr-only"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => selectFiles(event.target.files)}
            tabIndex={-1}
            aria-label="Файлы фотографий"
          />
          <Button
            variant="secondary"
            loading={uploading}
            onClick={() => input.current.click()}
          >
            {uploading ? "Загружаем…" : "Выбрать файлы"}
          </Button>
          <p className="small muted">или перетащите фотографии сюда</p>
        </div>
        {selected.length > 0 && (
          <section aria-label="Предпросмотр фотографий">
            <div className="photo-manager-grid">
              {selected.map(({ file, url }) => <article className="managed-photo" key={url}>
                <Image unoptimized width={800} height={600} src={url} alt={file.name} />
                <strong>{file.name}</strong>
              </article>)}
            </div>
            <div className="button-row">
              <Button onClick={upload} loading={uploading}>Загрузить фотографии</Button>
              <Button variant="secondary" disabled={uploading} onClick={() => setSelected([])}>Очистить</Button>
            </div>
          </section>
        )}
        {notice && <Notice>{notice}</Notice>}
        {error && (
          <Notice className="space-top" type="error">
            {error}
          </Notice>
        )}
        {animal.photos.length ? (
          <div className="photo-manager-grid">
            {animal.photos.map((photo, i) => (
              <article className="managed-photo" key={photo.id}>
                <Image unoptimized width={800} height={600}
                  src={photoUrl(photo.fileName)}
                  alt={`${animal.name}, фото ${i + 1}`}
                />
                <div>
                  <strong>{i === 0 ? "Обложка" : `Фото ${i + 1}`}</strong>
                  <div className="photo-actions">
                    <button
                      className="icon-button"
                      aria-label={`Поднять фото ${i + 1}`}
                      disabled={i === 0 || uploading}
                      onClick={() => save(() => movePhoto(photo.id, "up"), "Порядок фотографий сохранён")}
                    >
                      <ChevronUp size={18} />
                    </button>
                    <button
                      className="icon-button"
                      aria-label={`Опустить фото ${i + 1}`}
                      disabled={i === animal.photos.length - 1 || uploading}
                      onClick={() => save(() => movePhoto(photo.id, "down"), "Порядок фотографий сохранён")}
                    >
                      <ChevronDown size={18} />
                    </button>
                    <button
                      className="danger-link"
                      disabled={uploading}
                      onClick={() => save(() => deletePhoto(photo.id), "Фотография удалена")}
                    >
                      <Trash2 size={15} />
                      Удалить
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="photos-empty">
            <ImagePlus size={28} />
            <p>Пока нет фотографий. На сайте появится заглушка.</p>
          </div>
        )}
      </section>
      <div className="form-actions">
        <p className="muted small">
          Загружено {animal.photos.length} из 10 · порядок сохраняется сразу
        </p>
        <Link className="button button--green" href={`/admin/animals/${animal.id}`}>
          Вернуться к анкете
        </Link>
      </div>
    </>
  );
}
