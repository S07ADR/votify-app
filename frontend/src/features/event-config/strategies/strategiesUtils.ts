
export const toISO = (s: string): string => {

    const base = s.split(".")[0].replace("Z", "");

    if (base.length === 16) return base + ":00";
    return base;
};
