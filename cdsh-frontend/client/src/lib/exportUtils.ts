/**
 * Export Utilities
 * Handles exporting data to CSV and PDF formats
 */

/**
 * Export data to CSV format
 * @param data Array of objects to export
 * @param filename Name of the file to download
 * @param columns Specific columns to include (optional)
 */
export const exportToCSV = (
  data: any[],
  filename: string,
  columns?: string[]
) => {
  if (data.length === 0) {
    console.warn('No data to export');
    return;
  }

  // Determine columns to export
  const exportColumns = columns || Object.keys(data[0]);

  // Create CSV header
  const header = exportColumns.join(',');

  // Create CSV rows
  const rows = data.map((item) =>
    exportColumns
      .map((col) => {
        const value = item[col];
        // Handle special characters and quotes
        if (value === null || value === undefined) {
          return '';
        }
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      })
      .join(',')
  );

  // Combine header and rows
  const csv = [header, ...rows].join('\n');

  // Create blob and download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Export data to JSON format
 * @param data Array of objects to export
 * @param filename Name of the file to download
 */
export const exportToJSON = (data: any[], filename: string) => {
  if (data.length === 0) {
    console.warn('No data to export');
    return;
  }

  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.json`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Format data for display
 * @param value Value to format
 * @param type Type of value (date, boolean, etc.)
 */
export const formatValue = (value: any, type?: string): string => {
  if (value === null || value === undefined) {
    return '';
  }

  if (type === 'date') {
    return new Date(value).toLocaleDateString();
  }

  if (type === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  return String(value);
};

/**
 * Get timestamp for filename
 */
export const getTimestamp = (): string => {
  const now = new Date();
  return now.toISOString().split('T')[0];
};
