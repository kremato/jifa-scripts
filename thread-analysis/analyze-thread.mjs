import { IObject } from "../mat-types.mjs";

/**
 * Extracts a string value from an IObject.
 * Prefers class-specific name over technical name.
 *
 * @param {IObject} object - The object to extract value from.
 * @returns {string} The class-specific name or technical name of the object.
 */
function getObjectValue(object) {
  const value = object.getClassSpecificName();
  return value != null ? value : object.getTechnicalName();
}

/**
 * Resolves a value at the specified field path and converts it to a string.
 * Primitive wrappers are converted via toString(), while IObject instances
 * return their class-specific name or technical name.
 *
 * @param {IObject} object - The object to resolve the value from.
 * @param {string} field - Dot-separated field path to the desired value (e.g., "company.name").
 * @returns {string|null} The resolved value as a string, or null if the value is not found.
 * @throws {SnapshotException} If the field path cannot be resolved.
 */
function resolveAsString(object, field) {
  const value = object.resolveValue(field);
  if (value == null) {
    return null;
  }
  return !(value instanceof IObject)
    ? value.toString()
    : getObjectValue(IObject.class.cast(value));
}

/**
 * Analyzes stack frames of a thread to find the script ID.
 * Iterates through stack frames in reverse order (from bottom to top)
 * to locate the first LeakDemo$ScriptRunner instance.
 *
 * @param {number} threadId - The thread object ID to analyze.
 * @returns {string|null} The script ID if found, null otherwise.
 */
function analyzeStackFrames(threadId) {
  const stack = snapshot.getThreadStack(threadId);

  if (stack === null) {
    return null;
  }

  const stackFrames = stack.getStackFrames();

  // Process stack frames in reverse order to locate the first ScriptRunner instance
  for (const stackFrame of stackFrames.slice().reverse()) {
    for (const id of stackFrame.getLocalObjectsIds()) {
      const object = snapshot.getObject(id);

      if (object.getClazz().getName() === "thesis.memoryleak.LeakDemo$ScriptRunner") {
        const scriptId = resolveAsString(object, "scriptId");

        if (scriptId != null) {
          return scriptId;
        }
      }
    }
  }

  return null;
}

/**
 * Analyzes outgoing references of a thread to find the company name.
 * Searches for LeakDemo$LeakTask instances and extracts company information.
 *
 * @param {number} threadId - The thread object ID to analyze.
 * @returns {string|null} The company name if found, null otherwise.
 */
function analyzeOutgoingReferences(threadId) {
  const threadObj = snapshot.getObject(threadId);
  const outgoingReferences = threadObj.getOutboundReferences();

  for (const ref of outgoingReferences) {
    if (ref.getObject().getClazz().getName() === "thesis.memoryleak.LeakDemo$LeakTask") {
      const leakTask = ref.getObject();
      return resolveAsString(leakTask, "company.name");
    }
  }

  return null;
}

/**
 * @typedef {Object} ThreadReport
 * @property {string} [scriptId] - The script ID associated with the thread.
 * @property {string} [company] - The company name associated with the thread.
 */

/**
 * Analyzes a thread by examining its outgoing references and stack frames.
 *
 * Searches for:
 * 1. LeakDemo$LeakTask in outgoing references to extract company information
 * 2. LeakDemo$ScriptRunner in stack frames to extract script ID
 *
 * @jifa
 * @param {number} threadId - The thread object ID to analyze.
 * @returns {ThreadReport} Report containing scriptId and/or company if found.
 */
export const analyzeThread = (threadId) => {
  const report = {};

  const scriptId = analyzeStackFrames(threadId);
  if (scriptId != null) {
    report.scriptId = scriptId;
  }

  const company = analyzeOutgoingReferences(threadId);
  if (company != null) {
    report.company = company;
  }

  return report;
};
