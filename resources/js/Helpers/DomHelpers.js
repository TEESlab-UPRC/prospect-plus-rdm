export const forClassEls = (clazz, callback) => Array.from(document.getElementsByClassName(clazz)).forEach(el => callback(el));

export const setClassStyle = (clazz, callback) => forClassEls(clazz, el => callback(el.style));

export const onPageLoad = callback => { // page load hook - likely desired usage: useEffect(() => onPageLoad(your_callback), []);
    if(document.readyState === 'complete') callback();
    else{
        window.addEventListener('load', callback, false);
        return () => window.removeEventListener('load', callback);    // remove listener on component unmount
    }
};

export const setFormInputVal = (form, key, val) => {
    const input = form.elements[key];
    switch(input.type) {
        case 'checkbox': input.checked = !!val; break;
        default:         input.value = val;
    }
};

export const setFormData = (form, data, preSetCallback = null) => data && Object.entries(data).map(e => {
    const el = form.elements[e[0]];
    if(e[1]){
        if(preSetCallback) preSetCallback(el, e[1]);    // before setting value, call callback with element & value that will be set
        return e;
    }
    const type = el.type;
    return [e[0], (type == 'select-one' ? 'N/A' : (type == 'checkbox' ? false : ''))];
}).forEach(e => setFormInputVal(form, e[0], e[1]));

export const getFormData = form => Object.fromEntries(Array.from(new FormData(form).entries()).map(e => e[1] == 'N/A' ? [e[0], null] : e));

export const centerTo = async (el, alignToTop = false) => el ? await el.scrollIntoView({
    behavior: "smooth",
    block: alignToTop ? "start" : "center",
    inline: "center"
}) : false;

export const isCentered = (el, alignedToTop = false) => {
    let rect = el.getBoundingClientRect();
    let vp = window.visualViewport;
    let scrPT = parseInt(getComputedStyle(document.documentElement).scrollPaddingTop.match(/\d+/));
    let dist;
    if(alignedToTop) dist = rect.top - scrPT - vp.offsetTop;
    else dist = rect.top + el.offsetParent.offsetTop - scrPT + rect.height / 2 - (vp.offsetTop + vp.height / 2);
    return Math.abs(dist) < 2;
};

export default {
    forClassEls,
    setClassStyle,
    onPageLoad,
    setFormInputVal,
    setFormData,
    getFormData,
    centerTo,
    isCentered
};
