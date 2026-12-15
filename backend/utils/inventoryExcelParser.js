const xlsx = require("xlsx");

/**
 * Parse inventory bulk upload workbook / CSV into raw row objects.
 * Keeps original header keys so the service can map flexible aliases.
 */
const parseInventoryExcel = (filePath) => {
  const workbook = xlsx.readFile(filePath, { raw: false });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return [];
  const worksheet = workbook.Sheets[sheetName];
  return xlsx.utils.sheet_to_json(worksheet, { defval: "" });
};

module.exports = { parseInventoryExcel };
