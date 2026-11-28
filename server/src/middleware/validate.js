export const validate =
  (schemas) =>
  (req, _res, next) => {
    req.valid = req.valid || {};
    for (const [source, schema] of Object.entries(schemas)) {
      req.valid[source] = schema.parse(req[source] ?? {});
    }
    next();
  };
