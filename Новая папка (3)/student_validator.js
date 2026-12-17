/* Собственная реализация валидации манифеста поколения 2.
   Возвращает массив понятных сообщений об ошибках ([] — манифест допущен). */
function studentValidate(manifest) {
  const errors = [];

  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    errors.push('Манифест должен быть корректным JSON-объектом.');
    return errors;
  }

  if (typeof manifest.generation !== 'number' || !Number.isInteger(manifest.generation) || manifest.generation !== 2) {
    errors.push('Корневое поле generation должно быть целым числом 2.');
  }

  if (typeof manifest.language !== 'string' || manifest.language !== 'ru-en') {
    errors.push('Корневое поле language должно быть строкой "ru-en".');
  }

  const rooms = manifest.rooms;
  if (!rooms || typeof rooms !== 'object' || Array.isArray(rooms)) {
    errors.push('Поле rooms должно быть объектом, содержащим залы A, B и C.');
    return errors;
  }

  const halls = ['A', 'B', 'C'];
  const seenProvides = new Set();

  for (let i = 0; i < halls.length; i++) {
    const hall = halls[i];
    const room = rooms[hall];

    if (!room || typeof room !== 'object' || Array.isArray(room)) {
      errors.push('В rooms отсутствует обязательный объект зала ' + hall + '.');
      continue;
    }

    if (typeof room.generation !== 'number' || !Number.isInteger(room.generation) || room.generation !== manifest.generation) {
      errors.push('Поколение зала ' + hall + ' не совпадает с корневым generation=2.');
    }

    const provides = room.provides;
    const isValidProvides =
      Array.isArray(provides) &&
      provides.length > 0 &&
      provides.every(item => typeof item === 'string' && item.trim().length > 0);

    if (!isValidProvides) {
      errors.push('Поле provides зала ' + hall + ' должно быть непустым массивом непустых строк.');
    } else {
      for (const id of provides) {
        if (seenProvides.has(id)) {
          errors.push('Идентификатор provides "' + id + '" в зале ' + hall + ' дублируется в манифесте.');
        }
        seenProvides.add(id);
      }
    }

    const next = room.next;
    const isValidNext =
      Array.isArray(next) &&
      next.every(item => typeof item === 'string' && item.trim().length > 0);

    if (!isValidNext) {
      errors.push('Поле next зала ' + hall + ' должно быть массивом непустых строк.');
    } else {
      if (i === 2 && next.length > 0) {
        errors.push('У последнего зала C массив next должен быть пустым.');
      }
      if (i < 2) {
        if (next.length === 0) {
          errors.push('У зала ' + hall + ' массив next не должен быть пустым.');
        } else {
          const nextHall = halls[i + 1];
          const nextRoom = rooms[nextHall];
          const nextProvides =
            nextRoom && typeof nextRoom === 'object' && Array.isArray(nextRoom.provides)
              ? nextRoom.provides
              : [];

          for (const link of next) {
            if (!nextProvides.includes(link)) {
              errors.push('Ссылка "' + link + '" из зала ' + hall + ' отсутствует в provides следующего зала ' + nextHall + '.');
            }
          }
        }
      }
    }
  }

  return errors;
}

if (typeof module !== 'undefined') module.exports = studentValidate;
