import { queryByCommand } from "../query/execute-query.mjs";
import { IClass } from "../mat-types.mjs";

/**
 * @typedef {import('../mat-types.mjs').IResult} IResult
 * @typedef {import('../mat-types.mjs').IResult} IClass
 */

const GROUP_BY_VALUE_COMMAND = "group_by_value";

/**
 * @param {IClass} iClass - Intance of a Java IClass.
 * @returns {IResult}
 */
const groupByValueForClass = (iClass) => {
  return queryByCommand(
    `${GROUP_BY_VALUE_COMMAND} ${iClass.getName()}`,
    new Map()
  );
};

/**
 * Replicates the "Group by Value" inspection in MAT desktop application.
 *
 * @jifa
 * @param {number} objectId - Object ID.
 * @returns {IResult}
 */
export const groupByValue = (objectId) => {
  const iObject = snapshot.getObject(objectId);
  if (iObject instanceof IClass) {
    return groupByValueForClass(iObject);
  }
  return queryByCommand(
    GROUP_BY_VALUE_COMMAND,
    new Map([["objects", objectId]])
  );
};
