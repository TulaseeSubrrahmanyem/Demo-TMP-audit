import { Router } from "express";
import * as MappingController from "./mapping.controller";

const router = Router();

router.get(
  "/master-labels",
  MappingController.getMasterLabels
);

router.post(
  "/save-alias",
  MappingController.saveAlias
);
// router.post(
//   "/master-labels",
//   MappingController.createMasterLabel
// );

router.post(
  "/save-raw-upload",
  MappingController.saveRawUpload
);

router.post(
  "/save-mapped-invoice",
  MappingController.saveMappedInvoice
);

export default router;