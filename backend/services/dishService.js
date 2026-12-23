const { pool } = require("../config/db");

const dishSelect = `
    SELECT
        dishes.id,
        dishes.name,
        dishes.description,
        dishes.image_url AS "imageUrl",
        dishes.estimated_price AS budget,
        states.name AS state,
        categories.name AS category
    FROM dishes
    JOIN states ON states.id = dishes.state_id
    JOIN categories ON categories.id = dishes.category_id
`;

function validateOptionalText(value, name) {
    if (value === undefined) {
        return undefined;
    }

    if (typeof value !== "string" || value.trim() === "") {
        throw new Error(`${name} must be a non-empty string`);
    }

    return value.trim();
}

function validatePrice(value, name) {
    if (value === undefined) {
        return undefined;
    }

    if (!/^\d+(?:\.\d{1,2})?$/.test(value)) {
        throw new Error(`${name} must be a non-negative amount with up to two decimal places`);
    }

    return Number(value);
}

async function getAllDishes(filters = {}) {
    const conditions = [];
    const values = [];
    const state = validateOptionalText(filters.state, "state");
    const category = validateOptionalText(filters.category, "category");
    const minBudget = validatePrice(filters.minBudget ?? filters.minPrice, "minBudget");
    const maxBudget = validatePrice(filters.maxBudget ?? filters.maxPrice, "maxBudget");

    if (minBudget !== undefined && maxBudget !== undefined && minBudget > maxBudget) {
        throw new Error("minBudget must be less than or equal to maxBudget");
    }

    if (state !== undefined) {
        values.push(state);
        conditions.push(`LOWER(states.name) = LOWER($${values.length})`);
    }

    if (category !== undefined) {
        values.push(category);
        conditions.push(`LOWER(categories.name) = LOWER($${values.length})`);
    }

    if (minBudget !== undefined) {
        values.push(minBudget);
        conditions.push(`dishes.estimated_price >= $${values.length}`);
    }

    if (maxBudget !== undefined) {
        values.push(maxBudget);
        conditions.push(`dishes.estimated_price <= $${values.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const result = await pool.query(
        `${dishSelect} ${where} ORDER BY dishes.id`,
        values
    );

    return result.rows;
}

async function getDishById(id) {
    const result = await pool.query(
        `${dishSelect} WHERE dishes.id = $1`,
        [id]
    );
    return result.rows[0] || null;
}

module.exports = {
    getAllDishes,
    getDishById
};