/** Id of a related record, sent as an id or as the record itself. */
const getRefId = (ref: unknown): string | undefined => {
  if (typeof ref === "string") return ref;
  return ref && typeof ref === "object" && "_id" in ref
    ? String(ref._id)
    : undefined;
};

export default getRefId;
