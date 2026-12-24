# Единый фон портретов команды — 18 ноября 2026

По просьбе владельца фон Михаила и Алексея приведён к светлому серо-сиреневому фону портрета Олега. Использован встроенный image_gen, по одному редактированию на каждый портрет. Изображение Олега передано вторым входом только как образец фона. Лица, одежда и позы сохраняются по инструкции; результаты просмотрены перед экспортом.

Финальные ресурсы:

- [Михаил](../frontend/public/images/team/mikhail-portrait-lavender-20261118.webp), 960×1200 WebP, 86 940 байт.
- [Алексей](../frontend/public/images/team/alexey-portrait-lavender-20261118.webp), 960×1200 WebP, 59 488 байт.

PNG-мастера скопированы в рабочую папку `.local-preview/ui-20261118-lavender/masters/`. После генерации выполнены только уменьшение и экспорт WebP (quality 90). Предыдущие ресурсы сохранены, у новых файлов отдельные адреса. CMS обновляется через `deploy/update-team-portraits.py`, с сохранением остальных черновиков.

## Общий промпт обоих редактирований

```text
Use case: precise-object-edit. Asset type: real lawyer portrait for a website team card.
Input image 1 is the EDIT TARGET. Input image 2 (Oleg in a navy suit) is a BACKGROUND COLOR AND TEXTURE REFERENCE ONLY.
Primary request: Change ONLY the background of image 1 to match exactly the very light pale cool gray-lavender seamless studio background in image 2. Match its lightness, pale lavender tint, and soft almost flat subtle tonal texture. Remove the darker blue-gray gradient and vignette from the target background.
Strict invariants: keep the person in image 1 unchanged: same recognizable face, skin texture, expression, hairstyle, body, pose, original sweater, clothing color and fabric, hands, framing, scale, and placement. Do not copy the man or suit from image 2. Do not add a suit, shirt, tie, objects, text, logos, or watermark. Keep the existing portrait aspect ratio and composition. Photorealistic background-only edit with clean natural hair edges.
```

Уточнение для Михаила: “Subject in target: Mikhail, clean-shaven man in the brown crew-neck sweater. Preserve his brown sweater and current pose.”

Уточнение для Алексея: “Subject in target: Alexey, bearded man in the dark blue collared knit sweater. Preserve his dark blue sweater and current pose.”

Публикация предназначена для https://test.piligrim30.ru. Обновление содержит только новые изображения, их подключение через CMS и соответствующую проверку. Frontend-образ строится поверх предыдущего с добавлением двух статических файлов.
