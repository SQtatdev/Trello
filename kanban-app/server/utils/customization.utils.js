// server/utils/customization.utils.js
// Валидация полей кастомизации доски

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

const BACKGROUND_TYPES = ['solid', 'gradient', 'pattern'];
const BACKGROUND_PATTERNS = ['none', 'dots', 'grid', 'diagonal', 'waves', 'geometric'];

// Поля, которые разрешено обновлять через PUT /api/boards/:id/customization,
// и их валидаторы. Возвращают строку с ошибкой или null, если всё ок.
const FIELD_VALIDATORS = {
  backgroundType: (v) =>
    BACKGROUND_TYPES.includes(v) ? null : `backgroundType должен быть одним из: ${BACKGROUND_TYPES.join(', ')}`,
  backgroundColor: (v) =>
    HEX_COLOR_REGEX.test(v) ? null : 'backgroundColor должен быть валидным hex-цветом (#rrggbb)',
  backgroundSecondaryColor: (v) =>
    HEX_COLOR_REGEX.test(v) ? null : 'backgroundSecondaryColor должен быть валидным hex-цветом (#rrggbb)',
  backgroundGradientAngle: (v) =>
    Number.isInteger(v) && v >= 0 && v <= 360 ? null : 'backgroundGradientAngle должен быть числом от 0 до 360',
  backgroundPattern: (v) =>
    BACKGROUND_PATTERNS.includes(v) ? null : `backgroundPattern должен быть одним из: ${BACKGROUND_PATTERNS.join(', ')}`,
  listColor: (v) =>
    HEX_COLOR_REGEX.test(v) ? null : 'listColor должен быть валидным hex-цветом (#rrggbb)',
  cardColor: (v) =>
    HEX_COLOR_REGEX.test(v) ? null : 'cardColor должен быть валидным hex-цветом (#rrggbb)',
  textColor: (v) =>
    HEX_COLOR_REGEX.test(v) ? null : 'textColor должен быть валидным hex-цветом (#rrggbb)',
};

const ALLOWED_FIELDS = Object.keys(FIELD_VALIDATORS);

/**
 * Принимает req.body, возвращает { data, errors }.
 * `data` содержит только допустимые, провалидированные поля (готовые для Prisma).
 * `errors` — массив строк с описанием проблем (пустой, если всё ок).
 */
function parseCustomizationPayload(body = {}) {
  const data = {};
  const errors = [];

  for (const field of ALLOWED_FIELDS) {
    if (body[field] === undefined) continue;

    const value = body[field];
    const validate = FIELD_VALIDATORS[field];
    const error = validate(value);

    if (error) {
      errors.push(error);
    } else {
      data[field] = value;
    }
  }

  if (Object.keys(body).length > 0 && Object.keys(data).length === 0 && errors.length === 0) {
    errors.push('Не передано ни одного поля кастомизации');
  }

  return { data, errors };
}

module.exports = {
  parseCustomizationPayload,
  BACKGROUND_TYPES,
  BACKGROUND_PATTERNS,
  HEX_COLOR_REGEX,
};
