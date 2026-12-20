export const mapObjEntries = (obj, mapFunc) => Object.fromEntries(Object.entries(obj).map(([k, v]) => mapFunc(k, v)));
export const mapObjValues = (obj, mapFunc) => mapObjEntries(obj, (k, v) => [k, mapFunc(v, k)]);
export const filterObjEntries = (obj, filterFunc) => Object.fromEntries(Object.entries(obj).filter(([k, v]) => filterFunc(v, k)));
export const objArrToObj = (arr, key, val = v => v) => {
    let keyFunc = typeof key == 'function' ? key : o => o[key];
    let valFunc = typeof val == 'function' ? val : o => o[val];
    return Object.fromEntries(arr.map(obj => [keyFunc(obj), valFunc(obj)]));
}

export default {
    mapObjEntries,
    mapObjValues,
    filterObjEntries,
    objArrToObj
};
