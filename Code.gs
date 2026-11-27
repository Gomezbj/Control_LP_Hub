/**
 * =========================================================
 * CONTROL DE PERSONAL · FASE BETA
 * Conector Web App de Google Apps Script (doGet / doPost)
 * Documento: 1tnbbf0-uupDUrbZvf2bLxIMlhWc1OVLs9BMJepcTjjk
 * Pestaña (gid): 1365007486
 * =========================================================
 */

const SPREADSHEET_ID = "1tnbbf0-uupDUrbZvf2bLxIMlhWc1OVLs9BMJepcTjjk";
const TARGET_GID = 1365007486;
const SHEET_NAME = "Control de Personal";

const EXPECTED_HEADERS = [
  "Employee_ID",
  "first_name",
  "middle_name",
  "last_name",
  "department",
  "hours_worked",
  "shift_number",
  "hire_date",
  "overtime_hours",
  "work_location"
];

/**
 * Abre el libro por ID y ubica la pestaña exacta por gid (1365007486).
 */
function getTargetSheet_() {
  var ss = null;
  try {
    ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  } catch (_err) {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }

  if (!ss) {
    throw new Error("No se pudo abrir el libro de Google Sheets.");
  }

  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    if (sheets[i].getSheetId() === TARGET_GID) {
      return sheets[i];
    }
  }

  var byName = ss.getSheetByName(SHEET_NAME);
  if (byName) return byName;

  if (sheets.length > 0) return sheets[0];
  throw new Error("No se encontró ninguna pestaña disponible en el documento.");
}

/**
 * Normaliza fechas provenientes de Google Sheets al formato español dd/mm/yyyy.
 */
function formatDateToSpanish_(value) {
  if (value === null || value === undefined || value === "") return "";

  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value.getTime())) {
    var tz = Session.getScriptTimeZone() || "UTC";
    return Utilities.formatDate(value, tz, "dd/MM/yyyy");
  }

  var str = String(value).trim();
  var match = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) {
    var a = Number(match[1]);
    var b = Number(match[2]);
    var y = match[3];
    if (b > 12) {
      return pad2_(b) + "/" + pad2_(a) + "/" + y;
    }
    if (a > 12) {
      return pad2_(a) + "/" + pad2_(b) + "/" + y;
    }
    if (match[1].length === 2 && match[2].length === 2) {
      return match[1] + "/" + match[2] + "/" + y;
    }
    return pad2_(b) + "/" + pad2_(a) + "/" + y;
  }

  var iso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return iso[3] + "/" + iso[2] + "/" + iso[1];
  }

  return str;
}

function pad2_(n) {
  return String(n).length < 2 ? "0" + n : String(n);
}

/**
 * Construye respuesta JSON estándar.
 */
function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Lectura de registros: GET ?action=list
 */
function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : "list";
    if (action !== "list") {
      return jsonResponse_({ ok: false, error: "Acción GET no soportada." });
    }

    var sheet = getTargetSheet_();
    var values = sheet.getDataRange().getValues();
    if (values.length <= 1) {
      return jsonResponse_({ ok: true, records: [] });
    }

    var headers = values[0].map(function (h) { return String(h).trim(); });
    var idColIdx = headers.indexOf("Employee_ID");
    if (idColIdx === -1) {
      return jsonResponse_({ ok: false, error: "La hoja no contiene la columna Employee_ID." });
    }

    var records = [];
    for (var i = 1; i < values.length; i++) {
      var row = values[i];
      var empId = String(row[idColIdx] || "").trim();
      if (!empId) continue;

      var item = {};
      EXPECTED_HEADERS.forEach(function (colName) {
        var colIdx = headers.indexOf(colName);
        var cellVal = colIdx !== -1 ? row[colIdx] : "";

        if (colName === "hire_date") {
          item[colName] = formatDateToSpanish_(cellVal);
        } else if (colName === "hours_worked" || colName === "overtime_hours") {
          item[colName] = Number(cellVal) || 0;
        } else {
          item[colName] = String(cellVal === null || cellVal === undefined ? "" : cellVal).trim();
        }
      });

      records.push(item);
    }

    return jsonResponse_({ ok: true, records: records });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

/**
 * Operaciones de escritura: POST (create, update, delete)
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: "Cuerpo de solicitud vacío." });
    }

    var body = JSON.parse(e.postData.contents);
    var action = String(body.action || "").trim();
    var record = body.record || {};
    var originalId = String(body.originalId || record.Employee_ID || "").trim();

    var sheet = getTargetSheet_();
    ensureHeaders_(sheet);

    var data = sheet.getDataRange().getValues();
    var headers = data[0].map(function (h) { return String(h).trim(); });
    var idColIndex = headers.indexOf("Employee_ID");

    if (action === "create") {
      validateRecord_(record);
      var newRow = buildRowArray_(headers, record);
      sheet.appendRow(newRow);
      formatHireDateCell_(sheet, sheet.getLastRow(), headers);
      return jsonResponse_({ ok: true, message: "Registro creado." });
    }

    if (action === "update") {
      validateRecord_(record);
      var rowNumber = findRowByEmployeeId_(data, idColIndex, originalId);
      if (rowNumber === -1) {
        return jsonResponse_({ ok: false, error: "No se encontró el Employee_ID a actualizar." });
      }
      var updatedRow = buildRowArray_(headers, record);
      sheet.getRange(rowNumber, 1, 1, headers.length).setValues([updatedRow]);
      formatHireDateCell_(sheet, rowNumber, headers);
      return jsonResponse_({ ok: true, message: "Registro actualizado." });
    }

    if (action === "delete") {
      var delRowNumber = findRowByEmployeeId_(data, idColIndex, originalId);
      if (delRowNumber === -1) {
        return jsonResponse_({ ok: false, error: "No se encontró el Employee_ID a eliminar." });
      }
      sheet.deleteRow(delRowNumber);
      return jsonResponse_({ ok: true, message: "Registro eliminado." });
    }

    return jsonResponse_({ ok: false, error: "Acción POST no reconocida." });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function ensureHeaders_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(EXPECTED_HEADERS);
  }
}

function validateRecord_(record) {
  if (!record || !String(record.Employee_ID || "").trim()) {
    throw new Error("El campo ID Empleado es obligatorio.");
  }
  if (!String(record.first_name || "").trim() || !String(record.last_name || "").trim()) {
    throw new Error("Los campos Nombre y Apellido son obligatorios.");
  }
}

function findRowByEmployeeId_(data, idColIndex, empId) {
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][idColIndex] || "").trim() === empId) {
      return i + 1;
    }
  }
  return -1;
}

function buildRowArray_(headers, record) {
  return headers.map(function (h) {
    if (h === "hire_date") {
      return formatDateToSpanish_(record[h]);
    }
    if (h === "hours_worked" || h === "overtime_hours") {
      return Number(record[h]) || 0;
    }
    return record[h] !== undefined && record[h] !== null ? String(record[h]).trim() : "";
  });
}

function formatHireDateCell_(sheet, rowNumber, headers) {
  var dateCol = headers.indexOf("hire_date");
  if (dateCol !== -1) {
    var cell = sheet.getRange(rowNumber, dateCol + 1);
    cell.setNumberFormat("@");
  }
}