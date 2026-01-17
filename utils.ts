
const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export const toBengaliNumber = (num: number | string, lang: 'bn' | 'en' = 'bn'): string => {
  if (lang === 'en') return num.toString();
  return num.toString().replace(/\d/g, (d) => bengaliDigits[parseInt(d)]);
};

export const formatCurrency = (amount: number, lang: 'bn' | 'en' = 'bn'): string => {
  const formatted = amount.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US');
  return lang === 'bn' ? `৳ ${formatted}` : `$ ${formatted}`;
};

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const calculateDuration = (inTime: string | undefined, outTime: string | undefined): string => {
  if (!inTime || !outTime) return '--';

  const parseTime = (t: string) => {
    const [time, modifier] = t.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  try {
    const start = parseTime(inTime);
    const end = parseTime(outTime);
    const diff = end - start;
    if (diff < 0) return '--';
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    return `${h}h ${m}m`;
  } catch (e) {
    return '--';
  }
};

export const exportToCSV = (filename: string, headers: string[], rows: any[][]) => {
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
