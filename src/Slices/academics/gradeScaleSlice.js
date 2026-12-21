import { createSlice, createSelector } from "@reduxjs/toolkit";
import {
  hasGradeScaleChanges,
  validateGradeScale,
} from "../../utils/gradeScale/gradeScaleHelpers";
const initialState = {
  gradeScales: null,
  tableRef: null,
  selectedGradeScales: [],
  rowCount: 0,
  searchText: "",
  columns: {
    selectedColumns: [],
    availableColumns: [],
  },
  import: {
    status: "IDLE",
    selectedFile: null,
    mapping: {
      standardFields: {
        grade_title: {
          value: "",
          error: null,
          automatched: false,
        },
        exam_type: {
          value: "",
          error: null,
          automatched: false,
        },
        grade_max_score: {
          value: "",
          error: null,
          automatched: false,
        },
        max_score: {
          value: "",
          error: null,
          automatched: false,
        },
        min_score: {
          value: "",
          error: null,
          automatched: false,
        },
        grade: {
          value: "",
          error: null,
          automatched: false,
        },
        result: {
          value: "",
          error: null,
          automatched: false,
        },
        resit_result: {
          value: "",
          error: null,
          automatched: false,
        },
        performance: {
          value: "",
          error: null,
          automatched: false,
        },
      },
    },
  },
  gradeScale: {
    isDirty: false,
    configType: null,
    configContext: {
      category: {},
      scale: {},
    },
    initialconfig: {
      maximumScore: "",
      grades: {},
    },
    draft: {
      maximumScore: "",
      grades: {},
    },
    diagnostics: {
      isValid: null,
      conflicts: [],
      warnings: [],
    },
    copyGrade: {
      sourceScale: null,
      targetScales: [],
    },
  },
};

const gradeScaleSlice = createSlice({
  name: "gradeScale",
  initialState,
  reducers: {
    setImportStatus: (state, action) => {
      const { status } = action.payload;
      state.import.status = status;
    },
    setImportSelectedFile: (state, action) => {
      const { selectedFile } = action.payload;
      state.import.selectedFile = selectedFile;
    },
    setImportReset: (state) => {
      state.import = initialState.import;
    },
    setColumnMapping: (state, action) => {
      state.import.mapping = action.payload;
    },
    setTableRef: (state, action) => {
      const { tableRef } = action.payload;
      state.tableRef = tableRef;
    },
    setSelectedGradeScales: (state, action) => {
      state.selectedGradeScales = action.payload;
    },
    setRowCount: (state, action) => {
      state.rowCount = action.payload;
    },
    setSearchText: (state, action) => {
      state.searchText = action.payload;
    },
    setColumns: (state, action) => {
      state.columns = {
        ...state.columns,
        ...action.payload,
      };
    },
    resetSelections: (state) => {
      state.selectedGradeScales = [];
      state.rowCount = 0;
    },
    resetAll: (state) => {
      state.selectedGradeScales = [];
      state.rowCount = 0;
      state.searchText = "";
      state.columns = {
        selectedColumns: [],
        availableColumns: [],
      };
    },
    updateAvailableColumns: (state, action) => {
      state.columns.availableColumns = action.payload;
    },
    updateSelectedColumns: (state, action) => {
      state.columns.selectedColumns = action.payload;
    },
    updatedGradeContext: (state, action) => {
      const { data, maxScore, field, configType } = action.payload;
      const scale = state.gradeScale;
      scale.configContext[field] = { ...data };
      if (field !== "category") return;

      const nextType = configType ?? scale.configType ?? "manual";
      const nextMax = maxScore ?? "";
      const hasGrades = Object.keys(scale.draft.grades ?? {}).length > 0;
      // Generated grades depend on the type and the maximum score: when
      // either changes, drop them so the list asks for a fresh set.
      const regenerate =
        hasGrades &&
        (nextType !== scale.configType ||
          (nextType === "automatic" &&
            String(nextMax) !== String(scale.draft.maximumScore)));

      scale.configType = nextType;
      scale.draft.maximumScore = nextMax;
      scale.initialconfig.maximumScore = data?.drawerData?.max_score ?? "";
      if (regenerate) {
        scale.draft.grades = {};
        scale.initialconfig.grades = {};
      }
      scale.diagnostics = validateGradeScale(
        scale.draft.grades,
        scale.draft.maximumScore,
      );
      scale.isDirty =
        nextType === "automatic" ||
        hasGradeScaleChanges(scale.initialconfig, scale.draft);
    },
    setGradeScaleLoadData: (state, action) => {
      const { value } = action.payload;
      const scale = state.gradeScale;
      scale.initialconfig.grades = value ?? {};
      scale.draft.grades = JSON.parse(JSON.stringify(value ?? {}));
      scale.diagnostics = validateGradeScale(
        scale.draft.grades,
        scale.draft.maximumScore,
      );
      scale.isDirty =
        scale.configType === "automatic" ||
        hasGradeScaleChanges(scale.initialconfig, scale.draft);
    },
    setDraftFieldValue: (state, action) => {
      const { field, value, grade_id } = action.payload;
      const scale = state.gradeScale;
      const grade = scale?.draft?.grades?.[grade_id];
      if (!grade || !grade[field]) {
        return;
      }
      grade[field].value = value ?? "";
      scale.isDirty =
        scale.configType === "automatic" ||
        hasGradeScaleChanges(scale.initialconfig, scale.draft);
      scale.diagnostics = validateGradeScale(
        scale.draft.grades,
        scale.draft.maximumScore,
      );
    },
    setDraftFieldValidation: (state, action) => {
      const { field, value, grade_id } = action.payload;
      if (state.gradeScale?.draft?.grades?.[grade_id]?.[field]) {
        state.gradeScale.draft.grades[grade_id][field].isValid = value;
      }
    },
    setStandardGroupValue: (state, action) => {
      const { field, value, automatched = false } = action.payload;
      const group = state.import.mapping.standardFields;

      if (!group[field]) {
        group[field] = { value: "", error: null, automatched: false };
      }

      group[field].value = value;
      group[field].automatched = automatched;
    },
    resetScaleState: (state, action) => {
      state.gradeScale = initialState.gradeScale;
    },
    setCopyScaleValue: (state, action) => {
      const { field, value, actionType } = action.payload;
      if (field === "source") {
        state.gradeScale.copyGrade.sourceScale = value;
      }
      if (field === "target") {
        if (actionType === "bulkCopy") {
          state.gradeScale.copyGrade.targetScales = Array.isArray(value)
            ? value
            : [value];
        } else {
          state.gradeScale.copyGrade.targetScales.push(value);
        }
      }
    },
    resetCopyScaleState: (state, action) => {
      state.gradeScale.copyGrade = initialState.gradeScale.copyGrade;
    },
  },
});

export const {
  setTeachers,
  setSelectedGradeScales,
  setRowCount,
  setSearchText,
  setColumns,
  resetSelections,
  resetAll,
  updateAvailableColumns,
  updateSelectedColumns,
  setTableRef,
  setImportStatus,
  setImportSelectedFile,
  setImportReset,
  setColumnMapping,
  updatedGradeContext,
  setGradeScaleLoadData,
  setDraftFieldValue,
  setDraftFieldValidation,
  setStandardGroupValue,
  resetScaleState,
  resetCopyScaleState,
  setCopyScaleValue,
} = gradeScaleSlice.actions;

export default gradeScaleSlice.reducer;
