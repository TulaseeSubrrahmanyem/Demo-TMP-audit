import { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import * as MappingService from "./mapping.service";

export async function getMasterLabels(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const labels =
      await MappingService.getInvoiceMasterColumns();

    res
      .status(200)
      .json(ApiResponse.ok(labels));

  } catch (err) {
    next(err);
  }
}

// export async function saveAlias(
//   req: Request,
//   res: Response,
//   next: NextFunction
// ) {
//   try {

//     console.log(req.body);

   
//     const result =
//       await MappingService.saveAliases(
//         req.body
//       );

//     res.status(200).json(
//       ApiResponse.ok(result)
//     );

//   } catch (err) {
//     console.log(err);
//     next(err);
//   }
// }

export async function saveAlias(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {

    console.log("SAVE ALIAS START");

    const result =
      await MappingService.saveAliases(
        req.body
      );

    console.log("SAVE ALIAS END");

    res.status(200).json(
      ApiResponse.ok(result)
    );

  } catch (err) {

    console.log(
      "SAVE ALIAS ERROR",
      err
    );

    next(err);
  }
}

export async function saveRawUpload(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {

    const result =
      await MappingService.saveRawUpload(
        req.body
      );

    res.status(200).json(
      ApiResponse.ok(result)
    );

  } catch (err) {
    next(err);
  }
}

export async function saveMappedInvoice(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {

    const result =
      await MappingService.saveMappedInvoice(
        req.body
      );

    res.status(200).json(
      ApiResponse.ok(result)
    );

  } catch (err) {
    next(err);
  }
}