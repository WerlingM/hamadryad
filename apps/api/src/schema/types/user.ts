/**
 * @file GraphQL type for users.
 */

import { builder } from "../builder";

export const UserRef = builder.prismaObject("User", {
  fields: (t) => ({
    id: t.exposeID("id"),
    email: t.exposeString("email"),
    displayName: t.exposeString("displayName"),
    // cognitoId is intentionally not exposed
  }),
});
