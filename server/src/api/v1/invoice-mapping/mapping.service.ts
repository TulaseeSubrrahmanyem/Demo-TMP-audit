// import prisma from "../../../lib/prisma";

// export async function getInvoiceMasterColumns() {

//   const result =
//     await prisma.$queryRawUnsafe(`
//       SELECT
//         column_name,
//         data_type
//       FROM information_schema.columns
//       WHERE table_name = 'invoice_master'
//       ORDER BY ordinal_position
//     `);

//   return result;
// }

import prisma from "../../../lib/prisma";
import { SaveAliasDto } from "./mapping.types";

export async function getInvoiceMasterColumns() {
  const columns = await prisma.$queryRawUnsafe(`
    SELECT
      column_name,
      data_type
    FROM information_schema.columns
    WHERE table_name = 'invoice_master'
    ORDER BY ordinal_position
  `);

  const mappings = await prisma.labelMapping.findMany();

  const mappingMap = new Map(
    mappings.map((m) => [
      m.labelName,
      m.aliases,
    ])
  );

  return (columns as any[]).map((col) => ({
    labelName: col.column_name,
    dataType: col.data_type,
    aliases:
      mappingMap.get(col.column_name) || {},
  }));
}

// export async function saveAliases(
//   payload: any
// ) {

//   const {
//     carrierName,
//     mappings
//   } = payload;

//   for (const row of mappings) {

//     const mapping =
//       await prisma.labelMapping.findFirst({
//         where: {
//           labelName: row.labelName
//         }
//       });

//     if (!mapping) {
//       continue;
//     }

//     const aliases =
//       (mapping.aliases as any) || {};

//     const aliasName =
//       row.aliasName;

//     if (
//       !aliasName ||
//       !aliasName.trim()
//     ) {
//       continue;
//     }

//     // Ensure arrays exist
//     aliases.default =
//       aliases.default || [];

//     if (carrierName) {
//       aliases[carrierName] =
//         aliases[carrierName] || [];
//     }

//     // Carrier duplicate check
//     let carrierExists = false;

//     if (carrierName) {
//       carrierExists =
//         aliases[carrierName].some(
//           (x: string) =>
//             x.toLowerCase().trim() ===
//             aliasName.toLowerCase().trim()
//         );

//       if (!carrierExists) {
//         aliases[carrierName].push(
//           aliasName
//         );
//       }
//     }

//     // Default duplicate check
//     const defaultExists =
//       aliases.default.some(
//         (x: string) =>
//           x.toLowerCase().trim() ===
//           aliasName.toLowerCase().trim()
//       );

//     if (!defaultExists) {
//       aliases.default.push(
//         aliasName
//       );
//     }

//     await prisma.labelMapping.update({
//       where: {
//         id: mapping.id
//       },
//       data: {
//         aliases
//       }
//     });

//   }

//   return {
//     success: true
//   };
// }
export async function saveAliases(payload: any) {
  const { carrierName, mappings } = payload;

  const existingMappings = await prisma.labelMapping.findMany();

  const mappingMap = new Map(
    existingMappings.map((m: any) => [m.labelName, m])
  );

  let hasNewAlias = false;
  const updates: Promise<any>[] = [];

  for (const row of mappings) {
    const mapping: any = mappingMap.get(row.labelName);

    if (!mapping) {
      continue;
    }

    const aliasName = row.aliasName?.trim();
    if (!aliasName) {
      continue;
    }

    const aliases = (mapping.aliases as any) || {};
    const defaultAliases: string[] = aliases.default || [];

    const exists = defaultAliases.some(
      (x: string) => x.toLowerCase() === aliasName.toLowerCase()
    );

    if (!exists) {
      hasNewAlias = true;

      updates.push(
        prisma.labelMapping.update({
          where: { id: mapping.id },
          data: {
            aliases: { ...aliases, default: [...defaultAliases, aliasName] },
          },
        })
      );
    }
  }

  await Promise.all(updates);

  return { hasNewAlias };
}

export async function saveRawUpload(
  payload: any
) {
  return prisma.invoiceUpload.create({
    data: payload
  });
}

export async function saveMappedInvoice(
  payload: any
) {

  const { invoices } = payload;

  const masterColumns =
    await getInvoiceMasterColumns();

  const dateColumns =
    masterColumns
      .filter(
        (x: any) =>
          String(x.dataType)
            .toLowerCase()
            .includes("date")
      )
      .map(
        (x: any) =>
          x.labelName
      );

  console.log(
    "DATE COLUMNS",
    dateColumns
  );

  const sanitized = invoices.map(
    (row: Record<string, unknown>) => {

      const clean: Record<
        string,
        unknown
      > = {};

      for (
        const [key, value]
        of Object.entries(row)
      ) {

        // Empty or string null
        if (
          value === "" ||
          value === "null" ||
          value === undefined
        ) {
          clean[key] = null;
          continue;
        }

        // Date columns
        if (
          dateColumns.includes(key)
        ) {

          try {

            clean[key] =
              value
                ? new Date(
                    String(value)
                  )
                : null;

          } catch {

            clean[key] = null;
          }

          continue;
        }

        const dbColumn = masterColumns.find(
        (c: any) => c.labelName === key
      );

      const dbType =
        String(dbColumn?.dataType || "")
          .toLowerCase();

      if (
        dbType.includes("character") ||
        dbType.includes("text")
      ) {

        clean[key] =
          value == null
            ? null
            : String(value);

      }
      else {

        clean[key] = value;

      }
      }

      return clean;
    }
  );

  console.log(
    "FIRST CLEAN ROW",
    sanitized[0]
  );

  await prisma.invoiceMaster.createMany({
    data: sanitized
  });

  return {
    success: true,
    count: sanitized.length
  };
}