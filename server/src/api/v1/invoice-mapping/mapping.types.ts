export interface MasterLabel {
  id: string;
  labelName: string;
  dataType: string;
}

export interface CreateMasterLabelDto {
  labelName: string;
  dataType: string;
}

export interface ColumnMappingDto {
  invoiceColumn: string;
  masterField: string;
}

export interface SaveAliasDto {
  labelName: string;
  aliasName: string;
  carrierName?: string;
}