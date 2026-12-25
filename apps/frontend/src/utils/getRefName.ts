/** Name of a related record, when the server sent more than its id. */
const getRefName = (ref: unknown): string | undefined =>
  ref && typeof ref === "object" && "name" in ref
    ? String(ref.name)
    : undefined;

export default getRefName;
