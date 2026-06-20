import Papa from "papaparse";

export const readCsv = (
  file: File
): Promise<Record<string, unknown>[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,

      complete: (result) => {
        if (result.errors.length > 0) {
          reject(result.errors);
          return;
        }

        resolve(result.data);
      },

      error: (error) => {
        reject(error);
      },
    });
  });
};