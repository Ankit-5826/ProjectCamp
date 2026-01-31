import { Router } from "express";
import {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectMembers,
  addProjectMembers,
  updateProjectMemberRole,
  removeProjectMember,
} from "../controllers/project.controller.js";
import {
  authRequest,
  validateProjectPermission,
} from "../middlewares/auth.middleware.js";
import { UserRolesEnum } from "../utils/constant.js";
const router = Router();
router.use(authRequest);
router.route("/").get(getProjects);
router.route("/").post(createProject);
router.route("/get-member/:projectId").get(getProjectMembers);
router.route("/:projectId").get(getProjectById);

router
  .route("/:projectId")
  .put(validateProjectPermission([UserRolesEnum.ADMIN]), updateProject);
router

  .route("/:projectId")
  .delete(validateProjectPermission([UserRolesEnum.ADMIN]), deleteProject);

router
  .route("/add-member")
  .post(validateProjectPermission([UserRolesEnum.ADMIN]), addProjectMembers);

router
  .route("/update-member-role")
  .patch(
    validateProjectPermission([UserRolesEnum.ADMIN]),
    updateProjectMemberRole,
  );

router
  .route("/delete-member")
  .post(validateProjectPermission([UserRolesEnum.ADMIN]), removeProjectMember);

export default router;
