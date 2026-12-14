import {clsx, type ClassValue} from 'clsx';
import {twMerge} from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number, locale: string) {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-TN-u-nu-latn' : 'fr-FR').format(
    value
  );
}

export function formatCurrency(value: number, locale: string) {
  return `${formatNumber(Math.round(value), locale)} DT`;
}
