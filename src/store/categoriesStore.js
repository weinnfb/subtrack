export const categories = [];

export function setCategories(data) {
    categories.splice(0, categories.length, ...data);
}