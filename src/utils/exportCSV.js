// Turns an array of tasks into a CSV file and downloads it in the browser.

const COLUMNS = [
  ['Task ID', 'id'],
  ['Title', 'title'],
  ['Description', 'description'],
  ['Category', 'category'],
  ['Priority', 'priority'],
  ['Status', 'status'],
  ['Start Date', 'startDate'],
  ['Due Date', 'dueDate'],
  ['Created Date', 'createdDate'],
];

const escapeCell = (value) => {
  let text = String(value ?? '');
  // Stop spreadsheet apps from running text that starts like a formula.
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const tasksToCSV = (tasks) => {
  const header = COLUMNS.map(([label]) => label).join(',');
  const rows = tasks.map((task) => COLUMNS.map(([, key]) => escapeCell(task[key])).join(','));
  return [header, ...rows].join('\r\n');
};

export const exportTasksToCSV = (tasks, filename = 'taskflow-tasks.csv') => {
  // The BOM makes Excel read the file as UTF-8.
  const blob = new Blob(['\uFEFF', tasksToCSV(tasks)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return tasks.length;
};
