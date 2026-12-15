export const mapObjEntries = (obj, mapFunc) => Object.fromEntries(Object.entries(obj).map(([k, v]) => mapFunc(k, v)));
export const mapObjValues = (obj, mapFunc) => mapObjEntries(obj, (k, v) => [k, mapFunc(v, k)]);
export const filterObjEntries = (obj, filterFunc) => Object.fromEntries(Object.entries(obj).filter(([k, v]) => filterFunc(v, k)));

export default {
    mapObjEntries,
    mapObjValues,
    filterObjEntries
};
