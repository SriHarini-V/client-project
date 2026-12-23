// PostgreSQL rejects non-numeric or out-of-range integer input with an error,
// so IDs are validated before they reach a query.
function parseId(value) {
  if (!/^\d+$/.test(String(value))) return null;
  const id = Number(value);
  return id >= 1 && id <= 2147483647 ? id : null;
}

module.exports = parseId;
