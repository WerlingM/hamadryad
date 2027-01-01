/**
 * @file Assembles the GraphQL schema from its parts.
 */

// builder.ts declares queryType and mutationType on the builder singleton,
// so it must be the first import. All subsequent imports register fields
// against those root types.
import { builder } from "./builder";

import "./scalars";
import "./enums";
import "./types/user";
import "./types/homeMember";
import "./types/bed";
import "./types/yard";
import "./types/home";
import "./types/pageInfo";
import "./types/catalog";
import "./types/planting";
import "./types/irrigation";
import "./types/siteLayer";
import "./types/planNote";
import "./types/reports";
import "./queries/me";
import "./queries/homes";
import "./queries/beds";
import "./queries/catalog";
import "./queries/plantings";
import "./queries/reports";
import "./mutations/homes";
import "./mutations/yards";
import "./mutations/parcel";
import "./mutations/beds";
import "./mutations/catalog";
import "./mutations/plantings";
import "./mutations/irrigation";
import "./mutations/siteLayer";
import "./mutations/planNotes";
import "./mutations/layout";

export const schema = builder.toSchema();
