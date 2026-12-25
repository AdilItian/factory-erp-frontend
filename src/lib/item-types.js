const PRODUCT_TYPES = ['FINISHED_GOOD', 'SEMI_FINISHED', 'TRADING'];

export const isProduct = (item) => PRODUCT_TYPES.includes(item?.type);
export const isMaterial = (item) => !isProduct(item) && item?.type !== 'SERVICE';
