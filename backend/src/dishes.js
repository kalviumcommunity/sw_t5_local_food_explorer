const dishSelect = `
  SELECT
    dishes.id,
    dishes.name,
    dishes.description,
    dishes.image_url AS "imageUrl",
    dishes.estimated_price AS "estimatedPrice",
    states.name AS state,
    categories.name AS category
  FROM dishes
  JOIN states ON states.id = dishes.state_id
  JOIN categories ON categories.id = dishes.category_id
`;

function parsePrice(value, parameterName) {
  if (value === undefined) {
    return undefined;
  }
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) {
    throw new Error(`${parameterName} must be a non-negative amount with up to two decimal places.`);
  }
  return Number(value);
}

function optionalFilter(query, name, parameterName) {
  const value = query[name];
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${parameterName} must be a non-empty string.`);
  }
  return value.trim();
}

export function buildDishListQuery(query) {
  const filters = [];
  const values = [];
  const state = optionalFilter(query, 'state', 'state');
  const category = optionalFilter(query, 'category', 'category');
  const minPrice = parsePrice(query.minPrice, 'minPrice');
  const maxPrice = parsePrice(query.maxPrice, 'maxPrice');

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new Error('minPrice must be less than or equal to maxPrice.');
  }
  if (state !== undefined) {
    values.push(state);
    filters.push(`LOWER(states.name) = LOWER($${values.length})`);
  }
  if (category !== undefined) {
    values.push(category);
    filters.push(`LOWER(categories.name) = LOWER($${values.length})`);
  }
  if (minPrice !== undefined) {
    values.push(minPrice);
    filters.push(`dishes.estimated_price >= $${values.length}`);
  }
  if (maxPrice !== undefined) {
    values.push(maxPrice);
    filters.push(`dishes.estimated_price <= $${values.length}`);
  }

  const whereClause = filters.length > 0 ? `WHERE ${filters.join(' AND ')}` : '';
  return {
    text: `${dishSelect} ${whereClause} ORDER BY dishes.id`,
    values,
  };
}

export function isValidDishId(id) {
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
}

export function getDishByIdQuery(id) {
  return {
    text: `${dishSelect} WHERE dishes.id = $1`,
    values: [Number(id)],
  };
}
