import mongoose, { Schema } from "mongoose";
import { UserRolesEnum, AvailableUserRoles } from "../utils/constant.js";
const SchemaProjectMember = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
    },
    role: {
      type: String,
      enum: AvailableUserRoles,
      default: UserRolesEnum.ADMIN,
    },
  },
  { timestamps: true },
);

const ProjectMember = mongoose.model("ProjectMember", SchemaProjectMember);

export { ProjectMember };
