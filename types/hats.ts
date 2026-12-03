export type Hat = {
    src: string;
    alt: string;
};

export type HatSchedule = Hat & {
    month: number;
    day: number;
};
