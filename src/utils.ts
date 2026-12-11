export const svgNamespace = "http://www.w3.org/2000/svg";
export const xlinkNamespace = "http://www.w3.org/1999/xlink";

export const xmlProp = "?xml";
export const attrProp = ":@";
export const textProp = "#text";

export const toArray = (value: any) => {
  return value ? (Array.isArray(value) ? value : [value]) : [];
};

export const wrapUMD = (name: string, list: any[]) => {
  return `(function (root, factory) {if (typeof define === 'function' && define.amd){define([], factory)} else if (typeof module === 'object' && module.exports){module.exports=factory()}else{root.${name}=factory()}}(typeof self !== 'undefined' ? self : this,function(){const list = ${JSON.stringify(list)};return (name) => list[name]}));`;
};
