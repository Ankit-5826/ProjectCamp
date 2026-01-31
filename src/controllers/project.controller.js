import { asyncHandler } from "../utils/async-handler.js";
import ApiResponse from "../utils/apiResponse.js";
import ApiError from "../utils/apiError.js";
import { Project } from "../models/project.model.js";
import { ProjectMember } from "../models/projectMember.model.js";
import mongoose from "mongoose";
import { UserRolesEnum } from "../utils/constant.js";
import { User } from "../models/users.model.js";
import { AvailableUserRoles } from "../utils/constant.js";
//  `GET /` - List user projects (secured)
const getProjects = asyncHandler(async (req, res) => {
  const authUser = req.user._id;

  const projects = await ProjectMember.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(authUser),
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "project",
        foreignField: "_id",
        as: "project",
        pipeline: [
          {
            $lookup: {
              from: "projectmembers",
              localField: "_id",
              foreignField: "project",
              as: "projectmembers",
            },
          },
          {
            $addFields: {
              membersCount: {
                $size: "$projectmembers",
              },
            },
          },
        ],
      },
    },
    {
      $unwind: "$project",
    },
    {
      $project: {
        project: {
          _id: 1,
          name: 1,
          description: 1,
          projectmembers: 1,
          createdAt: 1,
          createdBy: 1,
        },
        role: 1,
        _id: 0,
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, projects, "Projects fetched successfully"));
});

// `POST /` - Create project (secured)`POST /` - Create project (secured)
const createProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const currentUser = req.user._id;

  const isProjectThere = await Project.findOne({ name });
  if (isProjectThere) {
    throw new ApiError(409, "Project name is already there");
  }
  const project = await Project.create({
    name: name,
    description: description,
    createdBy: new mongoose.Types.ObjectId(currentUser),
  });

  if (!project) {
    throw new ApiError(400, "Unable to create project.");
  }
  const projectMember = await ProjectMember.create({
    user: new mongoose.Types.ObjectId(currentUser),
    project: new mongoose.Types.ObjectId(project._id),
    role: UserRolesEnum.ADMIN,
  });

  if (!projectMember) {
    throw new ApiError(400, "Project is created but Unable to project member.");
  }

  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        project,
        "Project and project member has been created.",
      ),
    );
});

// GET /:projectId` - Get project details (secured, role-based)
const getProjectById = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  if (!projectId) {
    throw new ApiError(400, "Project Id is missing");
  }
  console.log("-----> ", projectId);
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, "Project is not there");
  }

  res
    .status(200)
    .json(new ApiResponse(201, project, "Project has been fatched"));
});

// PUT /:projectId` - Update project (secured, Admin only)
const updateProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const projectId = req.params.projectId;

  if (!projectId || projectId.trim() == "") {
    throw new ApiError(400, "Project Id is missing");
  }

  const isProjectThere = await Project.findOne({ name });
  if (isProjectThere) {
    throw new ApiError(409, "Project name is already there");
  }

  const updatedProject = await Project.findByIdAndUpdate(
    projectId,
    { name, description },
    { new: true },
  );

  if (!updatedProject) {
    throw new ApiError(400, "Unable to update Project");
  }

  res
    .status(200)
    .json(new ApiResponse(201, updatedProject, "Project has been updated"));
});

// `DELETE /:projectId` - Delete project (secured, Admin only)
const deleteProject = asyncHandler(async (req, res) => {
  const projectId = req.params.projectId;

  if (!projectId || projectId.trim() == "") {
    throw new ApiError(400, "Project Id is missing");
  }

  const project = await Project.findByIdAndDelete(projectId);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  res
    .status(200)
    .json(new ApiResponse(204, project, "Project has been Deleted"));
});

// `GET /:projectId/members` - List project members (secured) 697943b28381d0b704f8087c
const getProjectMembers = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  if (!projectId) {
    throw new ApiError(404, "Project Id not found");
  }

  const projectInfo = await ProjectMember.aggregate([
    {
      $match: {
        project: new mongoose.Types.ObjectId(projectId),
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "project",
        foreignField: "_id",
        as: "projectInfo",
      },
    },
    {
      $unwind: "$projectInfo",
    },
  ]);

  if (!projectInfo) {
    throw new ApiError(404, "Project info not found");
  }

  res
    .status(200)
    .json(new ApiResponse(200, projectInfo, "Project has been fatched."));
});

// POST /:projectId/members` - Add project member (secured, Admin only)
const addProjectMembers = asyncHandler(async (req, res) => {
  const { email, projectId, role } = req.body;
  console.log("---> ", email, projectId, role);
  const cUser = await User.findOne({ email: email });
  console.log("---> 2222", cUser);

  if (!cUser) {
    throw new ApiError(404, "User is unavailable");
  }

  await ProjectMember.findOneAndUpdate(
    {
      user: new mongoose.Types.ObjectId(cUser._id),
      project: new mongoose.Types.ObjectId(projectId),
    },
    {
      user: new mongoose.Types.ObjectId(cUser._id),
      project: new mongoose.Types.ObjectId(projectId),
      role: role,
    },
    {
      new: true,
      upsert: true,
    },
  );

  console.log("I am here 4");
  res
    .status(200)
    .json(new ApiResponse(202, {}, "Project member has been updated"));
});

//  `patch /:projectId/members/:userId` - Update member role (secured, Admin only)
const updateProjectMemberRole = asyncHandler(async (req, res) => {
  const { projectId, userId, newRole } = req.body;
  if (!AvailableUserRoles.includes(newRole)) {
    throw new ApiError(404, "Role is not valid");
  }
  console.log("-=------>", projectId, userId, newRole);
  const updatedProjectRole = await ProjectMember.findOneAndUpdate(
    {
      user: new mongoose.Types.ObjectId(userId),
      project: new mongoose.Types.ObjectId(projectId),
    },
    {
      role: newRole,
    },
    {
      new: true,
    },
  );

  if (!updatedProjectRole) {
    throw new ApiError(404, "Project member not found");
  }

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        updatedProjectRole,
        "Project member role has been updated",
      ),
    );
});
// `DELETE /:projectId/members/:userId` - Remove member (secured, Admin only)
const removeProjectMember = asyncHandler(async (req, res) => {
  const { projectId, userId } = req.body;

  const deletedProjectRole = await ProjectMember.findOneAndDelete({
    user: new mongoose.Types.ObjectId(userId),
    project: new mongoose.Types.ObjectId(projectId),
  });

  if (!deletedProjectRole) {
    throw new ApiError(404, "Project member not found");
  }

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        deletedProjectRole,
        "Project member has been deleted",
      ),
    );
});

export {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectMembers,
  addProjectMembers,
  updateProjectMemberRole,
  removeProjectMember,
};
