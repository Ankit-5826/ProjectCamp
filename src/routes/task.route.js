import { Router } from "express";
import {
  getProjectTask,
  createTask,
  getTaskDetails,
  updateTask,
  deleteTask,
} from "../controllers/task.controller.js";
import {
  authRequest,
  validateProjectPermission,
} from "../middlewares/auth.middleware.js";

import upload from "../middlewares/multer.middleware.js";
import { UserRolesEnum } from "../utils/constant.js";
const router = Router();

router.use(authRequest);

router
  .route("/:projectId")
  .get(getProjectTask)
  .post(
    validateProjectPermission([
      UserRolesEnum.ADMIN,
      UserRolesEnum.PROJECT_ADMIN,
    ]),
    upload.array("avatar"),
    createTask,
  );
router.route("/task-details/:taskId").get(getTaskDetails);
router
  .route("/task-update/:taskId")
  .put(
    validateProjectPermission([
      UserRolesEnum.ADMIN,
      UserRolesEnum.PROJECT_ADMIN,
    ]),
    updateTask,
  );
router
  .route("/task-delete/:taskId")
  .delete(
    validateProjectPermission([
      UserRolesEnum.ADMIN,
      UserRolesEnum.PROJECT_ADMIN,
    ]),
    deleteTask,
  );

export default router;
