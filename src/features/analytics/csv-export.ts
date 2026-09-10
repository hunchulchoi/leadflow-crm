function cell(value: unknown){let text=String(value??"");if(/^[=+\-@]/.test(text.trim()))text=`'${text}`;return /[",\r\n]/.test(text)?`"${text.replace(/"/g,'""')}"`:text;}
export function toCsv(rows: unknown[][]){return rows.map(row=>row.map(cell).join(",")).join("\r\n")+"\r\n";}
