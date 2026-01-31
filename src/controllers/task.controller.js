import { asyncHandler } from "../utils/async-handler.js";
import ApiResponse from "../utils/apiResponse.js";
import ApiError from "../utils/apiError.js";
import { Project } from "../models/project.model.js";
import mongoose from "mongoose";
import { Task } from "../models/task.model.js";

const getProjectTask = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  if (!projectId) {
    throw new ApiError(400, "Project ID is missing.");
  }

  const taskData = await Task.find({
    project: new mongoose.Types.ObjectId(projectId),
  }).populate("assignedTo", "username fullname");

  if (!taskData) {
    throw new ApiError(409, "Task not found");
  }

  res
    .status(200)
    .json(new ApiResponse(201, taskData, "Task has been fatched."));
});

const createTask = asyncHandler(async (req, res) => {
  const { title, description, projectId, assignedTo } = req.body;

  const projectData = await Project.findById(projectId);
  if (!projectData) {
    throw new ApiError(400, "Project is missing.");
  }

  const userId = req.user._id;

  const files = req.files || [];
  const attachments = files.map((file) => {
    return {
      url: `${process.env.SERVER_URL}/images/${file.originalname}`,
      mimeType: file.mimetype,
      size: file.size,
    };
  });

  const task = await Task.create({
    title,
    description,
    assignedTo: assignedTo
      ? new mongoose.Types.ObjectId(assignedTo)
      : undefined,
    project: new mongoose.Types.ObjectId(projectData._id),
    assignedBy: new mongoose.Types.ObjectId(userId),
    attachments,
  });

  res.status(200).json(new ApiResponse(201, task, "Task has been created."));
});

const getTaskDetails = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  if (!taskId) {
    throw new ApiError(400, "Task Id is missing.");
  }

  const taskData = await Task.findById(taskId);

  if (!taskData) {
    throw new ApiError(400, "Task is not available.");
  }

  res
    .status(200)
    .json(new ApiResponse(201, taskData, "Task has been fatched."));
});

const updateTask = asyncHandler(async (req, res) => {
  const { title, description, projectId, assignedTo } = req.body;
  const { taskId } = req.params;

  const task = await Task.findById(taskId);

  if (!task) {
    throw new ApiError(400, "Task is not available..");
  }

  task.title = title ? title : task.title;
  task.description = description ? description : task.description;
  task.project = projectId
    ? new mongoose.Types.ObjectId(projectId)
    : new mongoose.Types.ObjectId(task.project);
  task.assignedTo = assignedTo
    ? new mongoose.Types.ObjectId(assignedTo)
    : new mongoose.Types.ObjectId(task.assignedTo);

  const newTask = await task.save();

  res.status(200).json(new ApiResponse(201, newTask, "Task has been saved."));
});

const deleteTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;

  const task = await Task.findByIdAndDelete(taskId);

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.status(200).json(new ApiResponse(204, task, "Task has been Deleted"));
});

export { getProjectTask, createTask, getTaskDetails, updateTask, deleteTask };