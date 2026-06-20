import apiClient from "@/utils/api";

export const getMasterLabels = async () => {
  const response = await apiClient.get(
    "/api/v1/invoice-mapping/master-labels"
  );

  return response.data;
};

export const saveAliases = async (
  payload: any
) => {

  const response =
    await apiClient.post(
      "/api/v1/invoice-mapping/save-alias",
      payload
    );
 console.log("RESPONSE", response);
  return response.data;
};

export const saveRawInvoice = async (
  payload: any
) => {
  const response =
    await apiClient.post(
      "/api/v1/invoice-mapping/save-raw-upload",
      payload
    );

  return response.data;
};

export const saveMappedInvoice = async (
  payload: any
) => {
  const response =
    await apiClient.post(
      "/api/v1/invoice-mapping/save-mapped-invoice",
      payload
    );

  return response.data;
};