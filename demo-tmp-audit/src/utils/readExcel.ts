import * as XLSX from "xlsx";

export type ExcelData = Record<
  string,
  (string | number)[][]
>;

export const readExcel = async (
  file: File
): Promise<ExcelData> => {
  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer);

  const data: ExcelData = {};

  workbook.SheetNames.forEach(
    (sheetName) => {
      const sheet =
        workbook.Sheets[sheetName];

      data[sheetName] =
        XLSX.utils.sheet_to_json<
          (string | number)[]
        >(sheet, {
          header: 1,
          defval: "",
        });
    }
  );

  return data;
};