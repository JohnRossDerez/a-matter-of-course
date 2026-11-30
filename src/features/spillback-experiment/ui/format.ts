const format = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
export const amount = (value: number) => format.format(value);
